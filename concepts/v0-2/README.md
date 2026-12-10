# Version 0.1 (Home and Fees), built from B1 Deep

REPORT: v0.1

**Branch:** `claude/concept-b1-deep`. Work is in `concepts/v0-1/`; `concepts/b1-deep/` is untouched. One `index.html` with `#home` and `#fees`, nothing loaded from outside the folder. The commit is the one that adds this file.

## How each part of the brief was handled

**Home**

- **Hero.** New headline, small-capitals line, sub-headline, title and button second lines as given. The seated portrait replaces the name plate: a cream sign frame offset behind it and a soft shadow on the green. Her face is clear of the type at 1440, 1024, 768 and 390; on a phone the portrait sits below the text block.
- **Proof strip.** "More than 20 years in mental health" leads on a deep-green block (it links to the experience time line), then the four other facts. No minimum age; the licenses no longer fill the strip.
- **Who is the evaluation for?** Dr. Emily's three card texts, word for word, at 17 px. Still whole-card links into the estimator.
- **Changing word.** ADHD, autism, dyslexia, learning differences, mental health, resting on "the whole picture". New underline (see below).
- **Four things.** Her intro and the four rewritten items; "You can reach me"; footnote under the list.
- **Office photo.** `office-room.jpg` in the framed treatment. The moss wall, cropped to the hexagons, sits beside the pull quote in a cream frame.
- **Process.** "four to six weeks*", step 1 "by phone, video or in person", step 4 retitled and rewritten, end label "A clear path forward", footnote. The tangle device is unchanged.
- **About Dr. Emily.** Now three parts under one heading: portrait and opening with the large line "More than 20 years in mental health."; a deep-green band with the time line "2003 to today"; then the three licenses as one compact row with "Each one shapes how I evaluate.", and education as plain text. The stand-alone Three licenses section is gone.
- **Quote, welcome card.** Unchanged apart from the button lines; the welcome card has a small crop of the seated portrait and now sits in its own band after the quote.
- **Closing band.** "It's free and there's no obligation…"

**"Every hour of it myself"** is removed everywhere listed, plus "One-to-one work with me" (step 3), "One-to-one testing with me" (Fees inclusions) and "You'll talk with me". Searches of both rendered views for "myself", "with me", "every hour", "one person" and "only I" return nothing (the card title "Myself" aside).

**Fees**

- Her ranges, no "Sample" tags or lines anywhere. IEE reads "Individualized *quote*" with the one line given, no bar.
- "Most fall around" and every hours-of-her-time figure removed. Range bars share one scale, $1,500 to $3,150, and grow in on scroll.
- Estimator: every result is one of the five published answers, or $1,500 to $3,150 for "not sure" alone. All 256 combinations were run by keyboard; no figure falls outside the range.
- "What is not included", the stage table (with relative-time bars and her wording), the three equal installments and the sliding-scale line are as written in the brief. Therapy and caregiver fees stay at $250 as items to confirm.
- "Direct access to me" became "You can reach me".

**Asterisks.** Every typical time frame and fee carries an asterisk that links to a one-line note in the same section (32 asterisks, 10 notes; a script confirms each note is in its asterisk's section). Asterisks are joined to their figure so they never wrap alone, and are out of the tab order so they don't add 32 tab stops.

**Motion added.** Time line draws once; fee range bars and stage bars grow in; sections fade and rise a short distance once; the hero portrait fades in and its frame slides out to its offset. Reduced motion shows finished states.

## The underline

Two filled, tapered shapes, not a stroked line: a broad pen stroke that starts blunt, thins as it rises slightly and ends in a flick, then a second, shorter, quicker stroke beneath it. They wipe in left to right in about half a second after each word arrives, and stretch to the width of the current word. I chose the double stroke because a single line can still read as a rule, whereas two overlapping strokes of different length are something only a hand does. The progress ticks became small diamonds so they can't be read as more underlines.

## Stage icons

Kept. Seven small line icons in one 1.5 px stroke, sage, beside each stage name. They are quiet enough to sit with the rest of the page; if the client finds them generic they can go without changing the layout.

## Known weak spots

- **Time line spacing is even, not to scale.** The last four markers fall within five years and would collide if spaced by date. The line still reads as "2003, long line, today".
- **On phones the portrait comes after the hero text and buttons**, as the brief allows, so the first screen is type only.
- **At 768 px the hero portrait is a tall, narrow crop.** Her face is clear, but it is the least flattering width.
- **The office photos are still phone shots**; the room photo is the weakest image on the page.
- **Estimator wording** can read "attention and organization, and autism" (inherited list logic).
- Checked in Chromium only; no screen-reader or real-phone testing.

## Done differently from the brief

- **Profile portrait retouched.** Cropping the shop lettering out cut into her hair or left no room in front of her face, so I blurred the lettering into the background instead and kept a wider crop. The original in `reference/photos/` is untouched.
- **Estimator, two or more concerns:** answers the Comprehensive range ($2,250 to $3,150), a published answer, not a low-to-high span across types. The Comprehensive card is described as being for overlapping questions, and a span such as $1,500 to $2,400 would understate it.
- **Estimator result no longer quotes testing hours**; it gives the range and the two-week report time, both asterisked.
- **Fees FAQ** "Can I pay over time?" and "Why does one psychologist's fee differ" were adjusted to match the new installments, sliding scale and removal of the hours figure.
- **Session-fee rows renamed** ("How often", "How many") because "Most fall around" and "Hours involved" were removed.
- **Preview bar** now reads "Version 0.1 for review. Some facts are still to be confirmed."

## Checked

360 to 1,600 px, both views, toggle off and on: no horizontal scroll, no console errors, one `h1` per view, each view opens at the top. No "Sample", no minimum age, no Ohio State marks (plain text only), "Emily" never without "Dr." outside the two credentials lines, the logo and the footer legal block. The underline, time line, hero and fee bars were captured mid-animation as well as at rest.

## Screenshots

`screenshots/`, default view, JPEG, each under 1.5 MB: `hero-desktop.jpg`, `hero-mobile.jpg` (first screen at 2×), and full pages `home-desktop.jpg`, `fees-desktop.jpg`, `home-mobile.jpg`, `fees-mobile.jpg` at 1,440 and 390 px wide, captured with reduced motion and scaled to fit the size limit.

## Addendum: persistent header

REPORT: v0.1 header

Built as the lead described, in `concepts/v0-1/` only.

- **768 px and up:** the header stays at the top edge for the whole page. After about 200 px it becomes compact: 62 px high, the logo at 48 px, the same menu items and consultation button, a darker solid green and a hairline plus soft shadow. The change takes 0.3 s. It sits below the preview bar at the top of the page and takes the top edge once the preview bar has scrolled away.
- **Under 768 px:** the header slides away on the way down and returns as soon as the visitor scrolls up (10 px threshold). It is always shown near the top of the page, while the menu is open, and while keyboard focus is inside it. The bottom bar is unchanged.
- **No jump:** the header is a fixed-height sticky shell that keeps its full height in the page flow; only the visible bar inside it shrinks. Measured: the position of the next section is identical before and after the switch at all four widths.
- **Links land below it:** `scroll-padding-top` is the compact height plus a margin, so in-page links, the selection cards and "See this fee card" stop about 20 px under the header.
- **Focus not obscured:** tabbing through both views at 1440, 1024, 768 and 390 never leaves a focused control under the header or the bottom bar.
- **Open menu:** the page behind does not scroll; the menu scrolls inside itself if it is taller than the screen and stops above the bottom bar.
- **Reduced motion:** the states switch with no slide.
- **Also adjusted:** the section headings that stay in view while their content scrolls now stop below the compact header instead of under it.

Done differently: the menu still collapses behind the "Menu" button below 1,360 px, as before, so between 768 and 1,359 px the compact header shows the logo and the Menu button, not the full row of items and the consultation button (they do not fit at those widths). The six screenshots are unchanged because the header looks the same at the top of the page.

## Addendum: header widths

REPORT: v0.1 header widths

- **Breakpoint: 1,100 px** (68.75rem). From 1,100 px up the full row of menu items and the consultation button stay in the header, in both the full and compact states. Between 1,100 and 1,359 px the row is set slightly tighter (smaller logo, closer spacing, type at about 11 to 12 px). The button reads "Free consultation" from 1,100 to 1,279 px and "Free 15-minute consultation" from 1,280 px.
- **768 to 1,099 px:** the menu is behind "Menu", and a "Free consultation" button sits beside it in the header in both states.
- **Under 768 px:** unchanged (logo and "Menu"; the consultation button is in the bottom bar).
- **Review switch on:** the four extra menu items need the room, so the menu collapses below 1,360 px as before, with the "Free consultation" button beside "Menu".
- **Measured** at 1,100, 1,152, 1,280, 1,366 and 1,440 (plus 1,099, 1,024, 768 and 390), both header states, review switch off and on: nothing wraps, no items overlap, nothing leaves the bar, the gap between the logo and the first item is never under 24 px (52 px at 1,100), and there is no horizontal scroll.
