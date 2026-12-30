# Product Requirements — Getup

> **Updated 30 December 2026:** the Mixer redesign replaces the mannequin screens described here. See [ADR-008](DECISIONS.md) and [DESIGN.md](../DESIGN.md).

## Problem

Getting dressed is a daily decision people make blind: they forget what they own,
re-wear the same few things, and can't picture combinations without physically
trying them on. Existing tools are either generic photo albums or mood-board
collage apps that don't actually let you *see an outfit assembled*.

## Vision

A personal styling app where your real wardrobe becomes a playable "character
creation" screen. You photograph your clothes once; from then on you dress a
little avatar by mixing items, and plan what you'll wear day to day.

## Target user

- People who care about what they wear and own enough clothes that combinations
  aren't obvious.
- Early skew: fashion-interested individuals, people doing capsule-wardrobe or
  "shop your closet" challenges, anyone who plans outfits ahead (travel, work weeks).

## Core user stories (MVP)

1. As a user, I can **add a clothing item** by taking or importing a photo; the app
   removes the background so I get a clean cut-out.
2. As a user, I can **tag an item** with a category (head, top, bottom, shoes,
   outerwear, accessory) and optional attributes (color, season, occasion).
3. As a user, I can **browse my closet** filtered by category.
4. As a user, I can **build an outfit** on a dressing screen by filling body slots
   from my closet, swapping items in and out.
5. As a user, I can **save an outfit** and give it a name.
6. As a user, I can **assign an outfit to a day** and see a calendar of planned days.

7. As a user, I can mark a garment **In wash** or **Away**, find the saved looks I can wear now, and restore the garment when it returns.

## First release behavior

The working design uses a bundled mannequin, an optional silhouette, six clothing slots and one outfit per local calendar date. Swapping one garment keeps the other slots in place. The wearer can plan a partial outfit and fill the remaining slots later. The [prototype brief](PROTOTYPE.md) specifies each screen, how edits affect saved dates, and what to test with the first five participants.

## Later (post-MVP)

- "See it on me" — AI virtual try-on for a photoreal render (premium, per-render cost).
- Outfit suggestions (weather-aware, occasion-aware, "you haven't worn this lately").
- Wear-tracking / cost-per-wear stats.
- Sharing outfits, social feed, or stylist collaboration.
- Layering depth (tucked/untucked, jacket over shirt) and pose variations.

## Non-goals (for now)

- Photoreal rendering in the MVP. The MVP is deliberately "sticker collage on a body."
- Shopping / e-commerce integration.
- Multi-user accounts and cloud sync (MVP is local-first, single device).

## Success signal

The MVP succeeds if a user who has added ~15+ items keeps coming back to build and
plan outfits. The proxy metric for the prototype: does dressing the avatar feel
*fun and fast* enough that people do it unprompted? If yes, the idea has legs.

## Key UX principles

- **Capture must be near-frictionless** — adding an item should take seconds, because
  a closet has dozens of items and onboarding effort is the main drop-off risk.
- **The dressing screen is the product** — it must feel tactile, quick, and a little
  playful. Drag, snap, swap.
- **Local-first, offline-first** — everything works with no account and no internet.
