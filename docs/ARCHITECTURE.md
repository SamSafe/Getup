# Architecture — Closet Planner

## Stack

- **Framework:** Expo (React Native), TypeScript. One codebase → iOS, Android, web preview.
- **Navigation:** Expo Router (file-based).
- **State / data:** local-first. Item + outfit records in a local DB
  (SQLite via `expo-sqlite`, or WatermelonDB if relations get heavy); image files in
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
- **Fallback (any platform / older OS):** a hosted background-removal API. Costs per
  call and needs internet, so it's a graceful degrade, not the default path.

Because this needs native code, it ships as a **custom Expo native module** (or a
config plugin), which means using **Expo Dev Client / prebuild**, not Expo Go, once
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
- MVP avatar = a simple neutral mannequin/silhouette asset. Using the user's own photo
  as the base is a later enhancement.
- Keep the renderer behind a `<DressingCanvas outfit={...} />` component so the layering
  engine can later be swapped for an AI try-on renderer without touching the rest of the app.

## Data model (first pass)

```
Item
  id            string
  imageUri      string      // cut-out PNG in document dir
  category      enum        // head | top | bottom | outerwear | shoes | accessory
  color         string?     // optional tag
  season        enum[]?     // optional
  occasion      string[]?   // optional
  createdAt     number

Outfit
  id            string
  name          string
  itemIds       string[]    // references Items, one per filled slot
  thumbnailUri  string?     // rendered preview
  createdAt     number

PlannedDay
  date          string      // ISO yyyy-mm-dd (primary key)
  outfitId      string      // references Outfit
```

## Module boundaries (keep these swappable)

- `removeBackground()` — platform shim; can fall back to hosted API.
- `<DressingCanvas />` — layering renderer today; AI try-on renderer later.
- `storage/` — local DB + file access; can grow a cloud sync adapter later.

## Folder sketch

```
app/                 # Expo Router screens
  index.tsx          # closet / home
  capture.tsx        # add item flow
  dress.tsx          # dressing screen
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
- Whether SQLite is enough or relations justify WatermelonDB.
- Image storage size management as closets grow (thumbnail vs. full-res).
