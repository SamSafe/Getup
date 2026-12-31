# Roadmap — Getup

> **Updated 30 December 2026:** the Mixer redesign replaces the mannequin screens described here. See [ADR-008](DECISIONS.md) and [DESIGN.md](../DESIGN.md).

Phased so the riskiest assumption (is dressing the avatar *fun*?) is tested as early
as possible, with native/infra work deferred until the loop is proven.

## Next milestones after the November 26 audit

Reviewed implementation `5edbef9`. TypeScript, all 14 Node tests (America/Edmonton), and iOS and Android Metro exports passed locally. The tests exercise SQLite, state restoration, calendar arithmetic and filtering. Physical capture, screen-reader navigation and offline relaunch of an installed build remain unverified.

| Order | Finding and evidence | Next change and acceptance check |
|---|---|---|
| 1. Isolate recovery | The root layout wraps every route in `WardrobeProvider`. If the settings and calendar record fails to restore, the provider renders only Retry. Even a healthy personal closet becomes unreachable. | In a focused commit, keep personal capture and dressing reachable with a temporary base preference. Preserve the unreadable record and disable writes that depend on it until recovery. Inject malformed, newer-version and transiently unreadable records. Verify closet access, byte-for-byte preservation, and recovery after a successful retry. |
| 2. Repair a garment photo | The closet shows “Photo unavailable” after an image error. Importing a replacement creates a new garment ID, while saved outfits still reference the old one. Readiness uses laundry status alone. | Add a repair action for the existing garment. Stage and review the replacement before committing it. In a disposable wardrobe, remove one photo shared by two outfits. Verify that cancel and failed saves keep the old record and that a successful repair restores both previews and their planned dates after restart. |
| 3. Run the phone acceptance pass | CI exports bundles. Picker permissions, camera interruption, touch targets and cold launch require runtime checks. Outfit buttons expose only their supplied label, so two identically named looks can sound identical even when their thumbnails differ. | Use one iPhone and one Android phone. Run the capture and planning scenario below, then test a blocked outfit, a swap, batch laundry return and Undo. Repeat same-name selection using VoiceOver and TalkBack. Test offline cold launch with an installed build that embeds its bundle. Record device, OS, commit and first failing step. Fix each reproducible blocker in a separate commit and repeat that step. |
| 4. Observe first use | The repository contains a study script but no participant results. We do not yet know whether capture, choosing pieces or the rectangular photo is the main source of friction. | Use the five-person task in the [prototype brief](PROTOTYPE.md). Record completion, first hesitation and whether each person adds a garment. The existing targets are four of five planning unaided and three of five adding a piece. If either target is missed, revise the step where people stalled and repeat it. |
| 5. Decide the cutout scope | The current import path saves a JPEG and the renderer resolves garment IDs to JPG files. Transparent cutouts require storage and rendering work as well as segmentation. | If originals obscure comparisons, run a narrow feasibility test on both phones with flat, patterned and low-contrast garments. Compare edges, capture-to-preview time and offline fallback. If acceptable, split implementation into format-aware storage with legacy JPEG coverage, platform adapters, then review with Keep original. |

The settings recovery and garment photo repair changes are implemented. Verify retry, cancellation and repair after cold launch on both phones.

Device availability is the dependency for milestones 3 and 4. Start booking the phone pass while implementing the two recovery fixes. Defer a calendar schema migration until a specific need, such as safe deletion across linked outfits and dates, justifies migrating existing plans.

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

- [x] Move to Expo Dev Client / prebuild (Android build settings; no build made yet).
- [x] Android `removeBackground` module with ML Kit. Needs a check on a real phone.
- [ ] iPhone `removeBackground` module with Vision.
- [x] Original-photo review for unsupported devices, unavailable models and rejected masks.
- [ ] Cut-out quality pass: edge cleanup, drop shadow so items read as layered.

**Exit criteria:** a typical closet photo produces a clean, usable cut-out on both platforms.

## Phase 2 — Make it yours

Goal: the avatar feels personal; dressing feels intentional.

- [ ] Per-item anchor/offset nudging so layers sit naturally.
- [ ] Richer tagging (color auto-detect, season, occasion) and smarter closet filters.
- [ ] Review outfit library navigation with a larger wardrobe during device testing. Saved thumbnails are already available.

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
