# Design concepts: shared build spec

Three clickable concepts for the Dr. Emily site, each built in its own session and folder:

| Folder | Direction | Asked for as |
| --- | --- | --- |
| `concepts/a-quiet-luxury/` | A. Quiet Luxury | Chic, understated, professional |
| `concepts/b-clarity/` | B. Clarity | Modern and bold |
| `concepts/c-warm-editorial/` | C. Warm Editorial | The producer's third alternative |

The client picks one direction (or a mix) from these. They are design studies, not the production build: hand-written static HTML, CSS and JavaScript, no framework and no build step.

## What every concept contains

One `index.html` with two views switched by the URL hash:

- `#home`: the Home page (default when there is no hash).
- `#fees`: the Fees page.

Use plain hash names only (`#home`, `#fees`, and section anchors such as `#services`). The preview host passes nothing else through: no `#/path`, no query strings, no second HTML file to navigate to. Menu items for pages that do not exist in the concept stay visible and do nothing except show a small "Not part of this preview" note.

Folder layout:

```
concepts/<folder>/
  index.html
  css/site.css
  js/site.js
  fonts/        woff2 files copied from brand/fonts
  img/          images used by this concept (JPEG, PNG, WebP or SVG only)
  screenshots/  home-desktop.png, home-mobile.png, fees-desktop.png, fees-mobile.png
  README.md     design rationale, what is placeholder, what a real build would add
```

Everything the page loads must be inside its own folder and referenced by relative path. No remote images, scripts, fonts, maps, video embeds or analytics. This is both the preview host's rule and the privacy rule for the real site.

`index.html` needs a `<title>` and, directly after it, `<meta name="claude:search" content="...">`: two to four plain sentences describing the page as a website design concept for a psychology practice.

## Brand (fixed)

`brand/` holds the brand system built from the client's signs: `tokens.css`, `tokens.json`, the logo SVGs, the leaf-sprig mark, fonts and usage notes. Read `brand/README.md` first.

- The logo, typefaces and colours in `brand/` are not to be changed. You may add to them (a tint, an accent, a secondary motif) where it makes the direction stronger, and say what you added in your README.
- Copy the token values into your `css/site.css` as custom properties; do not link to `../../brand/`.
- Copy the four woff2 files from `brand/fonts/` into your `fonts/` folder. Use the supplied Jost file; other builds of Jost drop the single-storey "a" that the signs use.
- Copy the logo SVGs you use into your `img/` folder. They carry their own clear space, so allow for that padding when aligning the logo in a header.
- The brand is square-cornered. Keep corners square or nearly so.
- Small sage text uses `sage-700`, never `sage-500`; the contrast table is in `brand/contrast.json`.
- The descriptor line reads "Psychological Evaluations • Therapy", as on the signs.
- The terracotta accent (`clay-600`, `clay-100`) is approved by the client in small amounts, for warmth. Any concept may use one or two touches per page (a thin rule, a small label, a link hover). Never on green, where it fails contrast, and never as a large area. The palette stays cream, sage and deep green.
- The browser-tab icon is the leaf sprig, cream on deep green (`brand/icons/favicon.svg`).
- The marketing name is "Dr. Emily". The legal name "Dr. Emily Wojniak-Heselton, LLC" appears only in the footer.
- The client's reference sites are analysed in `reference/inspiration/README.md`. The person is the brand: portrait-led, first-person, her name as the wordmark. The palette stays soft and muted in all three directions.

## Copy (fixed)

`content/concepts/home.md`, `fees.md` and `microcopy.md` hold the words. Use them as written.

- Use your direction's hero option from `home.md` section 1. Every other section is shared.
- You may cut for length where a section is too long for your layout, but do not rewrite claims or add new ones. No superlatives, no outcome promises, no client testimonials, no "we" or "our team".
- `[Square brackets]` mark facts not yet confirmed. Render the words without the brackets, wrapped in `<span class="tbc">`. A slim preview bar at the very top of the page reads "Design concept. Sample content: fees and some facts are placeholders." with a toggle labelled "Highlight items to confirm" that is off by default; when on, `.tbc` spans get a soft highlight.
- Fee figures are samples. The line "Sample figures for design review — final fees to be confirmed." stays visible at the fee cards and beside any estimator result, whatever the toggle says.
- The availability line in the copy names December 2026. Render it as "Now scheduling January 2027 evaluations for children, teens and adults." with the month in a `.tbc` span.
- Calls to action: A and B use "Request a 15-minute consultation" and "Email Emily". C uses "Meet with Dr. Emily" as the primary label with "A free 15-minute consultation" as its supporting line, and "Email Emily" as the secondary. "Client Portal" sits in the header of all three.
- Home section 8 (Insights and Media) is hidden in the default view, because no content exists for launch. It appears with its placeholder cards when the preview bar's toggle is on, so the client can judge how future articles, video and podcast would sit.
- The default view (toggle off) reads as a finished public site: no notes to the client, no "to come" or "to be confirmed" wording, no empty video player, no silhouette avatars. The toggle turns on the client-review layer: highlights, shot notes, the video slot and the Insights section.

## Links

- Consultation button: `https://emily-wojniak-heselton.clientsecure.me/request/service`
- Client Portal: `https://emily-wojniak-heselton.clientsecure.me/sign-in`
- Email Emily: `mailto:emily@dremilywh.com`, with the address also shown as text nearby.
- Phone: `tel:+16142857511`, shown as 614.285.7511.
- LinkedIn: `https://www.linkedin.com/in/dremilywh`
- Good Faith Estimate / No Surprises Act: `https://www.cms.gov/nosurprises`
- External links are plain `<a href>` with `rel="noopener"`; no `window.open`.

## Images

- Interim photos are in `reference/photos-interim/` (two office interiors, two building exteriors, phone quality). Copy what you use into your `img/` folder, resized and compressed (longest side 1,600 px or less, under about 300 KB each).
- No photo of Emily is cleared for the new site. Use a designed placeholder for every portrait: a shape in brand colours with the leaf sprig and a small caption such as "Portrait of Emily: photo to come". Size and crop it exactly as the final photo should be, so the shoot can be planned from it. Do not use stock photos of people, and do not generate a likeness.
- The site will go live before the professional shoot, so the placeholders are what the public sees at launch. Design every portrait and video slot so the page looks finished and intentional without a photo of Emily: brand shapes, the leaf sprig, the sign frame, a pull quote in her words, or an office photo can carry the slot. The words "photo to come" appear only when the preview bar's highlight toggle is on, never in the default view. Nothing may look like a missing image.
- Video and podcast slots are designed placeholders too, with the captions from `microcopy.md` section 8.
- Every image has alt text following `microcopy.md` section 7.

## Motion

Motion is welcome where it serves the direction: reveal on scroll, a drawn-in leaf sprig, a hero transition, hover states, a sticky header that settles. Keep it to CSS and a small amount of plain JavaScript. Everything must respect `prefers-reduced-motion: reduce` (no movement, content fully visible) and nothing may hide content when JavaScript fails.

## Quality bar

- Responsive from 360 px to 1,600 px wide. The phone layout is designed, not just stacked: check the header, the hero, the fee cards and tables.
- WCAG 2.2 AA: contrast, visible focus states, keyboard access to every control, skip link, one `<h1>` per view, sensible heading order, 44 px touch targets.
- Body text at least 17 px on desktop and 16 px on phone.
- No horizontal scroll at any width. Wide tables scroll inside their own container.
- No console errors. Fonts load with `font-display: swap`.

## Check and report

Take the four screenshots with the pre-installed Playwright (desktop 1440 px wide, phone 390 px wide, full page, device scale factor 2 for desktop and default for phone) and look at them before you finish. Fix what looks wrong: overlapping text, awkward wraps, empty gaps, weak contrast.

Commit to your own branch and push. Then send the lead session a message starting "REPORT: Concept A" (or B, or C) with: the branch and commit, a five-line description of the design, what you added beyond the brand system, known weak spots, and the list of photos the direction needs from the shoot (subject, orientation, crop, mood).
