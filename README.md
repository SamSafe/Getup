# Getup

> *getup (n.)* — an outfit, especially a striking or unusual one.

Getup is an iPhone and Android outfit planner. See how the clothes you own look together. Start with a neutral mannequin, or switch to a simple silhouette. Add photos of individual garments, pick their type and save the photos to your closet. Tap a garment to place it on the mannequin, then tap another of the same type to swap. Save a combination you like and assign it to a day.

## Status

From **Dress**, tap **Add clothing**, choose a photo and tap **Save and wear**. To compare pieces, tap their thumbnails below the mannequin. The tray shows available pieces and can be filtered by clothing type. Adding from a type carries it into photo review. You can retake a camera shot or choose another photo before saving. Save a named outfit, then tap **Plan a day** to choose its date. Selecting an occupied date asks you to confirm the replacement. Saved outfits and planned days show a thumbnail of the combination. Your draft, saved combinations and plan persist locally. **Try sample wardrobe** provides two example tops; earlier sample plans remain available. Imported photos currently keep their original backgrounds. The [prototype brief](docs/PROTOTYPE.md) describes the intended full flow.

## Try it on your phone

Install Expo Go for SDK 58 on the phone. On your development computer, open PowerShell in the repository and run the following. Use the Node version in `.nvmrc` (24). A fresh checkout also needs `npm ci` first. [Expo Go downloads](https://expo.dev/go)

```powershell
cd $HOME\Desktop\projects\Getup
npm start -- --go
```

Keep the terminal running and use the same Wi-Fi on both devices. On iPhone, run `npx expo login` before starting the server, sign into Expo Go with the same account and scan the terminal QR code with Camera. On Android, use the scanner inside Expo Go. If the phone cannot reach the computer over Wi-Fi (Windows Firewall may block it), stop the server with Ctrl+C and restart with `npm start -- --go --tunnel`, then scan the new code. [Expo device instructions](https://docs.expo.dev/get-started/start-developing/)

For an install that launches with the computer off, use an internal preview build. Android supports a directly installable APK. An iOS ad hoc build needs a registered device and Apple Developer Program membership. [Expo internal distribution](https://docs.expo.dev/build/internal-distribution/)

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
