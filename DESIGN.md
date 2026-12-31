# Design direction: Getup "Mixer"

**Mood:** playful, tactile, quick. **Audience:** people choosing tomorrow's outfit on their phone.
**Signature details:** rows of clothes you swipe until they match, and one bold colour per tab.

## Colour (light only)
| Key | Value | Use |
|---|---|---|
| ink | `#1B1A3A` | text, icons, primary buttons (white on ink 16:1) |
| muted | `#4B4A6B` | secondary text (at least 6:1 on every page colour) |
| line | `#7A7993` | field borders (at least 3:1 on white and paper) |
| white | `#FFFFFF` | photo cards, secondary buttons, tab bar |
| sky / sun / mint / lilac | `#D9E4FF` / `#FFD84D` / `#C9F0DC` / `#E6DAFF` | Today / Dress / Outfits / Week pages |
| paper | `#F3F4FB` | closet, details, adding clothes |
| tile | `#DDE0EE` | behind cut-out clothes, dark enough for white ones to show |
| danger | `#A3162E` | delete and errors |

Tokens live in `components/theme.ts`. Screens never use raw colours.

## Type
System font, heavy headings with tight tracking: display 32, title 22, headline 17, body 16, caption 13.
Text follows the phone's text size.

## Shape and spacing
4pt grid: 4, 8, 12, 16, 24, 32. Radius: 14 small tile, 22 card, full for buttons and chips. No shadows, no
outlined boxes around everything: hierarchy comes from size, colour and white cards.

## Rules
- One primary (ink) button per screen, within thumb reach.
- Every garment gets its own tile, so a coat never hides a shirt. A photo with its background
  fills its tile's spare space with a blurred copy of itself instead of showing a rectangle. A cut-out sits whole on a
  plain tile.
- A cut-out is always reviewed before saving, with the original one tap away.
- Changes that can be reversed show a message with Undo above the tab bar. Permanent deletion asks first.
- Unavailable clothes are named with the reason in words ("Navy shirt · in wash"), never by colour alone.
- Touch targets are at least 48. Swiping always has a tapping equivalent.

## Navigation
Tabs: Today, Dress, Outfits, Week. The closet opens from Dress. Adding clothes and picking an outfit for a day are
modals; garment and outfit details are pushed with the native header and back gesture.

## Options considered
- **Lookbook:** white, editorial, photo-led. Relies most on having good photos.
- **After dark:** dark cards with a lime accent. Sleek, but close to other apps.
- **Mannequin and Me views:** wait for background removal. Until then photos would sit on a body as rectangles.
