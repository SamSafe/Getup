# Roadmap — Closet Planner

Phased so the riskiest assumption (is dressing the avatar *fun*?) is tested as early
as possible, with native/infra work deferred until the loop is proven.

## Phase 0 — Skeleton (runs in Expo Go)

Goal: the full core loop works end to end, even if rough.

- [ ] Expo + TypeScript + Expo Router project scaffold.
- [ ] Local data layer (SQLite) with Item / Outfit / PlannedDay models.
- [ ] Add-item flow: camera/import → **stubbed** `removeBackground()` (returns original) →
      tag category → save to closet.
- [ ] Closet browser, filterable by category.
- [ ] Dressing screen: body slots, fill from closet, swap items, layered render on a
      placeholder mannequin.
- [ ] Save outfit (name + thumbnail).
- [ ] Calendar: assign an outfit to a day, view planned days.

**Exit criteria:** you can add a handful of items and plan a week of outfits without
leaving the app. The loop *feels* good.

## Phase 1 — Real cutouts

Goal: items actually look like clean stickers.

- [ ] Move to Expo Dev Client / prebuild.
- [ ] Native `removeBackground` module: iOS Vision + Android ML Kit behind the shim.
- [ ] Hosted-API fallback path for unsupported devices.
- [ ] Cut-out quality pass: edge cleanup, drop shadow so items read as layered.

**Exit criteria:** a typical closet photo produces a clean, usable cut-out on both platforms.

## Phase 2 — Make it yours

Goal: the avatar feels personal; dressing feels intentional.

- [ ] Optional: use the user's own photo/silhouette as the avatar base.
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
