# Getup

> *getup (n.)* — an outfit, especially a striking or unusual one.

Plan your outfits by building them on a little "character creation" screen.

Take a photo of yourself and individual photos of the clothes in your closet.
The app cuts each item out of its background, and you dress an avatar by dragging
items into slots (head / top / bottom / shoes / accessories). Save the combos as
outfits and assign them to days on a calendar.

## Status

Greenfield — planning stage. No code yet. See [docs/](docs/) for the full plan.

## The core idea in one loop

1. **Capture** a clothing item → auto-remove background → save to your closet with a tag.
2. **Dress** — fill body slots from your closet on the dressing screen.
3. **Plan** — save the combo as an outfit and assign it to a day.

If that loop is fun, the app works. Everything else is polish.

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
