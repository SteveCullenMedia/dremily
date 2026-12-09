# Concept B1: Deep

Round 2 of **B. Clarity**, built from `concepts/b-clarity/` with the client's 15 points applied (`concepts/ROUND-2.md`). B1 is the version closest to the B the client chose: the first screen is still one full block of the brand green. One `index.html` with two views, `#home` and `#fees`. Hand-written HTML, CSS and plain JavaScript; nothing is loaded from outside this folder.

## What is kept from B

The type scale and weights, the full-width colour bands, the large lining numerals, the cropped sprig, the sign frame, the bottom bar, the Fees layout (apart from the estimator and the fee cards), and the terracotta "Sample" tags. The brand colours, typefaces and logo are unchanged.

## The three new pieces

| Piece | What it is | Reduced motion / no script |
| --- | --- | --- |
| **The changing word** (replaces the scrolling word band) | A sage band with two oversized lines, set like the hero: "Evaluations for" in cream, and beneath it one italic word that cross-fades from soft focus through ADHD, autism, dyslexia, learning differences, and rests on "what's really going on", where a hand-drawn rule draws in under it. Five ticks show progress. It runs once, when the band is in view, takes about seven seconds, and has a pause button that becomes a replay button at the end. | The line and the full list of five, still. No button. The full sentence is always in the markup for screen readers; the animated copy is `aria-hidden`. |
| **The tangle that pulls straight** (replaces the scattered leaves) | At the top of the process a scribbled tangle, labelled "Questions", draws itself. One line leaves it and follows the visitor down the page beside the four numerals. The stretch just behind the moving end is still loose and wavy and is pulled straight as the end moves on. It threads a bead at each numeral (the numeral turns cream as it is reached) and finishes in a hook that becomes the stem of the leaf sprig, labelled "A clear plan", next to the two contact buttons. The line only ever advances. | The finished drawing: tangle, straight line, four beads, sprig. Without scripts a plain rule stands in for the line. |
| **Three licenses** | A deep-green band (the darkest on the page). Three cream plaques built like the door sign, each with a large numeral, the license title, the role in italic display type ("The *diagnostician.*", "The *therapist.*", "The *school lens.*") and one sentence. A cream rule drops from each plaque, joins into one, and leads to the closing line "You get *all three* in every evaluation." The plaques rise in turn and the rule draws once on scroll. The proof strip under the hero repeats the three licenses, numbered, on a deep-green half. | Everything in place, no movement. |

The hero's soft-focus-to-sharp headline is kept.

## The 15 points

1. **Fee estimator.** Ported from C (markup, script, mapping from `fees.md` section 13), directly under the Fees opening. Drawn in B's language: the sign frame as the box, square controls that fill deep green when chosen, the range in large lining numerals on a deep-green result panel, a range bar with a diamond marker. All 256 combinations (4 states of question 1 × 64 of question 2) were run by keyboard and match the mapping table.
2. **Selection cards.** Heading "Who is the evaluation *for?*". Each card is one link: the whole card fills deep green on hover and on keyboard focus. A click opens Fees at the estimator with question 1 answered and focus on that answer.
3. **No scrolling banner.** Replaced by the changing word.
4. **New headline.** "Clear answers. *A plan you can use.*", sized from the viewport so the italic line always fits.
5. **Always "Dr. Emily".** Everywhere, including alt text, captions, review notes, the email greeting and the menu. "Emily Wojniak-Heselton" appears only in the logo artwork, the two credentials lines and the footer's legal block.
6. **Contact buttons.** Two-line buttons, always as a pair: hero, end of the process, the welcome card in Meet Dr. Emily, closing band, bottom bar, and on Fees the opening, the estimator result and the closing band. The phone bar uses "Free 15-minute consultation" and "Email me".
7. **Triple credentials.** The Three licenses section, the proof strip, and the credentials lines.
8. **Office photo.** Held in the text column of "Four things you can expect", with the sign's thick frame offset behind it, a soft shadow and a small-capitals caption. The upright photo in Meet Dr. Emily has the same treatment.
9. **Process graphic.** The tangle that pulls straight.
10. **Four steps.** Copy as in the brief.
11. **Pull quote.** "I tailor my care to you, and I give you next steps and recommendations that are *concrete and specific.*" Signed "Dr. Emily".
12. **Future sections.** Watch (three video cards), In the media (a ruled list of four rows), Workshops and trainings (three cards and "Ask about a date"), and Insights (Read and Listen cards). All four, and their menu items, show only with the toggle on, each with a "Hidden at launch" note.
13. **Welcome card.** "A welcome from Dr. Emily", built as the door sign, full width at the foot of Meet Dr. Emily, with the line, the signature and the two buttons.
14. **Email caution removed** from the page, the footer and the prefilled email. "I reply within one business day" and the emergency notice stay.
15. **"A diagnosis only if it fits"** on Fees, and "You receive a diagnosis only if one fits." on Home.

## Decisions made without asking

- **The changing word is two lines, not one.** "Evaluations for what's really going on" on a single line would have to be set at about half the size of B's other display type. Two lines keep the scale the client liked and repeat the hero's upright-then-italic pattern.
- **The process intro sentence** sits beside the tangle instead of under the heading, so the tangle, the first numeral and the start of the line are in view together.
- **"How It Works" and "About Dr. Emily"** in the menu now jump to those sections on Home instead of showing "Not part of this preview".
- **The welcome video slot** beside the pull quote is gone; the welcome video is the first card of the future Watch section.
- **The hero logo plaque's alt text** is "Dr. Emily. Psychological Evaluations and Therapy." The formal name is visible in the artwork only.
- **Fee cards** are a two-column grid with the fifth card full width, replacing B's five full-width fee bands. Every range bar shares one scale ($1,800 to $4,800) so the cards can be compared at a glance.
- **Hero small print** under the buttons is shortened away, because the primary button now says "free", "15-minute" and "by phone or video" itself.

## Default view and review view

Toggle off: reads as a finished public site. Only the preview bar, the "Sample" tags and the "Sample figures for design review — final fees to be confirmed." lines mark it as a concept.

Toggle on adds: highlights on every unconfirmed fact; the photo-slot notes; "Ohio license number, to be confirmed" on each license plaque and the note under them; the biography box; the four future sections and their menu items; the Psychology Today footer link; the notes on the Fees page.

## Added beyond the brand system

As B (display weight 600, numerals as graphics, the diamond, sage-500 as one full band, marker yellow for the review layer, terracotta for "Sample" tags only), plus:

- **A hand-drawn line**, 3 px, cream: the tangle, the thread and the rule under "what's really going on".
- **A soft shadow** under the framed photos, the welcome card, the estimator and the matched fee card.
- The single plain leaf from B's old process animation is no longer used.

## Placeholders

All fee figures; the two interim office photos (`img/office-interior.jpg`, `img/office-corner.jpg`); the hero plaque (portrait slot) and the upright office photo (the "Dr. Emily in her office" slot); everything in the four future sections.

## Checked

Chromium, 360 to 1,600 px wide, both views, toggle off and on: no horizontal scroll, no console errors, one `h1` per view, each view opens at the top. Estimator: every combination by keyboard. Reduced motion: finished states, no movement. The three animations were also captured mid-way on desktop and phone.

## Screenshots

Default view, JPEG, each under 1.5 MB. `hero-desktop.jpg` (1,440 × 900 at 2×) and `hero-mobile.jpg` (390 × 844 at 2×) are the first screen. `home-desktop.jpg`, `fees-desktop.jpg`, `home-mobile.jpg` and `fees-mobile.jpg` are full pages at 1,440 and 390 px wide, captured with reduced motion so every device shows its finished state; the desktop pages are scaled down to stay under the size limit.
