# Concept A: Quiet Luxury

The understated option the client asked for ("chic, understated, professional"). It should feel like a private wealth adviser or a boutique hotel: discretion and expense signalled by restraint.

Open `index.html`. `#home` is the Home page and `#fees` is the Fees page. Everything it loads is in this folder.

## The design in brief

- **Two colours, one quiet third.** Deep green on cream throughout, with sage for hairlines, labels and the sprig. Each view has one deep green band at most (Home: "Private pay, by design"), plus the footer.
- **Editorial layout.** Wide margins, a twelve-part grid used as 5/7 and 7/5 splits, fine hairlines in place of boxes, small wide-tracked capital labels with a short rule that draws in.
- **Type.** Playfair Display at its lightest weight (400) for every heading, at large sizes with slightly tight tracking. Jost at 19 px for body copy (17 px on phones). Buttons are sentence case, as the microcopy file asks; only labels and the menu are capitals.
- **First screen.** Eyebrow, headline, the search phrase inside the `<h1>`, sub-headline, availability line between two hairlines, two buttons, and a 4:5 portrait area on the right. The proof strip sits directly beneath as a single ruled line.
- **Fee cards as a rate card.** Three ruled columns (what, fee, what it involves) under a solid rule, like a hotel tariff or a private bank's fee schedule. Figures in the serif with lining, tabular numerals and a small raised dollar sign. On phones each row stacks with the fee directly under the name. No estimator.
- **Signature: the letter from Emily.** Fees section 2 is set as a sheet of paper on the tinted band: letterhead with the wordmark logo, a letter-width measure (about 62 characters), the five gains as short paragraphs under small capital side-heads, her name set in the brand serif at the sign-off with the sprig drawing in beside it, and "How payment works" as the postscript.
- **Motion.** Sections fade up 14 px over 1.3 s as they enter; the hero portrait field drifts by at most 16 px as the page scrolls; the sprig wipes in; label rules and link underlines draw in; the header tightens and gains a hairline after 60 px. All of it is switched off under `prefers-reduced-motion`, and nothing is hidden without JavaScript (both views then show one after the other).

## Decisions made without asking

| Decision | Why |
| --- | --- |
| Buttons in sentence case, not tracked capitals | `microcopy.md` section 2 says sentence case; it also reads calmer. |
| On phones the header is logo and Menu only; the consultation button is in the menu panel and is the first button in the hero | The logo, a 44 px menu control and the button do not fit in 360 px without shrinking the wordmark. The short label "Request a consultation" is therefore not used. |
| Full menu appears from 1,312 px; below that the menu is a panel | The six items, Client Portal and the full-length button need that width at a legible size. |
| Menu items and links for pages not in the concept are buttons that show "Not part of this preview" | As the build spec requires. Fees, the logo, "See how an evaluation works", "See all services", "See fees and how payment works" and the Good Faith Estimate link in the hero go to real anchors. |
| Consultation and Client Portal links open in a new tab | `microcopy.md` gives the screen-reader note "opens the secure client portal in a new tab"; the note is included on each. |
| "Email Emily" is a plain `mailto:` in the HTML; the script adds the prefilled subject and body | Keeps the link working without JavaScript. |
| Straight quotes in the copy are set as typographic quotes | Presentation only; no wording changed. |
| Fee figures are wrapped as items to confirm, as well as carrying the sample-figures line | Item 22 in the content README lists every figure as unconfirmed. |
| The Medicare and Medicaid line is left out | `fees.md` says not to publish it until confirmed. |
| Fees sections 8 and 9 (Good Faith Estimate, other options) share one band, side by side | Both are short; together they read as "your rights and your alternatives". |
| A short "On this page" index under the Fees heading | The page is long; the index uses plain section anchors (`#fees-letter`, `#fees-evaluations` and so on). |
| The "Highlight items to confirm" tint is sage-200 with a sage-700 underline | Stays inside the approved palette; the terracotta accent is not used anywhere. |

## Added beyond the brand system

Nothing in `brand/` was changed. Additions, all built from brand colours:

- A "plate" treatment for the interim photographs: reduced saturation, a slight warm tone and a cream wash, with a hairline inner edge.
- The portrait placeholder: a sage-100 to sage-200 field with a soft cream light from the upper left, a thin cream inner frame (a light echo of the sign's frame) and the sprig as a watermark.
- The letter sheet: cream-100 paper with a hairline edge and one soft shadow. It is the only shadow in the concept.
- Roman numerals in italic Playfair as quiet ordinals (audience routes, the Fees index).
- A small raised dollar sign in Jost on the fee figures, because Playfair's own dollar sign is ornate at display size.
- Three words that are not in the copy files, all inside the letter: the salutation "Dear reader," and the sign-off "Emily". The interim photo captions and the placeholder notes are also mine.

## What is placeholder

- Every portrait and the video poster. The two portrait areas are cropped exactly as the final photographs should be (4:5 upright) and say what the shot is.
- The two office photographs (`img/office-wide.jpg`, `img/office-detail.jpg`) are the interim phone pictures, cropped, compressed and washed. Captions say so.
- All fee figures, and every item that highlights when "Highlight items to confirm" is on.
- The three Insights cards, labelled as coming later.
- The biography paragraph in "I'm Emily".

## What a real build would add

- The other pages in the site map, and real destinations for every "Not part of this preview" control.
- Real photographs, responsive image sizes and modern formats.
- The welcome video with captions and a transcript, loaded only on request.
- Page-level titles, descriptions, share images and structured data per page (the concept swaps the title between the two views only).
- An accessibility audit with assistive technology. The concept has a skip link, visible focus, one `<h1>` per view, 44 px targets and AA contrast, but it has only been checked by script and by eye.

## Known weak spots

- The first screen leans on a placeholder block. The direction will read as reserved until the portrait exists; it needs a calm, well-lit photograph more than the other two concepts do.
- The interim office photographs are soft at desktop width even under the wash.
- Home is long. The sections are all present, but a real build might fold "Services" and "Insights" into shorter bands.
- Between 1,024 and 1,311 px the header shows Client Portal, the button and Menu, not the full menu.
- The hero sprig and the section reveals depend on scrolling; a full-page screenshot taken without scrolling first will show lower sections before they have faded in.

## Checks run

Playwright, Chromium: no console errors; no horizontal scroll at 360, 390, 600, 768, 900, 1,024, 1,240, 1,312, 1,366, 1,440 and 1,600 px on both views; view switching, section anchors, the highlight toggle, the menu, the preview notes and reduced motion all exercised by script.
