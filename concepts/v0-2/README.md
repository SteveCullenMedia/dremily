# Version 0.2 (Home and Fees)

REPORT: v0.2

**Branch:** `claude/concept-b1-deep`. Work is in `concepts/v0-2/`; `concepts/v0-1/` is untouched. The commit is the one that adds this file. Everything not listed below is as it was in version 0.1, including the persistent header.

## The eight points

1. **Portrait and headline.** The portrait now starts below line one's descenders. Measured every 40 px from 768 to 1,600: the gap between the lowest ink of "Thoughtful answers." and the top of the photo is at least 13 px, and neither the photo nor its frame touches either headline line. The column gap also has a floor now, so the italic line keeps clear of the frame at the narrow end.
2. **Contact buttons.** One component, built to Concept C's hero proportions: two compact two-line buttons of equal height, no arrow, small second line. "Meet with Dr. Emily / A free 15-minute consultation" and "Email me / emily@dremilywh.com". Used in the hero, after the process, the welcome card, both closing bands, the Fees opening and the estimator result. Side by side wherever their container is 340 px or wider, stacked below that. The primary's accessible name is "Meet with Dr. Emily: request a free 15-minute consultation". Header button and phone bottom bar are unchanged.
3. **Cards.** Level, with tops and bottoms aligned. Each is a cream card with a thick green top rule, a hairline, a soft shadow and a small sprig. They arrive one after another (rise and fade with a slight overshoot, 120 ms apart, once). On hover and keyboard focus the card lifts, the shadow deepens, the rule thickens, the sprig tilts and grows, and the arrow moves. On touch there is a brief pressed state. Dr. Emily's texts are unchanged.
4. **Changing word.** Pen strokes removed. "Evaluations for" is now deep green and the changing word is cream italic: each word comes up from slightly smaller and softer to full size and sharp, with a cream glow that blooms behind the letters and fades in about a second. The old word sinks away. Diamond marks and pause button kept. Reduced motion shows the still list with no glow.
5. **Footnote marks and notes.** Every mark is one small raised asterisk in Jost, 62% of the surrounding text and never more than 14 px, in the quiet tone of its band. Notes are 13 px in the same tone and start with the same mark. Links between mark and note are kept. Ratios below.
6. **Process line.** Now a single path in one coordinate space: the tangle's own points, the line, and a hook that ends on the foot of the sprig's stem, arriving in the stem's direction. A short flare widens the 3 px line to the stem's width and ends on the stem's two corner points, taken from the sprig artwork. Checked with 3× captures at 1,440, 1,280, 1,024, 768 and 390, at rest and mid-scroll.
7. **Three Ohio licenses.** The titles share a row height, so the three body texts start on the same line at every width where the cards sit side by side (checked at 1,440, 1,280, 1,024 and 900).
8. **Estimator.** A selected option keeps the same font weight, so no box changes its line breaks or size (all nine options, selected and unselected, at 1,440, 1,280, 1,024 and 390). The result panel uses the compact pair.

## Contrast ratios (point 5)

Measured on the rendered page. Notes are 13 px; marks use the same colour as the note in their band.

| Where | Note colour | Background | Ratio |
| --- | --- | --- | --- |
| Four things (cream-200) | #5F6F59 | #F6F4E8 | 4.87 |
| Fees "what paying privately gets you", fee cards section (cream-100) | #667560 | #FEFCF3 | 4.78 |
| Payment (sage-100) | #55664F | #DFE8DC | 4.92 |
| Private pay on Home (sage-200) | #42553C | #C8D6C4 | 5.34 |
| Process, session fees, estimator result, both closing bands (green-700) | #ADC0A7 | #384E31 | 4.72 |

Lowest mark contrast anywhere: 4.28 (the mark beside the fee figures inside the cream-200 fee cards). Marks are not body text, but they still clear 3:1 comfortably.

## What caused the joins to look wrong at about 1,280 px

Two things, both removed by the single path. The line's start was snapped to a whole pixel while the tangle's end was not, so they could sit up to 2 px apart sideways depending on width. And the tangle was separate artwork scaled by the layout, so its stroke was a slightly different thickness from the 3 px line at most widths.

## Known weak spots

- **Sprig join at very high zoom.** At 6× a corner of under a third of a pixel can still be seen where the flare meets the stem at some widths. It is not visible at normal size or at 3×.
- **Contact pair in narrow panels.** At 1,024 px the welcome card and the estimator result panel are about 315 px wide inside, so the pair stacks there, as the 340 px rule allows. On a 390 px phone the pair is on one line in the hero and closing bands and stacked in the narrower panels.
- **Changing word colours.** Making the changing word cream meant making "Evaluations for" deep green so the two lines still differ. That is a visible change from 0.1 that the client did not ask for by name.
- **Card hover no longer fills green.** The lift replaces the full green fill from 0.1, since the brief asks for cards that read as objects.
- Checked in Chromium only; no screen-reader or real-phone testing.

## Done differently

- **Mark size is 62% of the surrounding text, not exactly half**, because at half size the mark beside 16 to 18 px body text fell to 8 to 9 px and stopped reading as an asterisk. The 14 px cap beside large numerals is as specified.
- **Fees opening** also uses the new pair (the brief lists the places the pair appears and that one is implied by "everywhere the two contact buttons appear together").

## Checked

All earlier checks still pass: no console errors, no horizontal scroll from 360 to 1,600 px, 256 estimator combinations by keyboard, "Dr. Emily" naming, the word searches, every mark has a note in its own section, and the header at all widths in both states. Plus the specific checks named in points 1, 2, 4, 5, 6, 7 and 8. The six screenshots in `screenshots/` are refreshed.

## Coordinator review (after the build)

- Checked all eight points at 1,024, 1,280, 1,440 and 390 px, plus width sweeps: the headline "g" clears the portrait from 768 to 2,400 px (smallest gap 9 px); no estimator option changes size when selected from 700 to 2,200 px (version 0.1 did at 820 to 830, 1,090 to 1,100 and from 1,470 px up); both process-line joins meet at all four widths.
- One fix made in review, in `js/site.js`: a visitor who arrives in the process section from below or by a menu jump, with the tangle already above the screen, now gets the line, the sprig and "A clear path forward" at once. Before, they stayed hidden until the tangle had been scrolled into view.
- Left as built: the desktop bottom bar keeps "Request a free 15-minute consultation / By phone, video or in person". The compact "Meet with Dr. Emily" pair is used everywhere else.
