# Getup

Phone app for planning outfits from photos of clothes you own: swipe rows of clothes until they
match (the "Mixer", see `DESIGN.md`), outfits save locally and get assigned to days. Expo SDK 58 +
React Native + Expo Router + TypeScript, local storage with `expo-sqlite`. Early prototype for iPhone and
Android. README is the user guide; `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/ROADMAP.md`,
`docs/DECISIONS.md` and `docs/PROTOTYPE.md` hold the plan.

## Run and test (Windows)

- Node 24 (`.nvmrc` is 24.13.0; with fnm set up, `cd` here switches to it). Fresh checkout: `npm ci`.
- On the user's phone: `npm start -- --go`, scan the QR in Expo Go (SDK 58). If Windows Firewall blocks
  the phone, restart with `npm start -- --go --tunnel`. iPhone needs `npx expo login` with the same account
  as Expo Go; the user signs in, not you.
- Checks before calling a change done (same as CI): `npm run typecheck`, `npm test` (Node's test runner on
  `tests/*.test.mjs`, logic and the closet store in `lib/`), `npm run check:mobile` (`expo export --platform all` proves
  both platforms bundle).
- There is no web target (`app.json` lists iOS and Android only), so a screen change is verified on the
  phone. Say so when you haven't seen it there.

## Conventions

- Screens in `app/` (Expo Router), shared UI in `components/`, logic and persistence in `lib/`. Keep logic
  in `lib/` so it stays testable without a device, and add a `tests/*.test.mjs` case for new rules
  (availability, outfits, week planning).
- `DESIGN.md` is the visual authority. Colours, type and spacing come from `components/theme.ts`.
- Closet schema changes go in `migrations` in `lib/garments.ts` with a case in `tests/store.test.mjs`, which runs
  the real `lib/closet.ts` against SQLite with small stand-ins for the native modules.
- Background removal goes through `lib/removeBackground.ts`. Android uses ML Kit in `modules/cutout`; iPhone (Vision) isn't
  built. It is missing in Expo Go, so everything must still work with original photos. Don't add a paid or cloud cut-out service without a decision in `docs/DECISIONS.md`.
- Every status change offers Undo; keep that pattern for new actions.
- Sample garment images must have permission to distribute.
- `eas.json` has two Android profiles: `development` (loads code from the computer, needed after native changes) and
  `preview` (a standalone APK). No iOS or store profiles yet. Ask before
  starting a build, adding another profile or publishing anything. The user signs in to Expo, not you.
