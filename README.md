# Getup

Plan an outfit on iPhone or Android using photos of clothes you already own. Swipe tops, bottoms and shoes until they match, save the combination and choose a day to wear it.

[Try it on your phone](#try-it-on-your-phone) · [Prototype guide](docs/PROTOTYPE.md) · [Product decisions](docs/DECISIONS.md)

## Put together your first outfit

1. In **Today**, tap **Add clothes** and photograph or import one garment at a time. Trim the photo, pick its type and save. To look around first, choose **Try sample clothes**.
2. In **Dress**, swipe a row or tap the clothes at the sides. **Shuffle** suggests a mix. Tap **Save outfit** when you like it.
3. Open the outfit and tap a day under **Plan a day**, or pick outfits in **Week**. **Today** shows what you planned, or suggests something that's ready to wear.

## Try it on your phone

Install Expo Go for SDK 58 on the phone. On your development computer, open PowerShell in the repository and run the following. Use the Node version in `.nvmrc` (24). A fresh checkout also needs `npm ci` first. [Expo Go downloads](https://expo.dev/go)

```powershell
cd $HOME\Desktop\projects\Getup
npm start -- --go
```

Keep the terminal running and use the same Wi-Fi on both devices. On iPhone, run `npx expo login` before starting the server, sign into Expo Go with the same account and scan the terminal QR code with Camera. On Android, use the scanner inside Expo Go. If the phone cannot reach the computer over Wi-Fi (Windows Firewall may block it), stop the server with Ctrl+C and restart with `npm start -- --go --tunnel`, then scan the new code. [Expo device instructions](https://docs.expo.dev/get-started/start-developing/)

For an install that launches with the computer off, use an internal preview build. On Android that is an APK you install directly. It needs a free Expo account, and builds run on Expo's servers:

```powershell
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build --platform android --profile preview
```

`init` is needed once. It links the project to your Expo account and adds the project ID to `app.json`; commit that change. The installed app keeps its own closet, separate from the one in Expo Go.

Removing photo backgrounds works only in an installed Android app, not in Expo Go. While working on it, build with `--profile development` instead. That app loads code from this computer: run `npm start -- --dev-client` and open Getup on the phone. It needs a new build only when native code or packages change. The first use downloads Google's cut-out model, so be online once; after that it works offline and photos stay on the phone.

An iOS ad hoc build needs a registered device and Apple Developer Program membership. [Expo internal distribution](https://docs.expo.dev/build/internal-distribution/)

## The core idea in one loop

1. **Capture** a clothing item → review photo → save to your closet with a tag.
2. **Dress** — swipe each row of clothes until they match.
3. **Plan** — save the combo as an outfit and assign it to a day.

Open **My closet** from Dress and tap a garment to rename it, change its type, replace its photo, delete it, or mark it **In wash** or **Away**. Outfits that need it say so, and **Replace** finds an available alternative and saves it as a new outfit. To put a load of laundry away, open the **In wash** filter, untick anything that isn't back yet and tap **Put back in closet**.

## Key decisions (the short version)

- **Render approach:** each garment in its own tile. Mannequin and "Me" views follow once
  backgrounds can be removed. No AI virtual try-on.
- **Platform:** Expo / React Native — one codebase ships to iPhone **and** Android.
- **Background cutout:** on-device and free on both platforms (iOS Vision + Android ML Kit),
  behind a single `removeBackground()` shim. Built for Android, not for iPhone yet.

Full reasoning in [docs/DECISIONS.md](docs/DECISIONS.md).

## Docs

- [DESIGN.md](DESIGN.md) — how it looks and behaves
- [docs/PRD.md](docs/PRD.md) — what we're building and why
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — how it's built
- [docs/ROADMAP.md](docs/ROADMAP.md) — phased plan from prototype to launch
- [docs/DECISIONS.md](docs/DECISIONS.md) — decision log with trade-offs
