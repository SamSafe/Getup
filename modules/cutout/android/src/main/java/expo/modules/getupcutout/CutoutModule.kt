package expo.modules.getupcutout

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Rect
import android.net.Uri
import com.google.android.gms.common.moduleinstall.ModuleInstall
import com.google.android.gms.common.moduleinstall.ModuleInstallRequest
import com.google.android.gms.tasks.Tasks
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.segmentation.subject.SubjectSegmentation
import com.google.mlkit.vision.segmentation.subject.SubjectSegmenter
import com.google.mlkit.vision.segmentation.subject.SubjectSegmenterOptions
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File
import java.util.UUID
import kotlin.math.max
import kotlin.math.roundToInt

// PNGs decode at full size on Android, so a closet full of larger ones would run out of memory.
private const val LONGEST_SIDE = 1024

private class ModelMissingException : CodedException("ERR_CUTOUT_MODEL", "The cut-out model is still downloading.", null)
private class NothingFoundException : CodedException("ERR_CUTOUT_EMPTY", "No garment found in the photo.", null)
private class UnreadablePhotoException : CodedException("ERR_CUTOUT_PHOTO", "Could not read the photo.", null)

class CutoutModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("GetupCutout")

    // Starts the model download early, so it is usually ready by the time a photo is taken.
    AsyncFunction("prepare") Coroutine { ->
      withContext(Dispatchers.IO) { withSegmenter { modelReady(it) } }
    }

    // Takes an upright photo file and returns a transparent PNG trimmed to the garment.
    AsyncFunction("removeBackground") Coroutine { uri: String ->
      withContext(Dispatchers.IO) {
        val photo = BitmapFactory.decodeFile(Uri.parse(uri).path) ?: throw UnreadablePhotoException()
        val foreground = withSegmenter {
          if (!modelReady(it)) throw ModelMissingException()
          Tasks.await(it.process(InputImage.fromBitmap(photo, 0))).foregroundBitmap
        } ?: throw NothingFoundException()
        val cutout = shrink(trim(foreground))
        val file = File(appContext.cacheDirectory, "cutout-${UUID.randomUUID()}.png")
        file.outputStream().use { cutout.compress(Bitmap.CompressFormat.PNG, 100, it) }
        mapOf("uri" to Uri.fromFile(file).toString(), "width" to cutout.width, "height" to cutout.height)
      }
    }
  }

  private fun <T> withSegmenter(job: (SubjectSegmenter) -> T): T {
    val segmenter = SubjectSegmentation.getClient(SubjectSegmenterOptions.Builder().enableForegroundBitmap().build())
    return segmenter.use(job)
  }

  private fun modelReady(segmenter: SubjectSegmenter): Boolean {
    val installer = ModuleInstall.getClient(context)
    if (Tasks.await(installer.areModulesAvailable(segmenter)).areModulesAvailable()) return true
    Tasks.await(installer.installModules(ModuleInstallRequest.newBuilder().addApi(segmenter).build()))
    return false
  }

  private fun trim(image: Bitmap): Bitmap {
    val bounds = Rect(image.width, image.height, -1, -1)
    val row = IntArray(image.width)
    for (y in 0 until image.height) {
      image.getPixels(row, 0, image.width, 0, y, image.width, 1)
      val first = row.indexOfFirst(::visible)
      if (first < 0) continue
      bounds.left = minOf(bounds.left, first)
      bounds.right = maxOf(bounds.right, row.indexOfLast(::visible))
      bounds.top = minOf(bounds.top, y)
      bounds.bottom = y
    }
    if (bounds.right < 0) throw NothingFoundException()
    return Bitmap.createBitmap(image, bounds.left, bounds.top,
      bounds.right - bounds.left + 1, bounds.bottom - bounds.top + 1)
  }

  // Ignores the faint haze a mask can leave far from the garment.
  private fun visible(pixel: Int) = (pixel ushr 24) > 32

  private fun shrink(image: Bitmap): Bitmap {
    val scale = LONGEST_SIDE.toFloat() / max(image.width, image.height)
    if (scale >= 1) return image
    return Bitmap.createScaledBitmap(image, (image.width * scale).roundToInt().coerceAtLeast(1),
      (image.height * scale).roundToInt().coerceAtLeast(1), true)
  }
}
