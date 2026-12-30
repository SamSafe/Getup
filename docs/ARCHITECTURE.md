# Architecture — Getup

> **Updated 30 December 2026:** the Mixer redesign replaces the mannequin screens described here. See [ADR-008](DECISIONS.md) and [DESIGN.md](../DESIGN.md).

## Stack

- **Framework:** Expo (React Native), TypeScript. One native app codebase for iPhone and Android.
- **Navigation:** Expo Router (file-based).
- **State / data:** local-first. Item + outfit records in a local DB
  (prototype default: SQLite via `expo-sqlite`); image files in
  the app's document directory, referenced by path.
- **Images:** `expo-image-picker` / `expo-camera` for capture; `expo-image-manipulator`
  for resize/crop; cut-out PNGs stored with transparency.
- **No backend in the MVP.** Everything runs on-device. A sync/cloud layer is a later concern.

## The one hard module: background removal

This is the technical crux. It must be free, on-device, and cross-platform. Strategy:
wrap platform-specific native segmentation behind a single function.

```
removeBackground(imageUri: string): Promise<string>  // returns transparent PNG uri
```

- **iOS:** Vision framework `VNGenerateForegroundInstanceMaskRequest` (iOS 17+) —
  the "lift subject" capability. On-device, free.
- **Android:** ML Kit **Subject Segmentation** — on-device, free.
- **Fallback (any platform / older OS):** review and save the original photo or retake it. A hosted option would need a separate decision on consent and cost before implementation.

Because this needs native code, it ships as a **local Expo native module** with Swift and Kotlin implementations, which means using **Expo Dev Client / prebuild**, not Expo Go, once
we wire the real implementation.

### Build-order trick

Ship a **stub** `removeBackground()` first that just returns the original image (or a
naive client-side mask). The whole app — capture, dressing, planning — runs end to end
in Expo Go immediately. Swap in the real native segmentation only after the core loop
feels right. This keeps the risky native work off the critical path.

## Rendering the outfit (paper-doll layering)

- The dressing screen is a stack of absolutely-positioned image layers, one per body
  slot, in a fixed z-order: background avatar → bottom → top → outerwear → shoes →
  head → accessories.
- Each clothing item has a category that maps to a slot and an anchor/offset so the
  cut-out sits roughly where it belongs on the avatar.
- The bundled mannequin and silhouette share a pose and normalized slot coordinates. Store only the selected illustration ID. Capture accepts garment images; no personal body image is needed.
- Save the reviewed cutout or chosen original to app-owned storage. Once saving succeeds, discard temporary capture and processing files. Leave the source in the user’s photo library alone. Trim transparent margins before placing cutouts.
- Key optional placement corrections by garment ID; normalized offsets and scale work on either base.
- Keep the renderer behind a `<DressingCanvas outfit={...} />` component so the layering
  engine can later be swapped for an AI try-on renderer without touching the rest of the app.

## Data model (first pass)

```
Item
  id            string
  imageUri      string      // app-relative asset path for cutout or reviewed original
  category      enum        // head | top | bottom | outerwear | shoes | accessory
  availability  enum        // available (default) | in_wash | away
  color         string?     // optional tag
  season        enum[]?     // optional
  occasion      string[]?   // optional
  createdAt     number

Outfit
  id            string
  name          string
  slots         map<Category, ItemId>    // a missing key means an empty slot
  thumbnailUri  string?     // rendered preview
  createdAt     number

PlannedDay
  date          string      // ISO yyyy-mm-dd (primary key)
  outfitId      string      // references Outfit
```

### Sample build storage

The sample wardrobe stores a single versioned record under `getup.sample.v1` using SQLite key-value storage on the phone. It contains sample choices and calendar dates. Read and write errors are shown to the wearer. Personal garments now use a separate SQLite database and an app-owned image directory. Version 2 retains the existing storage key. Numeric day assignments refer to saved sample looks; personal assignments use a personal: prefix followed by the SQLite outfit ID. Version 1 records upgrade on read.

### Current capture implementation

Camera and library picks share one review screen. The native image manipulator prepares a JPEG preview with a 1600-pixel decode bound on each dimension. Save copies the reviewed image to the app's documents directory and inserts the generated ID and category in SQLite. The ID resolves to a filename relative to that directory. Failed inserts discard the copy; opening the database after an interrupted save removes unreferenced garment files. Cancel discards the prepared preview. A missing saved file has a visible placeholder. Save and wear inserts the garment and replaces the matching draft slot in one transaction. Saving a personal outfit snapshots the draft slots; reopening it copies them back into the draft. Garment files are shared by reference. Background segmentation remains planned.

### Persistence contract for personal outfits

Store items, outfits, outfit slots and planned days in SQLite. Give outfit slots a composite primary key of outfit ID and category. Enable foreign keys on each connection. Use a unique local date string as the planned-day key. Obtain year, month and day from the local calendar selection; converting midnight to UTC can shift a planned outfit by a day. Save the current personal draft separately so experimenting never mutates a saved outfit.

Copy picker output into app-owned storage before committing the item. Use generated filenames and store relative paths so records survive a sandbox path change. On a failed insert, remove the unused copy. On startup, remove abandoned temporary imports. An unavailable image should offer re-import without losing its outfit or day. Treat thumbnails as derived files that can be regenerated. Save an outfit and its slots in one transaction; a failed save leaves the previous combination intact.

### Outfit readiness

Persist the status once on each item. Older records inherit available. On reading saved looks, join outfit slots to items and collect the unavailable members. An empty blocker list makes a nonempty outfit ready. Apply the same calculation when displaying upcoming plans. A missing referenced item is a repair condition and excludes the outfit from Ready now. Render status in text as well as colour.

Commit a laundry batch in one SQLite transaction, then refresh the closet, saved looks and visible plans from the committed state. Undo restores the previous statuses for that action. Computing readiness on read also works after restart and offline; the app needs no scheduled worker, notification permission or continuously running service. Status updates never edit the outfit slots or planned-day record.

### Native feasibility check

Test one flat garment, one patterned garment and one low-contrast garment on each target phone. Inspect edges on both light and dark backgrounds. Also test Android on a fresh installation with airplane mode enabled. ML Kit downloads the segmentation model through Google Play services, so first-use offline capture must still allow saving the original. [Android subject segmentation documentation](https://developers.google.com/ml-kit/vision/subject-segmentation/android)

## Module boundaries (keep these swappable)

- `removeBackground()` — platform shim; review can keep the original if no usable mask is available.
- `<DressingCanvas />` — layering renderer today; AI try-on renderer later.
- `storage/` — local DB + file access; can grow a cloud sync adapter later.

## Folder sketch

```
app/                 # Expo Router screens
  index.tsx          # Dress / home, with closet tray
  capture.tsx        # add item flow
  closet.tsx         # expanded wardrobe and item editing
  plan.tsx           # calendar
components/
  DressingCanvas.tsx
  ItemThumb.tsx
lib/
  removeBackground/  # native shim (ios + android), stub first
  storage/           # db + files
  model.ts           # types above
assets/
  avatar/            # mannequin base + slot anchors
```

## Open technical questions

- Exact anchor/offset model for placing cut-outs on the avatar so layering looks
  intentional rather than random. May need per-item manual nudge in the editor.
- Measure closet browsing and thumbnail loading with a realistically sized local collection before reconsidering SQLite.
- Image storage size management as closets grow (thumbnail vs. full-res).
