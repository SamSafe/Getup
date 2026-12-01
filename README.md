# Getup

Plan an outfit on iPhone or Android using photos of clothes you already own. Try a shirt on a neutral mannequin or silhouette, swap in another piece, then save the combination and choose a day to wear it.

[Try it on your phone](#try-it-on-your-phone) · [Prototype guide](docs/PROTOTYPE.md) · [Product decisions](docs/DECISIONS.md)

## Put together your first outfit

1. In **Dress**, choose **Try sample wardrobe**, or tap **Add clothing** to photograph or import a garment. Pick its type and tap **Save and wear**. Imported photos currently keep their backgrounds.
2. Tap a thumbnail to swap in another available piece. Filter the tray by clothing type to compare alternatives.
3. Save the outfit and choose **Plan a day**. The calendar shows a preview and asks before replacing an existing plan. Drafts, saved outfits, and planned days persist locally.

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
