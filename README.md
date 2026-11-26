# Getup

> *getup (n.)* — an outfit, especially a striking or unusual one.

Getup is an iPhone and Android outfit planner. See how the clothes you own look together. Start with a neutral mannequin, or switch to a simple silhouette. Add photos of individual garments, pick their type and save the photos to your closet. Tap a garment to place it on the mannequin, then tap another of the same type to swap. Save a combination you like and assign it to a day.

## Status

From **Dress**, tap **Add clothing**, choose a photo and tap **Save and wear**. To compare pieces, tap their thumbnails below the mannequin. The tray shows available pieces and can be filtered by clothing type. Adding from a type carries it into photo review. You can retake a camera shot or choose another photo before saving. Save a named outfit, then tap **Plan a day** to choose its date. Selecting an occupied date asks you to confirm the replacement. Saved outfits and planned days show a thumbnail of the combination. Your draft, saved combinations and plan persist locally. **Try sample wardrobe** provides two example tops; earlier sample plans remain available. Imported photos currently keep their original backgrounds. The [prototype brief](docs/PROTOTYPE.md) describes the intended full flow.

## Try it on your phone

Use the Node version in `.nvmrc`. From the repository root:

```sh
npm ci
npm start
```

Install the matching Expo Go version on your phone. Connect the phone and development machine to the same network, then scan the terminal QR code using Camera on iPhone or the Expo Go scanner on Android. If the phone cannot reach the WSL server over LAN, restart with `npm start -- --tunnel` (requires internet and the Expo tunnel helper). To check a change locally, run `npm run typecheck` and `npm test`.

## The core idea in one loop

1. **Capture** a clothing item → review photo → save to your closet with a tag.
2. **Dress** — tap garment thumbnails to swap layers on the mannequin.
3. **Plan** — save the combo as an outfit and assign it to a day.

In **My closet**, tap a garment's status to mark it **In wash** or **Away**. **Ready now** shows outfits you can wear. **All saved** shows which pieces are missing. Today and future planned days show the same details. Tap **Back in closet** when the garment returns, or select several pieces under **In wash** to return a load together. From a blocked look under **All saved**, tap **Find replacements**, preview available pieces of the same type and save the combination as a new outfit.

## Key decisions (the short version)

- **Render approach:** paper-doll layering (cut-out PNGs stacked on an avatar), not
  AI virtual try-on. AI try-on is a later, optional "see it on me" feature behind one button.
- **Platform:** Expo / React Native — one codebase ships to iPhone **and** Android.
- **Background cutout:** on-device and free on both platforms (iOS Vision + Android ML Kit),
  wrapped behind a single `removeBackground()` shim.

Full reasoning in [docs/DECISIONS.md](docs/DECISIONS.md).

## Docs

- [docs/PRD.md](docs/PRD.md) — what we're building and why
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — how it's built
- [docs/ROADMAP.md](docs/ROADMAP.md) — phased plan from prototype to launch
- [docs/DECISIONS.md](docs/DECISIONS.md) — decision log with trade-offs
