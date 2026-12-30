# Getup prototype brief

> **Updated 30 December 2026:** the Mixer redesign replaces the mannequin screens described here. See [ADR-008](DECISIONS.md) and [DESIGN.md](../DESIGN.md).

## The first minute

Open Dress. A neutral mannequin fills the top of the screen; a strip of garment thumbnails sits below it. On first use, offer **Add clothing** and **Try a sample**. After setup, open directly to the last outfit. The closet starts as this same strip. An **All clothes** action expands it for browsing or editing. Saved outfits lead to the calendar when the wearer wants to plan a day.

1. **Start dressing.** Open straight onto the mannequin. Appearance offers a flat silhouette using the same pose. Both are bundled illustrations. No body image, measurements, or camera permission is requested at launch.
2. **Add clothing.** Select Tops, Bottoms, Outerwear, Shoes, Headwear or Accessories and tap **+**. Take or import a photo of one piece laid flat, or a pair of shoes together. The selected type is already filled in. Adding from All clothes asks for one type on the review screen.
3. **Review and save.** Start background removal as soon as a garment photo is chosen. Show the actual result, the editable type and one **Save** button. No name, brand or tags required. Save creates one closet item, returns to Dress and puts it on the photo. A poor cutout offers Retake or Keep original.
4. **Compare.** Tap a second top to replace the first one. Trousers, shoes and jacket stay in place. Tap Remove to clear the selected layer. Remember the draft automatically. **Save outfit** creates a reusable combination; suggest a name and let the wearer change it. **Plan a day** appears after saving.

### Placement

Draw the chosen illustration as the bottom layer. Fit each transparent garment into its category’s preset box, preserving its proportions. Use one item per category and draw outerwear over tops. Offer **Adjust** only when the default looks wrong: move and resize the piece, reset it, or reuse its position next time on either illustration. This is a flat visual comparison of colours and shapes. The preview helps judge colour, shape and layering. Garment sizing remains outside its scope.

Name the category and selected state for screen readers. Every everyday action works by tapping; alignment controls also have directional and size buttons.

### Saved outfits and laundry

Imagine that Office and Dinner both use the navy shirt, while Saturday uses a green tee. From the shirt thumbnail, open its quick actions and tap **In wash**. Office and Dinner leave **Ready now** immediately. Saturday stays. Under **All saved**, both original looks remain visible with “Navy shirt · in wash.” When the shirt is clean, open **Closet → In wash**, select it and tap **Back in closet**. Offer multi-select here for putting away a load at once.

- Each new piece starts **Available**. Use **In wash** for laundry and **Away** for packed, loaned or otherwise inaccessible pieces. Worn jeans can go straight back into the closet. Saving, planning or wearing a look has no automatic effect on cleanliness.
- **Saved outfits** opens to **Ready now** with an **All saved** switch. A saved look qualifies when every included garment is available. Empty accessory or outerwear slots are fine. With no ready looks, show “None ready right now” and a **See saved outfits** action. With no saved looks at all, invite the wearer to save their first combination.
- A blocked look lists all unavailable pieces and their reasons. **Swap** opens available pieces of the same type. Show a draft preview and offer **Save as new**; the original stays intact. If that category has no available alternatives, say so and allow a return to Saved. Suggestions reuse looks someone already likes, so the first release needs no generated outfit catalogue.
- Keep a planned outfit on its date if an item goes into the wash. Show “Currently in wash” beside that item on upcoming plans. This describes the closet today; it makes no prediction about laundry day. The wearer can keep the plan or replace that day's outfit explicitly. Past calendar entries keep their saved look without today's warning.
- Every status change offers **Undo**. Putting away a shirt restores only the looks whose other pieces are also available. No daily check-in is needed.

### Recovery and persistence

- Camera denied: keep Import photo available. Canceling either picker returns to the previous screen with the draft intact.
- Cutout unavailable or visibly poor: offer Use original photo and Retake. Show exactly which image will be saved. The prototype may use a rectangular original.
- Closing Dress: preserve the personal draft across tabs and app restarts. A saved outfit changes only on an explicit save. Sample mode can be discarded without writing personal records.
- Switching illustration preserves the wardrobe, draft and plans. Both bases share the same garment anchors.
- Editing a saved outfit updates dates linked to that outfit. Show the count of affected dates before saving changes; Save as new preserves older plans.
- Removing a planned day keeps the saved outfit. For the prototype, allow deleting an outfit only after its planned dates are cleared, and deleting an item only when it is unused by saved outfits. Tell the user which dates or outfits still use it. Clear deleted items from the unsaved draft.

## First milestone: try two looks and plan one day

| Order | Deliverable | Acceptance check |
| --- | --- | --- |
| 1 | Expo shell, bundled bases and sample wardrobe | On iPhone and Android, open Dress and swap two sample tops without granting photo permissions. Bottom and shoes stay in place. Leaving sample mode restores the personal closet. |
| 2 | Durable closet and capture review | Import a photo, choose a category, save, close and reopen. The image loads with the device offline. Cancel an import and confirm the closet count stays the same. |
| 3 | Personal draft and named outfits | Swap, remove, switch tabs and restart. Save two combinations with different tops. Opening either one restores its own layers. |
| 4 | Calendar assignment | Assign one outfit to tomorrow, replace it, restart and reopen the same date. Changing the device timezone keeps the outfit on that calendar date. |
| 5 | Saved-outfit readiness | Save Office and Dinner with the same shirt. Mark it In wash, and Dinner’s shoes Away. Return the shirt after an offline restart. Office is ready; Dinner still identifies the shoes. Tomorrow’s plan survives, and a saved swap leaves the original intact. |
| 6 | First-session observation | Run the task below with both device platforms represented. Record what blocked people before starting native cutout work. |

The first implementation ticket is step 1. Bundle two contrasting tops, trousers and shoes with permission to distribute the assets. Swap the sample tops by tapping. Switch the base to the silhouette and verify the same outfit still lines up. A camera and database can wait until step 2.

## First-session study

Recruit five people who already choose outfits ahead of time. Give each the same task: make two looks, pick one for tomorrow, close the app and find it again. Then invite them to add a garment of their own. Observe without coaching and record the first point of hesitation, whether they finish unaided, and whether they actually add a garment. Then tell them the top they chose is in the wash. Observe whether they find a wearable alternative and understand what happened to the saved outfit. Record task outcomes without collecting wardrobe photos.

Proposed decision rule: proceed to native cutout work if at least four of five complete the planning task unaided and at least three choose to add an item. If people stall before comparing looks, revise the tray or slot interaction. If they can plan but abandon capture because the rectangular photo obscures the outfit, test cutout quality on a small photo set before expanding the closet features. These are prototype targets; no sessions have been run.
