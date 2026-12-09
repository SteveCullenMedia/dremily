# Concept B3: Split

Round 2 version of **B. Clarity** with the client's 15 points applied (`concepts/ROUND-2.md`). One `index.html` with two views, `#home` and `#fees`. Hand-written HTML, CSS and plain JavaScript; nothing is loaded from outside this folder.

## The idea

B's type scale, bands, numerals, cropped sprig and sign frame are unchanged. What is new is the first screen and three devices.

1. **Split hero.** The left half is one block of the brand green carrying the headline, "Understand the why. *Know what to do next.*", at B's weight and size. The right half is cream: the office photo in the sign frame (thick green frame, cream mat, shadow) and, over its lower corner, the "A welcome from Dr. Emily" card with the two contact buttons. The card crosses the seam between the halves, so the invitation is what joins them. There is one pair of buttons on the first screen, and it sits in the card.
2. **Figures band.** Four figures at display size on the darkest green: 3 licenses, 1 psychologist, 21 to 25 hours, 2 to 3 weeks. They count up once when scrolled into view while a thick rule draws in above each.
3. **Three licenses.** Three cream certificates side by side, each with a large numeral, the license, the role in italic ("The diagnostician.") and what it gives the client. They stand on one deep-green slab that reads "You get all three *in every evaluation.*"
4. **The process as a path.** Four milestones on one line: Day 1, Week 1 to 2, Week 3 to 4, Week 6 to 8. The sprig grows out of each dot and has one more leaf each time; the last is the full brand sprig. Horizontal above four columns on desktop, vertical beside the steps on a phone.

## Motion

| Where | What | Reduced motion, or no script |
| --- | --- | --- |
| Hero headline (both views) | Sharpens from soft focus, as in B. The photo and card settle upward once | Instant |
| Figures band | Counts up once (about 1.5 s) when 45% in view. It starts from 1, never 0. Numerals are `aria-hidden`; each label carries the full text for screen readers | Final figures |
| Process path | The line fills with scroll and only ever fills; each dot turns solid and its sprig grows in | The finished path: full line, solid dots, all four sprigs |
| Licenses | The three cards rise in once | Visible |
| Estimator | The result fades up when it changes; the range bar slides | Instant |
| "Who needs answers?" cards | Lift and turn green on hover and keyboard focus | Colour change only |
| Consultation bar | Slides away while a pair of contact buttons is on screen | No slide |

Nothing loops. Without JavaScript both views show in full, one after the other, with every device in its finished state.

## How the 15 points were handled

1. **Fee estimator** ported from C (markup, script, mapping from `fees.md` section 13), directly under the Fees opening, in the sign frame with B's numerals. All 256 combinations of the two questions were checked by script against the mapping table. Native radio and checkbox inputs, so it works by keyboard.
2. **Selection cards**: "Who needs *answers?*". Each card is one link. It opens Fees, scrolls to the estimator, pre-selects question 1 and puts keyboard focus on it.
3. **No scrolling banner**: replaced by the figures band.
4. **New headline** in the oversized treatment with the italic sage ending.
5. **Always "Dr. Emily"**: the only two places "Emily" appears without "Dr." in anything a visitor reads or hears are the credentials line in Meet Dr. Emily and the one in the footer. Checked by script across text, alt text and labels.
6. **Contact buttons**: C's two-line pair, in the hero card, after the process, in Meet Dr. Emily, the closing band, the Fees opening, the estimator result and the bottom bar. The phone bar uses "Free 15-minute consultation".
7. **Three licenses** section between "Four things you can expect" and the process, and the three licenses lead the proof strip.
8. **Office photo**: never full width. Framed in the hero; a framed inset with an overlapping caption card under "Four things"; the offset sign frame with a caption card in Meet Dr. Emily.
9. **Process graphic**: the path with four milestones.
10. **Four steps**, with the scoring and writing idea moved into step 4.
11. **New pull quote**, signed "Dr. Emily".
12. **Future sections**: Watch, In the media, Workshops and trainings, and Read and listen, all behind the toggle with placeholder content and three extra menu items.
13. **Welcome card** in the hero.
14. **Email caution removed** from the page, the footer and the prefilled email. "I reply within one business day" and the emergency notice stay.
15. **"A diagnosis only if it fits"** on Fees, and the reworded sentence in "Private pay, by design".

## Decisions made without asking

- **Hero eyebrow.** The brief gives "A welcome from Dr. Emily" as the eyebrow and also as the title of the card, which in this version sit on the same screen. The eyebrow is the brand descriptor instead, "Psychological Evaluations • Therapy", and the welcome line appears once, on the card.
- **Headline in four lines.** In half a screen the two phrases break in two each, as B's did on a phone.
- **Fee cards.** C's cards replace B's full-width fee bands: two columns, a range bar on a shared $1,800 to $4,800 scale, and a diamond marker for "most fall around". The card that matches the estimate is framed and flagged.
- **Prefilled email.** The greeting is "Hi Dr. Emily," and the closing line about leaving out clinical details is gone, since point 14 removes that caution everywhere.
- **Welcome video slot.** It moved from beside the pull quote to the first card of the Watch section, so there is one place for it.
- **Header button** uses the short label "Free 15-minute consultation" so the menu fits beside it.
- **Credentials lines** now list the three licenses, the third marked to confirm.

## Default view and review view

Toggle off is what the public would see at launch. Toggle on adds the highlight on every unconfirmed fact, the photo-slot notes, the biography box, the note about license titles, the four future sections and their menu items.

## Photo slots

| Slot | At launch | After the shoot | Crop |
| --- | --- | --- | --- |
| Hero, in the sign frame | Office detail: olive branch, lamp, wall hanging | Dr. Emily, waist up, in the office, window light | Upright 4:5 on desktop, 5:4 on phones. Keep the lower left quiet: the card covers it |
| "Four things" inset | The room, wide | Professional wide shot of the office | Landscape 3:2 |
| Meet Dr. Emily | Sofa beneath the windows | Dr. Emily seated, mid-conversation | Upright 4:5 |

The three office photos are interim, from `reference/photos-interim/`. All fee figures are samples.

## Added beyond the brand system (beyond what B added)

A soft green-black shadow under framed photos and cards; a diamond marker on the range bars; the brand sprig shown in four stages of growth, made by masking the one sprig drawing. No new colours or typefaces.

## Checked

Chromium at 360 to 1,600 px, both views, toggle off and on: no horizontal scroll, no console errors, each view opens at the top. Text contrast measured on the rendered page (the only pairs under AA are the decorative numerals, which are hidden from screen readers). Not tested with a screen reader or on real phones.

## Screenshots

Default view, JPEG, each under 1.5 MB. `hero-desktop.jpg` (1,440 × 900) and `hero-mobile.jpg` (390 × 844) at 2×. The four full pages are captured with reduced motion on, so the figures and the path show their finished states; the two desktop pages are scaled down to stay under the size limit.
