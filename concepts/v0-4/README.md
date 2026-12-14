# Version 0.4.0

Built on version 0.3.1 (the motion study), which Steve and Dr. Emily chose as the base on 13 December 2026. Everything in 0.3.1 stays unless Dr. Emily's list for 0.4.0 changes it. Version 0.3.1 in `concepts/v0-3-1/` is untouched.

Status: in progress. The list of what changed is at the end and is filled in as the work lands.

## How this folder is built

`index.html` is one document that holds every page as a "view": a `<div class="view" id="...">`. `js/site.js` shows the view named by the address's `#hash` and hides the others. A link to any id inside another view switches to that view and scrolls to it.

`index.html` is **generated**. Edit the files in `src/`, then run:

```bash
python3 build.py
```

| File | What it is |
| --- | --- |
| `src/head.html` | `<head>`, the preview bar, the header and navigation, `<main>` |
| `src/views/home.html` | Home (`#home`) |
| `src/views/fees.html` | Fees (`#fees`) |
| `src/views/about.html` | About (`#about-me`) |
| `src/views/media.html` | Media & Professional Contributions (`#media-contributions`) |
| `src/foot.html` | `</main>`, footer, bottom bar, scripts |
| `css/site.css`, `js/site.js` | the site: layout, components, routing, the fee estimator |
| `css/fx.css`, `js/fx.js`, `js/fx-boot.js` | the motion layer |
| `css/about.css`, `js/about.js` | About page only. Classes start with `ab-` |
| `css/media.css`, `js/media.js` | Media page only. Classes start with `md-` |
| `tools/shots.js` | screenshots and basic checks for one view |

A line `<!-- include: partials/x.html -->` in any source file is replaced by `src/partials/x.html`.

View ids are plain names (letters, digits, hyphens). Do not use `settings`, `sidebar`, `customize`, `upgrade`, `downloads` or anything starting `comment-`.

## Rules that have not changed

- Brand: Playfair Display and Jost, deep green `#384E31`, sage `#627B5A`, cream `#FEFCF3`, square corners, the sprig. Use the tokens in `css/site.css` (`--green-900…600`, `--sage-700…50`, `--cream-100…400`, `--font-display`, `--font-sans`, `--gut`, `--W`, `--frame`, `--lift`, `--ease`). No new colours, no rounded corners.
- Bands: a section is `<section class="band band--X sec">` with `band--green`, `--green-dark`, `--green-900`, `--cream`, `--cream-alt`, `--sage`, `--sage-tint` or `--sage-solid`. The band sets `--bg --fg --head --lab --rule`; components read those, so the same component works on a light or a dark band.
- Type classes: `.label` (small wide capitals), `.h-xl`, `.h-xxl`, `.h-huge` (headings; the accented words go in `<em>`), `.lede`, `.fine`, `.note`.
- Buttons and links: `.cta.cta--primary` and `.cta.cta--ghost` (two-line buttons), `.btn`, `.tlink.tlink--arrow`.
- Always "Dr. Emily", never "Emily" alone. First person. Plain, warm, specific.
- No remote files of any kind: fonts, images and scripts are all in this folder. Links out to other sites are fine.
- No photos or likenesses other than those the client supplied. No logos of other organizations (publications, conferences, universities, churches); set their names in type.
- Anything not yet confirmed by the client is wrapped in `<span class="tbc">…</span>`; whole blocks that only reviewers should see take the class `only-tbc`. Both are invisible until "Highlight items to confirm" is switched on in the preview bar.
- WCAG 2.2 AA: real headings in order, one `<h1>` per view, alt text, visible focus, 4.5:1 text contrast, nothing that only works with a pointer.
- Works from 360 px to 1920 px wide with no sideways scrolling.

## Motion kit

Motion is part of the design from 0.3.1 on: new pages should feel as alive as Home. All of it must sit under the class `fx` on `<html>`, which is present only while motion is on. The "Motion effects" switch in the preview bar removes it, and visitors whose device asks for reduced motion never get it. With `fx` absent the page must be complete and good-looking with nothing hidden.

**Free with the standard classes**

- `.h-xl`, `.h-xxl`, `.h-huge`: rise word by word when they come into view.
- `.rv`: fades and rises once (from `site.css`).
- `.framed-photo img`: slides a little inside its frame while scrolling.
- `.closing` band: converging lines, drifting sprigs, the phone number rolling into place.
- `.cta--primary`: leans toward the pointer.
- Moving between views is covered by a green sheet.

**Attributes you can put on any element**

| Attribute | Effect |
| --- | --- |
| `data-fx-field="path"` or `"hero"` | a canvas of fine lines behind the band's content (`path`: level lines drawing together; `hero`: a loose skein settling into parallel lines). For green bands. |
| `data-fx-leaves` | small sprigs drifting up behind the content |
| `data-fx-motes` | fine motes rising behind the content. For dark bands. |
| `data-fx-stagger` | the element's direct children arrive one after another |
| `data-fx-tilt` | the element leans toward the pointer with a soft sheen (cards) |
| `data-fx-words` | text rises word by word (for text that is not one of the heading classes) |
| `data-fx-lit` | words light up in order as the passage is scrolled through (a quote) |
| `data-fx-parallax` | on an `<img>`: slides a little while scrolling |
| `data-fx-reel` | digits roll into place (a year, a phone number). Never on a fee. |

Bands with a field, leaves or motes need their content inside a direct child `.wrap`.

**For anything custom**, use `window.fxKit` from the page's own script. It may be missing (reduced motion), so start with `var kit = window.fxKit; if (!kit) return;`.

```js
kit.isOn()                 // false while the switch is off
kit.onFrame(fn)            // fn(dtSeconds, nowMs) every frame while motion is on
kit.onScroll(fn)           // fn(scrollY), at most once a frame
kit.onLayout(fn)           // fn() after load, resize, fonts and a change of view: measure here
kit.onToggle(fn)           // fn(on) when the switch is used: undo anything you set by hand
kit.set(el, prop, value)   // inline style that is cleared automatically when motion is switched off
kit.progress(el)           // -1 entering at the bottom … 1 leaving at the top; null when far off screen
kit.clamp, kit.lerp, kit.smooth, kit.ease, kit.el(tag, cls, html), kit.sprig(cls), kit.pointer
```

Canvas elements and other decoration added by script take the class `fx-only` (hidden when motion is off) and `aria-hidden="true"`. A view that is not showing has no size: measure in `onLayout`, and skip drawing when the width is 0.

Limits: transforms and opacity only for anything that animates continuously; no effect may change what a number or a fact says while it plays; nothing flashes; pinned scenes must fit a 1280×680 screen and a 390×800 phone.

## Checking a view

```bash
node tools/shots.js about-me 1440 900 /tmp/shots
node tools/shots.js about-me 390 800 /tmp/shots
node tools/shots.js about-me 1440 900 /tmp/shots off
node tools/shots.js about-me 390 800 /tmp/shots reduced
```

Each run prints console errors, the page width (it must equal the screen width) and anything still invisible after scrolling to the end, and saves one screenshot per screen. Look at the screenshots.

## What changed from 0.3.1

Everything not listed here is as it was in 0.3.1. The source for each item is `content/v0-4/change-list.md`.

**Asked for by Dr. Emily**

1. Four things you can expect, Depth: "4 to 8 hours" is now "3 to 6 hours".
2. Four things you can expect, Speed: the heading is "No long waits". The text no longer promises a consultation within a week or a first appointment within two to three weeks. It says new clients are seen quickly, and keeps the report within two weeks of the last session.
3. "You can reach me": "With your permission, I'll talk with your child's or your school, physician or therapist."
4. Come on in: the eight photo captions are gone. One caption sits under the heading: "Come on up to the second floor".
5. A new **Get started** section on Home, after the four steps: two cards, "Book your intake appointment" (email or call) and "Schedule a free 15-minute consultation". The button in the header now says "Get started" and goes to this section.
6. "From first call to final report": "in four to six weeks" removed from the heading.
7. Step 3, Testing: "in person, or by telehealth in some situations".
8. About: the experience timeline, the three Ohio licenses and the education list are removed from Home. The welcome card uses a new line from her About text. A new About page (`src/views/about.html`) carries her text and ends with its own Get started section (`src/partials/get-started-about.html`).
9. What I offer: therapy, consultation and training are set in the same size type as the evaluations, in two even columns.
10. Navigation: "Evaluations" and "Therapy" are replaced by one "Services" link. "About" and "Media" link to the two new pages.
11. A new page, Media & Professional Contributions (`src/views/media.html`).

**Changed to keep the site consistent with the items above (not asked for line by line; to confirm)**

- Fees page: "usually 3 to 6 hours" of assessment; "Seen sooner" no longer gives a number of weeks; assessment is "usually in person in Dublin".
- Home, step 3 body and the appointment line: testing is "usually" at the office, to match item 7.
- Home, "At a glance" strip: "More than 20 years in mental health" now links to the About block, because the timeline it pointed to is gone.
- Welcome card: the line runs across the card with the two buttons under it, because the new line is longer.
- The placeholder sections for Media and Workshops on Home are no longer linked from the navigation. They were hidden already and are still in the file.

**Merged from the page sessions**

- About page: built on branch `claude/v0-4-about`; its notes are in `notes/about.md`.
- Media & Professional Contributions page: built on branch `claude/v0-4-media`; its notes, with the list of things for Dr. Emily to confirm and the photos wanted, are in `notes/media.md`. One change after merging: the description of the interview no longer names the university.

**Checked** (Chromium only; Safari, Firefox and real phones are not yet tested)

- All four views at 1440 x 900 and 390 x 800: no console errors, page width equal to screen width.
- Home's edited sections also at 1280 x 680, 1024 x 768 and 768 x 1024.
- Motion on, switched off, and reduced motion: navigation between the four views, the current-page mark in the header, and the Get started button (Home's section from Home, Fees and Media; About's own section from About).
- No in-page link points at a missing id.

**New motion**

- Get started: a line drops from the heading and forks to the two cards as they arrive; the "or" square turns in.
- The arrow beside "Come on up to the second floor" bobs upward.
- A motion kit (data attributes and `window.fxKit`, described above) that the About and Media pages build on.
