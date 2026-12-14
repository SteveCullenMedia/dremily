# Photos: lighter copies

The request: "If lighter copies of the photos will still look just as good, go ahead and make them and plug them into the launch website."

## In short

- Every photograph in `public/img/` now has resized WebP copies in `public/img/w/`. The originals are untouched and still ship; they remain the `src` of every `<img>`.
- Home and About list the copies in `srcset` with a `sizes` value written from the measured layout. Nothing else about the `<img>` elements changed: same element, classes, `alt`, `width`, `height`, `loading`, position. No `<picture>`, no component, no stylesheet or script change.
- On ordinary (1x) screens the photographs are now 44% to 66% lighter. On high-density screens (2x laptops, 2x and 3x phones) they are 0% to 8% lighter, because on those screens the originals are already about the number of pixels the screen shows, and a lighter file there would not look just as good. That is the honest result; the reasons are in "Why high-density screens save little".
- Layout is unchanged, colour is unchanged (largest mean difference 0.83 on the 0 to 255 scale), every motion set piece runs as before, 0 console errors with the Content Security Policy applied.
- Tested in Chromium only. See "Not tested".

## Weight sent, before and after

First visit, nothing cached, page read to the end so every picture loads (the lazy ones too). `node tools/images-weight.mjs`.

| Page | Screen | Photos before | Photos after | Saved | Whole page before | Whole page after |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| / | phone 390x844 at 1x | 1704 KB | 634 KB | 1070 KB (63%) | 2063 KB | 998 KB |
| / | phone 390x844 at 2x | 1704 KB | 1606 KB | 98 KB (6%) | 2063 KB | 1970 KB |
| / | phone 390x844 at 3x | 1704 KB | 1587 KB | 117 KB (7%) | 2063 KB | 1951 KB |
| / | desktop 1440x900 at 1x | 1704 KB | 949 KB | 755 KB (44%) | 2063 KB | 1314 KB |
| / | desktop 1440x900 at 2x | 1704 KB | 1636 KB | 68 KB (4%) | 2063 KB | 2000 KB |
| /about/ | phone 390x844 at 1x | 507 KB | 174 KB | 334 KB (66%) | 854 KB | 521 KB |
| /about/ | phone 390x844 at 2x | 507 KB | 465 KB | 42 KB (8%) | 854 KB | 812 KB |
| /about/ | phone 390x844 at 3x | 507 KB | 507 KB | 0 KB (0%) | 854 KB | 855 KB |
| /about/ | desktop 1440x900 at 1x | 507 KB | 245 KB | 262 KB (52%) | 854 KB | 593 KB |
| /about/ | desktop 1440x900 at 2x | 507 KB | 507 KB | 0 KB (0%) | 854 KB | 855 KB |

"Whole page" counts text uncompressed (the test server does not compress), so those two columns are a little higher than what Cloudflare will send; the photo columns are exact. Fees and Media hold no photographs and are unchanged. A phone at 1x is rare in practice; it is in the table because it was asked for. Almost every phone is 2x or 3x.

On Home the door photo appears twice (in the office tour and on the appointment card). Before, that was one download used twice; now each place gets the size it needs, so on some screens it is two smaller downloads. The totals above include that.

## Why high-density screens save little

1. **The originals are not oversized for them.** The photos are 800 to 1600 pixels wide. On a phone the office tour draws each landscape photo 570 CSS pixels wide (it is cropped by its frame; the motion pans across it), which is 1140 device pixels at 2x and 1710 at 3x. A 1500-pixel original is what that screen can show. The same goes for a 2x laptop, where the tour needs about 1520 pixels.
2. **The originals are already tightly compressed.** They are JPEGs at roughly quality 80. A WebP of the same size that is faithful to them is no smaller for 10 of the 13 photos (it has to reproduce the grain and the JPEG's own texture). Where a full-size WebP is at least a fifth smaller at the fidelity set below, it is used (the hero portrait, the door, the small welcome portrait); otherwise the original itself is the largest entry of the `srcset`, byte for byte what is served today.
3. **I did not trade quality for bytes.** Lower-quality WebP visibly smooths skin and the fine texture of painted walls when enlarged (checked at 3x magnification at qualities 82, 86 and 90). The brief says to choose quality when in doubt, so the floor is quality 90 and it goes up from there.

## What was made

`node tools/make-images.mjs` reads every `.jpg` in `public/img/` (not the SVG logos, the favicon or `og-image.png`) and writes `public/img/w/<photo>-<width>.webp`.

- **Widths:** 240, 320, 400, 480, 560, 640, 720, 800, 900, 1000, 1100, 1200, 1350, and the photo's own width; only widths below 90% of the photo's own width are made. Nothing is ever enlarged.
- **Resize:** Lanczos, no sharpening, no cropping, no retouching. Six filters were compared by how close the page renders to today's page; Lanczos was as close as any.
- **Colour:** the originals are untagged sRGB; the copies are untagged sRGB. No profile is added or converted. Measured mean colour difference of a copy from its lossless resize: at most 0.31 of 255 per channel.
- **Quality is set by result.** Each copy is decoded again and compared with the same resize kept lossless (structural similarity, 8x8 windows). Encoding starts at WebP quality 90 and steps up (92, 94, 96) until the mean is at least 0.985 and the worst 1% of windows at least 0.93. Of the 116 copies, 79 are at quality 90, 21 at 92, 10 at 94 and 6 at 96 (the signs photo, whose painted wall needs it).
- **A copy has to earn its place.** One that is not at least 15% lighter than the next larger entry is not made. These photos are grainy, and a faithful copy at 960 wide can weigh as much as the 1200 original.
- **Full width:** a WebP at the photo's own width is kept only if it is at least 20% smaller than the original file; otherwise the original JPEG is the last `srcset` entry.

116 files, 7.1 MB in the repository (a visitor downloads only the one copy per photo that fits their screen). `tools/images-manifest.json` records each copy's size, quality, similarity and SHA-256.

| Photo | Original | Copies in `public/img/w/` (width: KB) | Largest entry of the srcset |
| --- | --- | --- | --- |
| `about-office.jpg` | 1200 x 1500, 267 KB | 240: 19, 320: 37, 400: 49, 560: 108, 640: 137, 720: 173, 800: 209 | the original JPEG itself |
| `about-portrait.jpg` | 1200 x 1500, 240 KB | 240: 18, 320: 28, 400: 40, 480: 65, 560: 85, 640: 108, 720: 134, 800: 160, 900: 198 | the original JPEG itself |
| `dr-emily-seated-crop.jpg` | 640 x 640, 49 KB | 240: 9, 320: 14, 400: 18, 480: 24, 560: 30 | WebP copy at 640 wide, 37 KB (quality 90) |
| `dr-emily-seated.jpg` | 1067 x 1600, 148 KB | 240: 14, 320: 21, 400: 28, 480: 35, 560: 43, 640: 52, 720: 62, 900: 85 | WebP copy at 1067 wide, 111 KB (quality 90) |
| `office-door.jpg` | 1100 x 996, 134 KB | 240: 8, 320: 13, 400: 17, 480: 22, 560: 27, 640: 38, 720: 46, 900: 55 | WebP copy at 1100 wide, 78 KB (quality 90) |
| `office-lobby.jpg` | 1600 x 1067, 199 KB | 240: 8, 320: 13, 400: 18, 480: 28, 560: 35, 640: 41, 720: 64, 800: 75, 900: 94, 1000: 120, 1350: 151 | the original JPEG itself |
| `office-moss-detail.jpg` | 960 x 1200, 138 KB | 240: 18, 320: 28, 400: 40, 480: 52, 560: 64, 640: 77, 800: 106 | the original JPEG itself |
| `office-testing-room.jpg` | 800 x 1200, 127 KB | 240: 16, 320: 26, 400: 38, 480: 50, 560: 65, 640: 79, 720: 96 | the original JPEG itself |
| `office-therapy-room.jpg` | 1600 x 1067, 233 KB | 240: 10, 320: 16, 400: 24, 480: 32, 560: 41, 720: 62, 800: 75, 900: 89, 1100: 123, 1200: 160, 1350: 190 | the original JPEG itself |
| `tour-basket.jpg` | 1500 x 1000, 185 KB | 240: 9, 320: 16, 400: 23, 480: 31, 640: 51, 720: 60, 800: 71, 900: 85, 1000: 101, 1200: 131, 1350: 155 | the original JPEG itself |
| `tour-moss.jpg` | 1500 x 1000, 129 KB | 240: 9, 320: 14, 400: 20, 480: 25, 560: 31, 720: 44, 800: 54, 1000: 72, 1200: 93 | the original JPEG itself |
| `tour-signs.jpg` | 1500 x 1000, 159 KB | 240: 6, 320: 10, 400: 16, 480: 28, 560: 45, 640: 59, 720: 73, 800: 90, 900: 111, 1000: 134 | the original JPEG itself |
| `tour-sofa.jpg` | 1500 x 1000, 204 KB | 240: 11, 320: 17, 400: 25, 480: 34, 560: 44, 640: 55, 720: 78, 800: 94, 900: 114, 1100: 158 | the original JPEG itself |

### Chosen not to compress

- **The full-width file of ten photos** (everything in the table whose last column says "the original JPEG itself"): a faithful WebP was not at least 20% smaller, so the original is served as it is today.
- **`og-image.png`, the SVG logos, the favicon and the touch icons:** not photographs shown on a page; out of scope.
- **No AVIF.** It would be smaller, but see "The pattern" below: without `<picture>` there is no fallback for a browser that cannot read the format, and AVIF support is narrower than WebP's.

## The pattern to copy for a new page

Add two attributes, `srcset` and `sizes`, directly after `src`. Change nothing else.

```html
<img src="/img/office-door.jpg"
     srcset="/img/w/office-door-240.webp 240w, /img/w/office-door-320.webp 320w, ... /img/w/office-door-1100.webp 1100w"
     sizes="(min-width: 90em) 24.3rem, (min-width: 60em) 27vw, (min-width: 40em) 19.8rem, 105.3vw"
     width="1100" height="996" loading="lazy" alt="...">
```

(On one line in the page files, as the other attributes are.)

1. **`srcset`: paste it, do not write it.** `node tools/make-images.mjs --srcset` prints the exact value for every photo. The three the Contact page will use:

   `office-door.jpg`
   ```
   srcset="/img/w/office-door-240.webp 240w, /img/w/office-door-320.webp 320w, /img/w/office-door-400.webp 400w, /img/w/office-door-480.webp 480w, /img/w/office-door-560.webp 560w, /img/w/office-door-640.webp 640w, /img/w/office-door-720.webp 720w, /img/w/office-door-900.webp 900w, /img/w/office-door-1100.webp 1100w"
   ```
   `tour-signs.jpg`
   ```
   srcset="/img/w/tour-signs-240.webp 240w, /img/w/tour-signs-320.webp 320w, /img/w/tour-signs-400.webp 400w, /img/w/tour-signs-480.webp 480w, /img/w/tour-signs-560.webp 560w, /img/w/tour-signs-640.webp 640w, /img/w/tour-signs-720.webp 720w, /img/w/tour-signs-800.webp 800w, /img/w/tour-signs-900.webp 900w, /img/w/tour-signs-1000.webp 1000w, /img/tour-signs.jpg 1500w"
   ```
   `office-lobby.jpg`
   ```
   srcset="/img/w/office-lobby-240.webp 240w, /img/w/office-lobby-320.webp 320w, /img/w/office-lobby-400.webp 400w, /img/w/office-lobby-480.webp 480w, /img/w/office-lobby-560.webp 560w, /img/w/office-lobby-640.webp 640w, /img/w/office-lobby-720.webp 720w, /img/w/office-lobby-800.webp 800w, /img/w/office-lobby-900.webp 900w, /img/w/office-lobby-1000.webp 1000w, /img/w/office-lobby-1350.webp 1350w, /img/office-lobby.jpg 1600w"
   ```

2. **`sizes` = 1.3 x the width the photo is drawn at.** This is the one rule that is not obvious, and it is what keeps the copies looking like the originals:
   - "Drawn" is the width the *file* is scaled to, not the box. Every photo here is `object-fit: cover`, so a 3:2 photo in a 4:5 box is drawn much wider than the box (the phone tour: box 304 px, photo drawn 570 px).
   - The 1.3 is deliberate. Today the browser shrinks a large original to fit, and that shrinking is part of how the photo looks. A copy at almost exactly the drawn size is not shrunk, and lettering in particular comes out slightly softer than today (the door sign at 298 px, using lossless copies so that only the resizing is measured: similarity to today's page 0.983 with a 320 copy, 0.991 with a 400 copy, 0.993 with a 480 copy). With about a third more pixels than drawn, the browser treats the copy the way it treats the original.
   - Write it in the stylesheet's own units and breakpoints (`em` for the conditions where the CSS uses `rem`, `rem` and `vw` for the lengths), so it follows a visitor's font-size setting the way the layout does.
   - `min()` and `clamp()` are allowed in `sizes`, but an older browser that cannot read them skips that entry. So use them only in an entry of the form `(min-width: 1px) min(...)` followed by a plain last entry that is safe on its own. See the tour photos in `index.astro`.
   - Too large a value only costs bytes. Too small a value costs sharpness. When unsure, round up.

3. **Check it.** Add the page to `PAGES` in `tools/lib.mjs` (if it is not there) and to `PHOTO_PAGES` in `tools/images-lib.mjs`, build, then:

   ```bash
   node tools/images-measure.mjs      # each photo's box and drawn width at five screen sizes, to write sizes from
   node tools/images-sweep.mjs        # 222 window sizes, motion on and off; fails if sizes is ever below 1.3 x drawn
   node tools/images-compare.mjs out  # photographs each photo with the original and with the copy and compares them
   node tools/images-weight.mjs       # the before and after table
   ```

The `sizes` values in use, and where each comes from:

| Photo | `sizes` | From |
| --- | --- | --- |
| Hero portrait | `(min-width: 44em) 29rem, (min-width: 31em) 31.2rem, 101vw` | column 27% of the 82.5rem wrap = 22.3rem; phone 86% of the wrap up to 24rem |
| Tour, landscape photos | `(max-width: 47.99em) and (orientation: portrait) 190.2vw, (min-width: 1px) min(128vw, clamp(29.3rem, 110vh, 72.6rem)), 128vw` | phone frame `min(78vw, 40vh)` at 4:5, a 3:2 photo covers it at 1.875 x its width; otherwise frame `min(82vw, 1.5h)`, photo 120% of the frame with motion on |
| Tour, the door | as above with `140vw` on phones | the door photo is 1100 x 996, so it covers the 4:5 frame at 1.38 x its width |
| Tour, tall photo | `(max-width: 47.99em) and (orientation: portrait) 100vw, (min-width: 1px) min(90.5vw, clamp(13rem, 48.9vh, 32.3rem)), 90.5vw` | frame `min(64vw, 33vh)` or `min(58vw, 0.667h)`, photo 120% of it |
| Moss detail (the quote) | `(min-width: 92.7em) 28.1rem, (min-width: 60em) 30.3vw, (min-width: 26.5em) 28.6rem, 109.2vw` | measured: 84% of the window up to 22rem; 23.3% of it from 60rem, up to 21.6rem |
| Welcome card portrait | `(min-width: 86.4em) 12.35rem, (min-width: 59.1em) 14.3vw, 8.45rem` | `clamp(6.5rem, 11vw, 9.5rem)` |
| Appointment card, the door | `(min-width: 90em) 24.3rem, (min-width: 60em) 27vw, (min-width: 40em) 19.8rem, 105.3vw` | column `clamp(9rem, 15vw, 13.5rem)` at 4:5, covered at 1.38 x; 11rem column; full card width on phones |
| About, portrait | `(min-width: 91.1em) 36.8rem, (min-width: 60em) 40.4vw, (min-width: 28.6em) 31.2rem, 109.2vw` | measured: 84% of the window up to 24rem; 31.1% of it from 60rem, up to 28.3rem |
| About, office | `(min-width: 92.3em) 37.4rem, (min-width: 60em) 40.5vw, (min-width: 30.8em) 33.8rem, 109.9vw` | measured: 84.5% up to 26rem; 31.1% from 60rem, up to 28.7rem |

`tools/images-sweep.mjs` result: in all 444 cases (222 window sizes from 320 to 2560 wide, short and tall, each with motion on and off), `sizes` is at least 1.3 x the drawn width for every photo. It overshoots by a median of 0% to 2% for the photos sized by width alone and 23% for the tour photos (their size depends on window height in a way `sizes` can only bound from above).

## "Just as good": the evidence

### How it was measured

`tools/images-compare.mjs` photographs each photo in place on the real page, twice: once with the originals (the built page with `srcset` and `sizes` taken off on its way to the browser, which is the page as it was) and once as built. Same scroll position, same rectangle, device pixels. The two pictures are compared by structural similarity (1 = identical), the worst 1% of 8x8 windows, and mean colour difference per channel.

Run at 390x844, 768x1024, 1024x768, 1440x900 and 1920x1080; at 1x and 2x (and 3x on the phone); with motion on and with Motion effects switched off: 308 comparisons. Then again under `prefers-reduced-motion` at 390x844 (42) and 1440x900 (28). Total 378, with 0 console errors. The figures and table below cover the first 350; the 28 desktop reduced-motion comparisons were run separately and came out the same (lowest similarity 0.958, an offset case; largest colour difference 0.62).

A control run (originals against originals) gives exactly 1.0000 everywhere, so the method itself adds nothing.

### Results

- **137 of the 350** are the untouched original file (high-density screens): identical, similarity 1.0000.
- **213 use a copy.** Median similarity 0.989. Colour: the largest mean difference in any channel in any comparison is 0.83 of 255; there is no colour shift.

| Page | Photo | Comparisons | Shown with the untouched original | With a copy: similarity lowest / median | Lowest with no placement offset | Largest colour difference (of 255) |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| about | `about-portrait.jpg` | 25 | 9 | 0.986 / 0.987 | 0.986 | 0.38 |
| about | `about-office.jpg` | 25 | 14 | 0.981 / 0.981 | 0.981 | 0.45 |
| home | `dr-emily-seated.jpg` | 25 | 0 | 0.988 / 0.994 | 0.989 | 0.41 |
| home | `office-lobby.jpg` | 25 | 14 | 0.971 / 0.981 | 0.971 | 0.21 |
| home | `tour-signs.jpg` | 25 | 16 | 0.963 / 0.985 | 0.985 | 0.64 |
| home | `office-door.jpg` (tour) | 25 | 0 | 0.984 / 0.993 | 0.986 | 0.51 |
| home | `office-therapy-room.jpg` | 25 | 14 | 0.965 / 0.979 | 0.969 | 0.10 |
| home | `tour-sofa.jpg` | 25 | 16 | 0.959 / 0.984 | 0.979 | 0.57 |
| home | `office-testing-room.jpg` | 25 | 14 | 0.984 / 0.992 | 0.984 | 0.56 |
| home | `tour-basket.jpg` | 25 | 14 | 0.976 / 0.986 | 0.983 | 0.55 |
| home | `tour-moss.jpg` | 25 | 14 | 0.980 / 0.992 | 0.989 | 0.58 |
| home | `office-moss-detail.jpg` | 25 | 12 | 0.986 / 0.994 | 0.986 | 0.27 |
| home | `dr-emily-seated-crop.jpg` | 25 | 0 | 0.990 / 0.994 | 0.990 | 0.32 |
| home | `office-door.jpg` (appointment card) | 25 | 0 | 0.951 / 0.985 | 0.982 | 0.83 |

### Reading the numbers

- **Even a lossless copy does not score 1.** A copy resized once by Lanczos and then fitted by the browser is not pixel-identical to an original fitted by the browser in one step. With lossless copies at 1.3 x the drawn size, similarity to today's page is 0.988 to 0.996. That is the ceiling; the figures above sit just under it. The remainder is the WebP encoding.
- **"Placement offset" (22 of the 213).** At some positions Chromium draws the *original* JPEG a fraction of a device pixel (up to half) away from where it draws a file of another size. I traced this on the sofa photo: on the page the original sits 0.375 px from its own isolated rendering, the copy does not, and the two files compared directly are not offset at all. It cannot be seen, but a pixel-by-pixel measure counts it, so the tool lines the two pictures up to an eighth of a pixel first and prints the offset it found. The lowest figures in the table (0.951, 0.959, 0.963) are all such cases; the column to its right leaves them out.
- **The lowest without an offset:** the lobby at 1920x1080 (0.971) and the therapy room mid-tour at 1440x900, where the motion tilts the photo (0.969). I enlarged both; see below.

### With my own eyes

Enlarged side-by-side crops (original | copy | difference amplified six times), at 2x and 3x magnification:

- **Both portraits of Dr. Emily** (hero at 1x, 2x and phone 3x; About at 1x): skin, hair, the cream blazer and the ribbed top are the same. The difference picture is faint even noise with no outline of the face in it.
- **Smooth walls:** the signs photo's painted wall and the moss photo's cream wall show no banding or blotching (this is the photo that needed quality 96).
- **Fine texture:** moss frames, the sofa's throw, the rug's weave: the same.
- **Lettering:** the door sign ("Dr. Emily, Emily Wojniak-Heselton, PhD, Psychological Evaluations, Therapy, dremilypsych.com") on the appointment card and in the tour, and the "Brainwork Healing Center" sign: the same weight and sharpness. This is the case that set the 1.3 rule: with a copy at nearly the drawn size the lettering was visibly softer when enlarged, so that arrangement was rejected.
- **The lowest-scoring pair** (the lobby at 1920x1080): the same; the difference picture shows only hairlines along hard horizontal edges.

I could not tell original from copy in any pair at normal size.

### Layout and motion

- **Layout:** each photo's position and size on the page, and the page height, are identical with originals and with copies (Home and About, 1440 and 390 wide). `tools/layout.mjs` reports exactly what it reports for the untouched build: the footer's new links and the scheduling-month span, neither of them from this work (see "Checks run").
- **No layout shift while loading:** `width` and `height` are still on every `<img>`, and every photo's size comes from CSS, so the space is reserved before the file arrives, as before.
- **Motion set pieces** (the hero, the office tour, the welcome card, About's portrait and office photo): `tools/motion.mjs` reports "every set piece runs as in 0.4.2"; I also photographed each with motion on at 1440x900 and 390x844 and looked at them. Motion off and reduced motion are covered by the comparisons above.
- **Nothing in the scripts or stylesheets reads an image's `src`, `currentSrc` or natural size, or draws one to a canvas** (checked `fx.js`, `about.js`, `media.js`, `site.js` and the CSS), so nothing depends on which file was chosen.

### Checks run

| Check | Result |
| --- | --- |
| `tools/images-sweep.mjs` | pass: `sizes` at least 1.3 x drawn in all 444 cases |
| `tools/images-compare.mjs` | 378 comparisons, 0 console errors (above) |
| `tools/make-images.mjs --check` | pass: all 116 copies match a fresh run |
| `tools/layout.mjs` | its report is identical, line for line, to the report for the untouched build (run on a clean checkout of the commit before this work), in all 24 combinations of page, size and mode: same element counts, same page heights. Every combination says DIFF in both runs, for the footer's new links and the scheduling-month span |
| `tools/dom.mjs` | 10 differences where the untouched build has 9: `#about-me` is new (the two attributes on its photos); `#home` was already listed for the scheduling-month span and now also carries the new attributes. Expected |
| `tools/audit.mjs` | headings, sideways scrolling, nothing invisible, console: all ok. Its one failure is links to `/contact/`, `/privacy/`, `/privacy-practices/` and `/accessibility/`, pages another session is building |
| `tools/motion.mjs` | pass: every set piece runs as in 0.4.2 |
| `tools/behaviour.mjs` | pass: 544 checks, 0 failed |

## `fetchpriority="high"`: tested, not added

`tools/images-priority.mjs` loads Home and About on a throttled connection (1.6 Mbit/s, 150 ms latency), with and without `fetchpriority="high"` on the first photo, three times each:

| Page, screen | First photo arrived: without / with | Largest paint: without / with |
| --- | --- | --- |
| Home, phone 3x | 1743 ms / 1836 ms | 1608 ms / 1812 ms (the heading, not the photo) |
| Home, desktop 1x | 837 ms / 965 ms | 5084 ms / 5104 ms (the hero photo, held back by the opening sequence) |
| About, phone 3x | 3118 ms / 3118 ms | 3164 ms / 3176 ms |
| About, desktop 1x | 1963 ms / 1909 ms | 1980 ms / 1944 ms |

No benefit I can show (three of four cases are the same or slightly worse), so it was not added. The test server speaks HTTP/1.1; on Cloudflare's HTTP/2 and 3 the answer could differ, and it would be worth a second look on a preview deployment.

## Not tested, and things to know

- **Safari, Firefox and real phones were not tested.** Only Chromium is available here. Specifically unverified:
  - that Safari and Firefox choose the same file from `srcset` (the selection rule is standard, but browsers are allowed some freedom, for example to keep a larger file they already hold);
  - that Safari reads `min()` and `clamp()` inside `sizes`. If it does not, it falls to the plain last entry (`128vw` for the tour), which is the safe direction: a larger file, never a softer picture;
  - how other browsers shrink images. The 1.3 rule was tuned against Chromium's rendering of the originals. The copies have at least as many pixels as the screen shows in every browser, so they cannot look *coarser*, but "identical to today" is only proven for Chromium.
- **WebP in `srcset` has no fallback.** This is the important one. `src` is only used by a browser that does not understand `srcset` at all (none from roughly the last ten years). A browser that understands `srcset` but cannot decode WebP will choose a WebP and show a broken image; the JPEG in `src` does not rescue it. As far as I know that means Safari 13 and earlier (iOS 13, 2019) and Safari on macOS 10.15 and earlier; I could not test it. It is a small share of visitors but for them the photos would be missing, not merely heavier. The two ways out, if that matters: (a) `<picture>` with a WebP `<source>` and a JPEG fallback, which the brief ruled out because the motion code and CSS select the bare `<img>`; or (b) JPEG copies instead of WebP, which every browser reads. I tried (b) on three photos: at matching fidelity a JPEG copy was between about 10% and 45% heavier than the WebP, so the savings on 1x screens would be smaller than the table above; I have not run the full numbers. Switching is a small change in `make-images.mjs` plus a re-run and a new `srcset` paste. This is a decision for Steve.
- **`tools/serve.mjs` has no entry for `.webp`,** so the test server sends the copies as `application/octet-stream`. Chromium displays them anyway and Cloudflare Pages will send `image/webp`, so nothing is wrong in production, but the test server should say `'.webp': 'image/webp'`. That file is not mine to change.
- **Cache:** `/img/*` in `_headers` already covers `/img/w/` (a day, then revalidate). Because the copies have plain names, a re-processed photo is picked up within a day. No change needed.
- **`tools/dom.mjs`** compares markup with 0.4.2 and now reports `#home` and `#about-me` as different because of the two new attributes on each photo. Expected; the tool was not changed.
- **`tools/audit.mjs`** lists the copies under "webp" rather than "images" in its weight line; cosmetic.
- **Larger text settings:** `sizes` uses `rem` where the layout does, so it follows the visitor's font size. Not exercised by the checks, which run at the default 16 px.

## Re-running

```bash
cd site
npm ci
node tools/make-images.mjs            # regenerate every copy from the originals (a minute or two)
node tools/make-images.mjs --check    # regenerate in memory and compare with what is committed
node tools/make-images.mjs --srcset   # print the srcset value for each photo
```

To replace a photo: put the new file in `public/img/` under the same name, run `make-images.mjs`, paste the printed `srcset` over the old one (the list of widths can change), update `width` and `height` on the `<img>` if the dimensions changed, then build and run `images-sweep.mjs` and `images-compare.mjs`.

The copies are deterministic for a given sharp version (made with sharp 0.35.6, libvips 8.18.8, libwebp 1.6.0, recorded in the manifest). A different version may produce slightly different bytes of the same quality; `--check` will then report differences, and re-running the script and committing the result is the fix. sharp is not in `package.json`; it is there as a dependency of Astro, and the script says so.

## Files

- `public/img/w/`: the 116 copies.
- `tools/make-images.mjs`: makes them. `tools/images-manifest.json`: what it made.
- `tools/images-lib.mjs`: shared by the checks below (own port, "open with the originals", registration).
- `tools/images-measure.mjs`, `tools/images-sweep.mjs`: the layout measurements behind `sizes`.
- `tools/images-compare.mjs`: original against copy, on the page.
- `tools/images-weight.mjs`: the before and after table.
- `tools/images-priority.mjs`: the `fetchpriority` test.
- `src/pages/index.astro`, `src/pages/about.astro`: `srcset` and `sizes` on 14 `<img>` tags; nothing else. `media.astro` and `fees.astro` hold no photographs (Media's only `<img>` is an example inside a comment) and were not touched; no component holds one.
