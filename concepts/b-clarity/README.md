# Concept B: Clarity

The "modern, bold and attention-grabbing" direction. One `index.html` with two views, `#home` and `#fees`. Hand-written HTML, CSS and plain JavaScript; nothing is loaded from outside this folder.

## The idea

The palette stays exactly as quiet as the signs: cream, sage, deep green. The boldness comes from four things.

1. **Scale.** The brand serif (Playfair Display) is set very large with tight leading. The hero headline fills the width of the page on any screen: its size is calculated from the viewport so "in plain language." always fits, from 360 px to 1,600 px, with no clipped words. Every headline ends in an italic sage phrase, as the hero does.
2. **Colour blocks.** Full-width bands in deep green, sage tint and cream, one per section. The first screen is a single block of the brand green.
3. **Asymmetry.** The hero steps: line one starts at the left edge, the portrait sits under it, and the italic line and the text start to the right of the portrait. Section headings sit in a narrow left column that stays in view while the content scrolls past on the right. The three "Who I see" routes are staggered.
4. **Motion with a meaning.** See below.

Brand devices used as graphics: the leaf sprig enlarged and cropped off the edge of bands; the sign's thick frame as heavy top rules, as the frame behind the Meet Emily portrait and around the appointments block; the sign's dot separator in labels.

## Motion

| Where | What | Reduced motion |
| --- | --- | --- |
| Hero headline (both views) | Sharpens from soft focus to crisp on load, about one second, CSS only | Instant, no blur |
| Process section (signature) | "From questions to answers": 100 leaf marks drift scattered in a frame, then settle into five ordered groups, one group per step, as the visitor scrolls through the five steps. SVG driven by plain JavaScript, runs only while the section is on screen, `aria-hidden` | The finished ordered pattern, no movement |
| Word band (once) | The evaluation types move slowly across a sage band. Pauses on hover, on keyboard focus and with its own pause button | Static, pause button hidden |
| Consultation bar | Slides away while a main consultation button is already on screen | No slide |
| Hover | Arrows nudge, underlines draw in | Instant |

Nothing is hidden when JavaScript is off: both views show in full one after the other, the process frame shows the ordered pattern, and the menu is open.

## Decisions made without asking

- **Consultation bar position.** It sits at the bottom edge on every screen size, not only on phones. A second bar at the top would have stacked three consultation buttons in the first screen. The footer reserves the bar's height and the page sets `scroll-padding`, so the bar never covers the end of the page or a focused control. It steps aside while the hero or closing-band buttons are visible. On phones it uses the short label "Request a consultation" from the microcopy.
- **Header.** Not sticky, because the consultation bar already stays in view. Below 1,360 px the menu collapses behind a "Menu" button.
- **Launch before the shoot.** The site goes live before the photo shoot. With "Highlight items to confirm" off, the page reads as a finished public site: no notes to the client, no empty slots. See "Default view and review view" below.
- **Pull quote.** The copy has no separate quote, so the pull-quote band uses a sentence from the Meet Emily text: "I write every report so that the person it describes can read it." At launch it stands alone at full width; the video slot beside it appears only in the review view.
- **Hero portrait crop.** The hero slot is a tall upright (about 2:3 on desktop, 4:5 on phones) so that it runs from the italic line to the bottom of the green block.
- **Fee headings.** The index numbers 01 to 05 on the fee bands are decoration and are hidden from screen readers.
- **"Where the time goes" bars.** The small bars beside the hours table are drawn from the midpoint of each placeholder range. They are decorative and repeat the numbers in the table.
- **Good Faith Estimate links** go to `cms.gov/nosurprises`, as the spec lists, because the notice page is not part of the concept.
- **External links open in the same tab**, so the screen-reader note "opens in a new tab" is not used.
- **Medicare and Medicaid line** on the Fees page is left out, as the copy instructs, until Emily's status is confirmed.
- **"Featured in" row.** The research suggested one for this direction. There is no press copy, so it is not shown; a real build could add it above the Insights section.
- **Sticky process frame on phones.** On a phone the frame becomes a slim strip that stays at the top while the five steps scroll under it.

## Default view and review view

The toggle in the preview bar switches between the two.

**Default view (toggle off): what the public would see at launch.** Only two things mark it as a concept: the preview bar itself, and the fee samples (each figure carries a "Sample" tag and the sample-figures line stays visible, as the spec requires). Menu items for pages outside the concept show "Not part of this preview" when clicked.

**Review view (toggle on)** adds, with a marker highlight:

- every unconfirmed fact (`.tbc`);
- a note on each photo slot naming the photo that will replace it, and the "interim photo" note on the office photos;
- the video slot beside the pull quote, with its title, caption and placeholder caption;
- the dashed biography box in Meet Emily;
- the unconfirmed credential wording after "Licensed Psychologist (Ohio)", in Meet Emily and the footer;
- the Psychology Today footer link;
- the whole Insights and Media section with its three placeholder cards;
- "(list to be confirmed by Emily)" and the note about local program links on the Fees page.

The Medicare and Medicaid line is in neither view, as the copy instructs. With JavaScript off the page shows the default view only.

## Photo and video slots: at launch and after the shoot

Each slot is finished at launch and keeps its size and crop, so the real photo or video drops in without a layout change.

| Slot | At launch (default view) | After the shoot | Size and crop |
| --- | --- | --- | --- |
| Hero portrait (P2) | A cream name plate built like the door sign: the thick green frame, the Dr. Emily logo with "Emily Wojniak-Heselton, PhD" and the descriptor, and a cropped sprig | Emily, head and shoulders, three-quarter angle, plain background | Upright; about 2:3 on desktop (it stretches to the height of the text beside it), 4:5 on phones |
| Meet Emily (P3) | Interim photo of the office corner (sofa, console, olive branch), with the sign frame offset behind it | Emily seated in her office, mid-conversation | Upright 4:5 |
| Welcome video (V1) | Not shown. The pull quote fills the band on its own | The band splits in two: pull quote on the left, 16:9 video on the right with "Watch · 2 minutes", the title "A welcome from Emily" and its caption | Landscape 16:9, right-hand 5 of 12 columns on desktop, full width under the quote on phones |
| "How I practice" photo | Interim wide photo of the office | Professional wide shot of the office | Landscape 16:7 on desktop, 4:3 on phones |

Other placeholders: all fee figures, and the two interim office photos (`img/office-interior.jpg`, `img/office-corner.jpg`, from `reference/photos-interim/`).

## Added beyond the brand system

- **Display weight 600** for headlines (the signs measure 520 to 545) and italic 500 for the accented phrase. Tracking tightened to about −0.03em at the largest sizes.
- **Numerals as graphics:** Playfair lining figures at up to 200 px for the process steps, installments and fees.
- **Leaf mark:** a single plain leaf shape, used only in the process animation.
- **Diamond bullet:** a small square turned 45°, used for list bullets and the availability line.
- **Sage-500 as a full band,** once, behind the moving word band (cream text there is display size only).
- **Marker yellow `#E2BD45`** for the "items to confirm" highlight. It is a review tool and not a site colour.
- **Sign plaque:** the door sign rebuilt as a tall cream panel for the hero slot.
- **Terracotta, once:** the client approved the accent "a little, for warmth". It is used for one thing only, the small "Sample" tags on the Fees page, which sit on cream and sage tint (clay-600 on cream-100 5.61, cream-200 5.22, sage-100 4.58). It is not used on Home, where every candidate spot sits on deep green or added nothing.
- No rounded corners.

## Contrast

Every text and background pair was checked against `brand/contrast.json`, then measured on the rendered page at 1,440 and 390 px (no failures). Pairs in use: cream-100 on green-700, 800 and 900; sage-200 and sage-100 for labels and small print on the greens; sage-300 on the greens for display-size text only; ink, green-700, stone-700 and sage-700 on cream-100, cream-200 and sage-100; ink, green-900, green-800 and green-700 on sage-200 (no sage-700 or stone-600 there); cream-100 and green-900 on sage-500 at display size only.

## What a real build would add

- The other pages in the site map, and real destinations for the menu.
- Photography and the welcome video with captions and a transcript; the video loads only when the visitor chooses to play it.
- A "Featured in" or credentials row once there is material for it.
- Structured data, social share images, the 404 page and the long privacy note.
- A content source for Insights so Emily can add items without a developer.
- Testing with screen readers and on real phones; this concept was checked in Chromium only.

## Screenshots

All in the default view, JPEG, each under 1.5 MB.

- `hero-desktop.jpg` (1,440 × 900) and `hero-mobile.jpg` (390 × 844): the first screen only, at 2×.
- `home-desktop.jpg`, `fees-desktop.jpg`, `home-mobile.jpg`, `fees-mobile.jpg`: full pages at 1,440 and 390 px wide, scaled down where needed to stay under the size limit.

The full pages are captured with reduced motion switched on, so the process frame shows its ordered end state and the word band is still. The consultation bar is drawn where it rests at the end of the page.
