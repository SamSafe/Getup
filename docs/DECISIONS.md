# Decision Log — Getup

Lightweight ADRs. Newest decisions reflect the latest thinking; revisit as we learn.

## ADR-001 — Render outfits with paper-doll layering, not AI try-on

**Decision:** The MVP renders outfits by layering background-removed clothing PNGs onto
an avatar in fixed z-order. AI virtual try-on is deferred to an optional later feature.

**Why:**
- It's literally the "character creation screen" the product is about.
- $0 marginal cost — no per-render API spend while validating an unproven idea.
- Works offline, predictable output, no dependence on a model mangling patterns/logos.
- AI try-on is a feature you *add to a working app*, not a foundation. Building it first
  means paying per tap to test an idea that might not stick.

**Alternatives considered:**
- *AI virtual try-on:* highest wow, but per-image cost, latency, internet dependency,
  and you don't control output quality. Slotted in later behind one button.
- *Flat-lay collage:* easiest to build, but it's a mood board — already exists, low ceiling.

**Status:** Accepted.

## ADR-002 — Build on Expo / React Native, ship iOS + Android from one codebase

**Decision:** Use Expo (React Native) + TypeScript rather than native Swift/SwiftUI.

**Why:**
- Requirement to ship to **both** iPhone and Android. Pure Swift would mean a second
  Kotlin codebase and double maintenance.
- Shared TypeScript screens and domain logic keep the two mobile apps in step.
- The only real cost vs. native is some camera/Vision polish — not worth a second
  codebase for an MVP.

**Alternatives considered:**
- *Pure Swift/SwiftUI:* best native camera + Vision integration, but iOS-only.
  Rejected once Android became a requirement.

**Status:** Accepted.

## ADR-003 — Background removal is on-device and free on both platforms

**Decision:** Wrap platform-native segmentation behind one `removeBackground()` shim.
iOS uses Vision foreground-mask; Android uses ML Kit Subject Segmentation. A hosted
API was considered as a fallback. The prototype uses original-photo review when a cutout is unavailable (see the working defaults below).

**Why:**
- The cutout is the technical crux and happens constantly (every item added). It must
  be free and offline, or onboarding cost kills the app.
- Both platforms now provide good on-device segmentation at no cost.

**Implication:** Requires a custom native module → Expo Dev Client / prebuild (not Expo
Go) once the real implementation lands. Mitigated by ADR-004.

**Status:** Accepted.

## ADR-004 — Stub the native path first; prove the loop in Expo Go

**Decision:** Ship a stub `removeBackground()` that returns the original image so the
entire app runs in Expo Go. Wire real native segmentation only after the core loop
(capture → dress → plan) feels good.

**Why:** Keeps risky native work off the critical path. The thing we most need to learn
is whether dressing the avatar is fun — that doesn't require real cutouts to test.

**Status:** Accepted.

## ADR-005 — Local-first, no backend in the MVP

**Decision:** All data (item records, images, outfits, planned days) lives on-device.
No accounts, no cloud sync in the MVP.

**Why:** Removes auth, infra, privacy-surface, and cost. A sync adapter can be added at
the `storage/` boundary later without reworking the app.

**Status:** Accepted.

## Working defaults for the first prototype

Use a bundled mannequin or silhouette, fixed slot boxes, SQLite and an original-photo fallback. These choices let us test whether swapping garments helps someone decide what to wear, with no account or paid service. The Android model may need a first-time download. The [prototype brief](PROTOTYPE.md) defines the test; revisit placement controls if garment alignment prevents people from judging an outfit. A personal photo and body measurements are unnecessary for the first release. Hosted cutouts remain a later decision.

## ADR-006 — Name the product "Getup"

**Decision:** The product is named **Getup** ("getup" = an outfit, esp. a striking one).

**Why:**
- Neutral/unisex and says what the app is about, without the feminine skew of "Paperdoll."
- Distinctive in the category: no existing outfit/closet app is named "Getup" (nearest
  neighbors are *GetWardrobe* and *Fits* — different names).
- Earlier candidates were rejected for being crowded generic terms: *Lookbook* (direct
  competitor *Personal Lookbook* + generic industry word) and *Stencil* (established
  graphic-design SaaS + a swarm of tattoo/drawing apps).

**Open follow-ups:** secure domain (bare `.com` likely taken as a common word —
consider `getgetup`/`.app`/`.style` variants) and social handles before public launch.

**Status:** Accepted.

## ADR-007 — Mobile stack review for garment capture

Keep Expo, React Native and TypeScript for the closet, dressing screen and week planner. Use a local Expo module with Swift and Kotlin implementations for cutouts. This choice also fits a fresh implementation: the calendar and wardrobe rules are identical on both phones, while the one platform-specific operation has a small input and output. Expo supports local modules in development builds. [Expo native modules](https://docs.expo.dev/workflow/customizing/)

Flutter and Dart would be a good fit for a freeform canvas with custom painting and hit testing. Getup currently places a handful of image layers at fixed anchors. Flutter would still need a plugin or native bindings to invoke the same segmentation APIs. Two platform-native apps would allow direct SDK calls, but would give us two dressing and planning interfaces to implement and verify. Kotlin Multiplatform could share the calendar and wardrobe logic if native interfaces became necessary. [Flutter custom painting](https://api.flutter.dev/flutter/rendering/CustomPainter-class.html) · [Flutter native interop](https://docs.flutter.dev/platform-integration/platform-channels) · [Kotlin platform sharing](https://kotlinlang.org/docs/multiplatform/share-on-platforms.html)

**Device check for the cutout milestone.** Pass a local garment file to the native module, write the transparent result to a temporary file, and return its URI to the review screen. Test the same flat, patterned and low-contrast garments on both phones. Inspect thin straps, sleeve edges and gaps between paired shoes. Record time to preview, whether the result was kept, and whether it reopens offline. On a fresh Android installation also try airplane mode before the model downloads. Offer the original image or a retake when a mask is unavailable. Apple provides foreground instance masks; Google's subject segmentation is beta and its model is delivered by Play services. [Apple Vision sample](https://developer.apple.com/documentation/vision/applying-visual-effects-to-foreground-subjects) · [Android subject segmentation](https://developers.google.com/ml-kit/vision/subject-segmentation/android)

Revisit the renderer if on-device profiling shows dropped frames with real garment layers during movement or resizing. Revisit the segmentation model if garment edges fail the review. Neither outcome has been measured on physical phones yet.

## ADR-008 — Dress by swiping rows, with body views after cutouts (30 December 2026)

**Decision:** Dress shows each garment in its own tile and the wearer swipes rows until they match ("Mixer"). This replaces the mannequin renderer from ADR-001 for now. Mannequin and "Me" (the wearer's own photo, kept on the phone) views come back once backgrounds can be removed. AI try-on stays out of scope.

**Why:**
- Imported photos keep their backgrounds. On the mannequin a coat hid the shirt completely, and shoes were too small to judge.
- Swiping is quicker and more playful than tapping thumbnails under a figure, which is what the prototype needs to prove.
- Separate tiles work today in Expo Go. Cutouts need a native module and an installable build.

**Also decided:**
- Dresses is a garment type. A dress and a top or bottoms replace each other.
- An outfit can be deleted while it is planned. The confirmation says how many days it will be cleared from.
- A garment can be deleted only when no saved outfit uses it.
- The sample clothes are for trying the interaction and save nothing. Days planned with older sample looks still show.
- An unreadable planner can be repaired. Repair keeps valid days and stores the original record beside it.

**Status:** Accepted. Supersedes the renderer part of ADR-001.

## ADR-009 — Android cutouts with ML Kit (31 December 2026)

**Decision:** A local Expo module (`modules/cutout`) runs ML Kit subject segmentation on the phone. Adding a photo makes a cutout automatically and shows it for review, with the original one tap away. Trimming the original and returning to Cut out makes a new one from the trimmed area.

**Details that matter:**
- Cutouts are PNGs trimmed to the garment, at most 1024 pixels on the longest side. Android decodes PNGs at full size, so larger ones could exhaust memory in a big closet.
- A cutout's file name, including `.png`, is stored in `garment_photos`. Names without an extension are still JPEGs, so existing clothes need no migration.
- The Play Store fetches the model with the app. An APK installed directly doesn't, so opening Add clothes requests it. Until it arrives, the wearer is told and can save the original.
- The feature is hidden where the module is missing: iPhone for now, and Expo Go.

**Risk:** the ML Kit library is a beta (16.0.0-beta1) with no support guarantee. Edge quality on real clothes hasn't been measured. If it fails, revisit the model before building the mannequin.

**Status:** Accepted, pending the device check in ADR-007.
