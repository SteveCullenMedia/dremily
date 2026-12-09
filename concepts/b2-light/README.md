# Concept B2: Light

Round 2 of Concept B ("Clarity"), with the client's 15 points of feedback applied. One `index.html` with two views, `#home` and `#fees`. Hand-written HTML, CSS and plain JavaScript; nothing is loaded from outside this folder. `concepts/ROUND-2.md` is the brief; `concepts/b-clarity/` is the round 1 design this started from.

## The idea

B's scale, weight and full-width bands, turned over: the first screen is cream with a giant deep-green headline, and the lead message is the three licenses.

1. **Cream first screen.** The header and hero are cream. The headline is three lines of the brand serif at B's display size, stepped as in B: "One psychologist." from the left edge, "Three licenses." and the italic sage "The whole picture." to the right of the portrait slot.
2. **The green is still there.** The portrait slot is a deep-green name plate (the door sign reversed), the proof strip under the hero is deep green, and four full-width deep-green bands follow lower down: Three licenses, the process, the pull quote and the closing band.
3. **Three licenses as the signature.** A section of its own, the first three items of the proof strip, the hero headline and sub-headline, and the Meet Dr. Emily text all carry it.
4. **Everything else from B is kept:** type scale and weights, large numerals, the cropped sprig, the sign's thick frame, the bottom consultation bar, the Fees layout, the terracotta "Sample" tags.

## The three new pieces

| Piece | What it is | Motion | Reduced motion, no scripts, still image |
| --- | --- | --- | --- |
| **Three licenses** (Home, deep-green band) | Three thin lines, each labelled (Psychologist, Clinical Counselor, School Psychologist), run in from the left, curve together and become one bold line that ends at "Your evaluation". Below it, the three licenses in three columns under three thin rules, then one thick rule and "You get all three in every evaluation." | The lines draw in together once, when the diagram is on screen (about two seconds); the labels fade in; "Your evaluation" sharpens from soft focus at the end. On phones the bold line turns down to the words | The finished drawing |
| **The report comes into focus** (process, deep-green band) | A page titled "Your report" beside the four steps. Its contents start out of focus and sharpen by one stop as each step is reached, ending crisp with three headings: "What I found", "Why", "What to do next", and the signature "Dr. Emily". A four-part progress rule under it fills as it goes. The title stays sharp throughout, so the device explains itself at any moment | Four focus stops driven by scroll. It only ever sharpens; it does not blur again on the way back up. On phones the page becomes a slim strip that stays at the top while the steps scroll under it | The finished, sharp page with all four parts of the rule filled |
| **The office as a hung picture** (Home, sage-tint band) | The office photo at a contained width in a cream mat with a thin deep-green frame and a soft shadow, hanging from a wire and pin, with a small engraved-style caption plate: "The office · 6055 Tain Drive, Dublin" | None | Same |

Other motion: the hero headline sharpens from soft focus on load (kept from B); the three "Where would you like to start?" cards lift and fill with green on hover and on keyboard focus; the estimator result fades up when it changes; the consultation bar slides away while a contact pair is on screen. The moving word band and the scattered-leaves animation are gone.

## How each point of feedback was handled

1. **Fee estimator.** Ported from Concept C (markup, script, the mapping in `content/concepts/fees.md` section 13) and placed directly under the Fees opening. Restyled in B's language: the sign frame around it, large numerals for the two questions, square choice boxes, the result on a deep-green panel with the range in B's display numerals and a range bar. The five fee cards are C's cards with the range bar and "most fall around" marker on one shared scale, with B's index numbers, numerals and thick top rule. A card is outlined and tagged "Matches your estimate" when the estimator points to it.
2. **Selection cards.** Heading "Where would you like *to start?*". Each card is a single link with a hover and focus state. Clicking opens Fees at the estimator with question 1 already answered.
3. **No scrolling banner.** Removed. The Three licenses drawing is the motion piece.
4. **New headline.** "One psychologist. Three licenses. *The whole picture.*"
5. **Always "Dr. Emily".** Throughout, including alt text, captions, sign-offs, menu items, review notes and the email template. "Emily Wojniak-Heselton, PhD" remains only in the logo artwork, the credentials line in Meet Dr. Emily and the footer's credentials and legal lines.
6. **Contact buttons.** One pair, always together, two lines each: "Request a free 15-minute consultation / With me, by phone or video" and "Email me / emily@dremilywh.com". It appears in the hero, after the process, in the welcome card in Meet Dr. Emily, in the closing band, in the bottom bar, and on Fees in the opening, the estimator result and the closing band. The phone bottom bar uses "Free 15-minute consultation".
7. **Triple credentials.** The Three licenses section sits between "Four things you can expect" and the process. The proof strip leads with the three licenses.
8. **Office photo.** The hung-picture treatment above. It now sits between Three licenses and the process, on its own band.
9. **Process graphic.** The report coming into focus, above.
10. **Four steps.** The scoring and writing step is folded into step 4, with the copy from the brief.
11. **New pull quote.** "I tailor my care to you, and I give you next steps and recommendations that are concrete and specific." Signed Dr. Emily.
12. **Future sections.** Watch (three video cards), In the media (a ruled list of four rows), Workshops and trainings (three cards and "Ask about a date") and Insights (Read and Listen) are built, hidden in the default view and shown when "Highlight items to confirm" is on. Their menu items ("Insights", "Media & Workshops", header and footer) are hidden by default too.
13. **Welcome card.** "A welcome from Dr. Emily", built like the door sign (thick green frame on cream), with the line "Tell me what you've noticed, and I'll tell you what I'd suggest.", the signature and the contact pair. It closes the Meet Dr. Emily section.
14. **Email caution removed** from the closing bands, the footer and the email template that the buttons open. "I reply within one business day." and the emergency notice stay.
15. **"A diagnosis only if it fits".** The brief's wording on Fees, and "You receive a diagnosis only if one fits." on Home.

## Decisions made without asking

- **Deep-green name plate in the hero.** B's portrait slot was a cream plate on a green band. On a cream band it is reversed (deep green, thick cream frame, cream logo), which keeps a solid block of the brand green on the first screen. It is still the slot for the portrait after the shoot, same size and crop as in B.
- **Office picture moved.** In B it followed "Four things you can expect". It now sits between Three licenses and the process, so two deep-green sections do not run together and the page reads who, where, how.
- **The report only sharpens.** It does not blur again when the visitor scrolls back up. That is calmer, and it matches the idea: once the picture is clear it stays clear.
- **The video slot beside the pull quote is gone.** The welcome video is now the first card of the future "Watch" section, so it is not shown twice in the review view.
- **Menu.** "Insights" and "Media & Workshops" are hidden until the toggle is on, because their sections are. The header button reads "Free 15-minute consultation".
- **Preview bar is dark green**, so it stays separate from the cream header.
- **Credentials line** reads "Licensed Psychologist · LPCC · LSP" in Meet Dr. Emily and in full in the footer, with the school psychology licence marked as an item to confirm.
- **Fee cards.** B's five full-width fee bands became a two-column grid of cards (the fifth card is full width) so the range bars can be compared at a glance.

## Default view and review view

**Default (toggle off):** reads as the public site at launch. Only the preview bar and the fee samples mark it as a concept.

**Review (toggle on)** adds: every unconfirmed fact highlighted; the photo-slot notes; the biography note; "Exact license titles and numbers to be confirmed against the license certificates."; the four future sections and their menu items; the Psychology Today footer link; the notes on the Fees page.

With JavaScript off the page shows the default view, both pages one after the other, the licence lines drawn and the report in focus. The estimator needs JavaScript and says so.

## Placeholders

- All fee figures (each carries a "Sample" tag; the line "Sample figures for design review — final fees to be confirmed." stays visible at the Fees opening, the fee cards, the estimator result, session fees and the closing band).
- The two interim office photos (`img/office-interior.jpg`, `img/office-corner.jpg`).
- The hero name plate and the Meet Dr. Emily office photo stand in for portraits until the shoot.
- Everything in the four future sections.

## Added beyond the brand system

Carried over from B: display weight 600 with italic 500 for the accented phrase, numerals as graphics, the diamond bullet. New here: the three-lines-into-one drawing, the report page, the picture wire, pin and caption plate, and the reversed (deep-green) name plate. Colours, typefaces and logo are unchanged.

## Checked

Chromium at 1440 px and 390 px (also 360, 768, 820, 1024, 1280, 1366 and 1600): both views, toggle off and on, no horizontal scroll, no console errors, each view opens at the top. The estimator was run through all 256 combinations of its two questions by keyboard. Reduced motion and scripts-off show the finished states. Screenshots are in `screenshots/`; the full-page ones were taken after scrolling through, so the licence lines are drawn and the report is in focus.
