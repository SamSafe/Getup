# Getup

> *getup (n.)* — an outfit, especially a striking or unusual one.

See how the clothes you own look together. Start with a neutral mannequin, or switch to a simple silhouette. Add photos of individual garments, pick their type and save the cutouts to your closet. Tap a garment to place it on the mannequin, then tap another of the same type to swap. Save a combination you like and assign it to a day.

## Status

The sample wardrobe is runnable. Switch between two tops on the mannequin or silhouette, save a named outfit, then open **Plan the week** to assign it to a date. The sample draft, saved looks and weekly plan persist on the device or in the same browser. Personal garment capture, background removal and laundry tracking are planned. The [prototype brief](docs/PROTOTYPE.md) describes the intended full flow.

## Run the sample

Use the Node version in `.nvmrc`. From the repository root:

```sh
npm ci
npm run web
```

For a mobile preview, run `npm start` and open the project with a compatible Expo Go installation. To check a change locally, run `npm run typecheck` and `npm test`.

## The core idea in one loop

1. **Capture** a clothing item → auto-remove background → save to your closet with a tag.
2. **Dress** — tap garment thumbnails to swap layers on the mannequin.
3. **Plan** — save the combo as an outfit and assign it to a day.

In Saved outfits, **Ready now** shows the looks you can put on with the clothes you have to hand. Mark a garment **In wash** or **Away** once and every look that uses it updates.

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
