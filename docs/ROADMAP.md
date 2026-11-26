# Roadmap — Getup

Phased so the riskiest assumption (is dressing the avatar *fun*?) is tested as early
as possible, with native/infra work deferred until the loop is proven.

## Delivery order

1. Ship a permission-free sample dressing screen on iPhone and Android.
2. Keep named sample looks and a weekly plan across restarts. The week starts Monday; previous, next and current-week controls move by calendar weeks. Select a day to assign, replace or clear one saved look. The same outfit can appear on multiple dates. Leaving the chooser without selecting keeps the existing plan. Crossing a month, year or daylight-saving boundary must preserve local calendar dates.
3. Add a separate personal closet with durable photo import, category selection and original-photo review. Keep sample records distinguishable when introducing personal items.
4. Add garment availability, Ready now, and current blocker details on upcoming plans. Test the full first-session loop before investing in native segmentation.
5. Add real cutouts, then test on physical phones before broadening the wardrobe editor. Measure first-session completion with the study in the prototype brief.

The weekly planner pulls a small part of the calendar milestone forward so the first sample build can answer “what will I wear this week?” The personal closet and study remain release gates.

## Phase 0 — Skeleton (runs in Expo Go)

Implemented sample scope: Dress, save and reopen a sample look, and assign, replace or clear it on any day of a navigable week. The personal closet now supports camera and library input, review, category filters and durable storage. Imported pieces now layer on the mannequin, personal combinations can be saved and reopened, and the week planner supports both personal and sample outfits. Garment status, Undo, Ready now, All saved and current blockers on upcoming dates are implemented. The In wash filter supports batch return and Undo. Blocked looks offer same-type replacements, a mannequin preview and Save as new. Physical-device acceptance and the first-session study remain open. On one iPhone and one Android phone, swap tops, save an outfit, plan it for tomorrow, close and reopen the app, and confirm the plan persists. For the capture milestone, also exercise photo permission denial, library import and offline reopening on each phone.

**Device acceptance for this increment:** On each phone, deny the camera request and import a shirt from the library. Cancel once and confirm the count stays the same. Save it as Tops, restart offline and open the Tops filter. Verify the image loads, the library original is intact and the sample outfits still open. Then grant camera access and repeat with a photo taken inside Getup. Wear two different categories, save the combination, swap one piece and reopen the saved look. From Dress, filter the tray to Tops and add another shirt. Pick a replacement photo, cancel the picker, and verify the first preview and type survive. Save it, compare the two tops in the tray, and save two different outfits with the same name. Use the planner thumbnails to assign one to tomorrow, restart, and verify the original pairing and date.

Goal: the full core loop works end to end, even if rough.

- [x] Expo + TypeScript + Expo Router project scaffold.
- [ ] Local data layer (SQLite) with Item / Outfit / PlannedDay models.
- [x] Capture or import, review the original photo, choose a category and save to the personal closet.
- [x] Personal closet browser, filterable by category.
- [x] Dress home: open on a bundled mannequin with a silhouette option. Tap a garment to replace its layer.
- [x] Save outfit with a name and a thumbnail rendered from its saved layers.
- [x] Outfit availability: garment status, Ready now and All saved views, same-type swap, batch return and Undo.
- [x] Calendar: assign an outfit to a day, view planned days.

**Exit criteria:** pass the six steps and first-session decision rule in the [prototype brief](PROTOTYPE.md). Start with two sample tops on a neutral mannequin; finish with a personal outfit that survives a restart on the chosen date.

## Phase 1 — Real cutouts

Goal: items actually look like clean stickers.

- [ ] Move to Expo Dev Client / prebuild.
- [ ] Native `removeBackground` module: iOS Vision + Android ML Kit behind the shim.
- [ ] Original-photo review for unsupported devices, unavailable models and rejected masks.
- [ ] Cut-out quality pass: edge cleanup, drop shadow so items read as layered.

**Exit criteria:** a typical closet photo produces a clean, usable cut-out on both platforms.

## Phase 2 — Make it yours

Goal: the avatar feels personal; dressing feels intentional.

- [ ] Per-item anchor/offset nudging so layers sit naturally.
- [ ] Richer tagging (color auto-detect, season, occasion) and smarter closet filters.
- [ ] Outfit thumbnails and a nicer outfit library.

## Phase 3 — Polish & ship

- [ ] Onboarding that gets a user to ~10 items fast.
- [ ] Empty states, loading, error handling, offline robustness.
- [ ] App icons, store assets, privacy copy (all data is local).
- [ ] TestFlight + Android internal testing.
- [ ] App Store + Play Store submission.

## Phase 4 — The "wow" upsell (optional)

- [ ] "See it on me" AI virtual try-on behind one button (premium / metered).
- [ ] Renderer slots into `<DressingCanvas />` boundary; per-render cost gated.

## Later / backlog

- Weather- and occasion-aware outfit suggestions.
- Wear tracking, cost-per-wear, "haven't worn lately" nudges.
- Sharing / social / stylist collaboration.
- Cloud sync + multi-device.

## Guiding sequencing rule

Don't build native, AI, or cloud work until the plain layered loop has proven it's fun.
Each phase should be shippable-ish on its own.
