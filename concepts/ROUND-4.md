# Round 4: version 0.2

Eight points from the client on version 0.1. Copy `concepts/v0-1/` to `concepts/v0-2/` and work there; leave `concepts/v0-1/` as it is. Everything not mentioned stays exactly as it is, including the persistent header. The preview bar reads "Version 0.2 for review. Some facts are still to be confirmed."

The client expects to show this version to Dr. Emily, so every point below should be finished to the standard of the best parts of the page.

## 1. The portrait overlaps the headline

At desktop widths the top of the hero portrait cuts into the descender of the "g" in "Thoughtful". No part of the photograph or its frame may touch or cover any part of the headline, descenders included, at any width. Move or resize the portrait so there is clear space between the lowest descender of line one and the top of the photo. Check every 40px from 768 to 1,600 wide.

## 2. Compact contact buttons

The client circled the hero buttons from Concept C (`concepts/c-warm-editorial/`, the pair under the availability line) and wants the buttons at the top of the Home page to be like those: two compact two-line buttons of equal height sitting side by side, tight padding, no arrow, the second line small. Build that pair as the site's one contact-button component:

- Primary (solid): **Meet with Dr. Emily** / "A free 15-minute consultation"
- Secondary (outline): **Email me** / "emily@dremilywh.com"

Use it everywhere the two contact buttons appear together: hero, after the process, the welcome card, closing bands on both views, and the estimator result panel (point 8). The pair stays on one line wherever the container is at least about 340px wide; below that they stack at full width. The header button and the phone bottom bar keep their current labels. Keep the accessible name of the primary button clear ("Meet with Dr. Emily: request a free 15-minute consultation").

## 3. "Who is the evaluation for?" cards

- Level, not staggered: three cards with their tops and bottoms aligned.
- Make them look like cards: a clear surface, a border or top rule, a soft shadow, and the sprig or a small mark so each feels like an object you can pick up.
- Entrance: when the row scrolls into view the cards arrive one after another (a short rise and fade with a slight overshoot, about 120ms apart), once.
- Hover and keyboard focus: the card lifts, its shadow deepens, the top rule or mark responds, and "See what's involved" moves its arrow. The client's words: "pop up, fade in, pop out when scrolled over, something fun and eye catching". Lively but still calm enough for a psychology practice; no bouncing that repeats.
- Touch screens have no hover: the entrance carries the effect there, plus a brief pressed state.
- Dr. Emily's three texts stay word for word.

## 4. The changing word: no underline

The client: "The underlines just aren't working… Maybe make the text that changes have a nice fade or pop in with a glow that fades after it pops in? Again, something interesting and visually appealing."

Remove the pen strokes entirely. Each word now arrives with a pop and a glow: it comes up from slightly smaller and softer to full size and sharp, with a warm cream halo that blooms behind the letters and fades over roughly a second, leaving the word clean. The outgoing word fades down and away. Consider setting the changing word in cream or the lightest sage rather than dark green so the glow reads as light coming off it. Keep the diamond progress marks and the pause button. Judge it from frames captured through the transition: it should feel like a word lighting up, not like a flash or a neon sign. Reduced motion: words swap with no movement and no glow.

## 5. Footnote marks and notes

The client: the asterisks "are way too big. They ruin the look of the copy. They should just be some interesting visual cues that there is a footnote or disclaimer." And the disclaimer text should recede "so it doesn't look so much like copy on the page".

- Replace every large asterisk, especially the display-serif ones beside the big fee figures and headings, with one small, quiet mark: a raised asterisk set in Jost at roughly half the size of the surrounding text (and never larger than about 14px, even beside the largest numerals), in a muted tone of the band it sits on. It should be noticeable only if you look for it.
- The note lines: smaller (about 13px), in a muted tone that sits back into the band (on deep green a darker, softer sage; on cream a lighter grey-green), while still meeting 4.5:1 contrast. Measure each combination and list the ratios in your report.
- Same mark at the start of each note so the pairing is obvious. Links between mark and note stay.

## 6. The process line must connect

The client likes the tangle and the line that drops from it, but "the effect gets lost when the bottom of the original tangle doesn't line up with the top of the new rope dropping down. Same with the connection of the leaf sprig and the bottom of the rope… it needs to match up."

Make it one unbroken line: the loose end of the tangle flows straight into the vertical line with no gap, step or offset, and the bottom of the line runs into the stem of the sprig so the sprig reads as growing from it. Ideally this is a single SVG path, or pieces whose end points are computed from the same coordinates, so they cannot drift apart when the layout changes. Check the two joins with zoomed screenshots at 1,440, 1,280, 1,024, 768 and 390 wide, at rest and mid-scroll.

## 7. Three Ohio licenses: align the body text

The three short paragraphs must start on the same line whatever the length of each title (one title wraps to two lines, the others do not). Give the titles a shared height so the body text tops align at every width where the three sit side by side.

## 8. Estimator

- The option boxes under "What are you hoping to understand?" wrap their label onto two lines when selected ("Attention, focus and organization", "Social communication and autism"), because the selected state changes the text's width. A box must never change its line breaks or size when selected. Keep the weight the same in both states, or reserve the width; test every option in both states at 1,440, 1,280, 1,024 and 390.
- In the result panel, the two contact buttons become the compact pair from point 2, side by side on one line.

## Checks before you report

All earlier checks still pass (no console errors, no horizontal scroll, estimator combinations, "Dr. Emily" naming, word searches, each mark has its note, header behaviour at all widths), plus the specific checks named in points 1, 2, 4, 5, 6, 7 and 8. Refresh the six screenshots.

## Report

Commit to `claude/concept-b1-deep` and push. Send the lead "REPORT: v0.2" with the commit; one line per point on what you did; the contrast ratios from point 5; known weak spots; anything done differently and why. Put the same text in `concepts/v0-2/README.md`.
