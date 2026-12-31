import { requireOptionalNativeModule } from 'expo';
import { File } from 'expo-file-system';
import type { Preview } from './closet';

// Android only for now. Missing on iPhone and in Expo Go, where the original photo is saved instead.
const native = requireOptionalNativeModule<{
  prepare(): Promise<boolean>;
  removeBackground(uri: string): Promise<{uri: string; width: number; height: number}>;
}>('GetupCutout');

export const canRemoveBackground = native !== null;

export function prepareCutouts() {
  // A failure here comes back when a photo is cut out, where there is something to tell the wearer.
  native?.prepare().catch(() => {});
}

export async function removeBackground(photo: Preview): Promise<Preview> {
  const {uri, width, height} = await native!.removeBackground(photo.file.uri);
  return {file: new File(uri), width, height};
}

export function cutoutProblem(error: unknown) {
  switch ((error as {code?: string} | null)?.code) {
    case 'ERR_CUTOUT_MODEL':
      return 'Your phone is still downloading the cut-out tool. Try Cut out again in a minute, or save the original.';
    case 'ERR_CUTOUT_EMPTY':
      return 'Could not find the garment. Trim closer around it and try Cut out again, or save the original.';
    default:
      return 'Could not remove the background. You can still save the original.';
  }
}
