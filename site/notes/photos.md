# Photos: lighter copies

The request: "If lighter copies of the photos will still look just as good, go ahead and make them and plug them into the launch website."

## In short

- Every photograph in `public/img/` has resized **JPEG** copies in `public/img/w/`. The originals are untouched and still ship; they remain the `src` of every `<img>`.
- Home, About, Contact and Services list the copies in `srcset` with a `sizes` value written from the measured layout. Nothing else about the `<img>` elements changed: same element, classes, `alt`, `width`, `height`, `loading`, position. No `<picture>`, no component, no stylesheet or script change.
- **No browser can be shown a broken photo.** Every file a page can ask for is a JPEG, which every browser reads. (The first round used WebP in `srcset`, which has no fallback for a browser that cannot decode it; that is what this round fixed. See "Why JPEG and not `<picture>`".)
- On ordinary (1x) screens the photographs are 41% to 81% lighter. On high-density screens (2x laptops, 2x and 3x phones) Home and About are 0% to 7% lighter, Services 10%, Contact 8% to 35%. On those screens the originals are already about the number of pixels the screen shows, and a lighter file there would not look just as good. The reasons are in "Why high-density screens save little".
- Layout is unchanged, colour is unchanged (largest mean difference 0.66 on the 0 to 255 scale), every motion set piece runs as before, 0 console errors with the Content Security Policy applied.
- Tested in Chromium only. See "Not tested".

## Weight sent, before and after

First visit, nothing cached, page read to the end so every picture loads (the lazy ones too). `node tools/images-weight.mjs`.

| Page | Screen | Photos before | Photos after | Saved | Whole page before | Whole page after |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| / | phone 390x844 at 1x | 1704 KB | 762 KB | 942 KB (55%) | 2069 KB | 1132 KB |
| / | phone 390x844 at 2x | 1704 KB | 1583 KB | 121 KB (7%) | 2069 KB | 1954 KB |
| / | phone 390x844 at 3x | 1704 KB | 1644 KB | 60 KB (4%) | 2069 KB | 2014 KB |
| / | desktop 1440x900 at 1x | 1704 KB | 1005 KB | 699 KB (41%) | 2069 KB | 1375 KB |
| / | desktop 1440x900 at 2x | 1704 KB | 1637 KB | 67 KB (4%) | 2069 KB | 2007 KB |
| /about/ | phone 390x844 at 1x | 507 KB | 168 KB | 339 KB (67%) | 860 KB | 521 KB |
| /about/ | phone 390x844 at 2x | 507 KB | 507 KB | 0 KB (0%) | 860 KB | 861 KB |
| /about/ | phone 390x844 at 3x | 507 KB | 507 KB | 0 KB (0%) | 860 KB | 861 KB |
| /about/ | desktop 1440x900 at 1x | 507 KB | 301 KB | 206 KB (41%) | 860 KB | 655 KB |
| /about/ | desktop 1440x900 at 2x | 507 KB | 507 KB | 0 KB (0%) | 860 KB | 861 KB |
| /contact/ | phone 390x844 at 1x | 492 KB | 95 KB | 397 KB (81%) | 976 KB | 581 KB |
| /contact/ | phone 390x844 at 2x | 492 KB | 320 KB | 172 KB (35%) | 976 KB | 805 KB |
| /contact/ | phone 390x844 at 3x | 492 KB | 454 KB | 38 KB (8%) | 976 KB | 939 KB |
| /contact/ | desktop 1440x900 at 1x | 492 KB | 135 KB | 357 KB (73%) | 976 KB | 620 KB |
| /contact/ | desktop 1440x900 at 2x | 492 KB | 340 KB | 152 KB (31%) | 976 KB | 825 KB |
| /services/ | phone 390x844 at 1x | 366 KB | 149 KB | 218 KB (59%) | 752 KB | 536 KB |
| /services/ | phone 390x844 at 2x | 366 KB | 328 KB | 38 KB (10%) | 752 KB | 715 KB |
| /services/ | phone 390x844 at 3x | 366 KB | 328 KB | 38 KB (10%) | 752 KB | 715 KB |
| /services/ | desktop 1440x900 at 1x | 366 KB | 201 KB | 165 KB (45%) | 752 KB | 588 KB |
| /services/ | desktop 1440x900 at 2x | 366 KB | 328 KB | 38 KB (10%) | 752 KB | 715 KB |

"Whole page" counts text uncompressed (the test server does not compress), so those two columns are a little higher than what Cloudflare will send; the photo columns are exact. Fees, Media and the legal pages hold no photographs and are unchanged. A phone at 1x is rare in practice; it is in the table because it was asked for. Almost every phone is 2x or 3x.

On Home the door photo appears twice (in the office tour and on the appointment card). Before, that was one download used twice; now each place gets the size it needs, so on some screens it is two smaller downloads. The totals include that.

Compared with the WebP copies of the first round, Home's photos are 56 KB heavier on a 1440 desktop at 1x (1005 KB against 949) and 128 KB heavier on a 1x phone; About is 56 KB heavier on the desktop. On high-density screens the two are within a few KB of each other either way. That is the price of the guarantee above.

## Why JPEG and not `<picture>`

The coordinator's preferred fix was `<picture>` with a WebP `<source>` and the `<img>` as the JPEG fallback, on condition that it could be shown to change nothing; otherwise JPEG copies. I took the JPEG route. Why:

1. **`<picture>` cannot pass the layout check unchanged.** `tools/layout.mjs` (and `dom.mjs`) pair the elements of the built page with those of 0.4.2 one by one, in order. A `<picture>` and a `<source>` around each photo are two extra elements; from the first photo on, every element is paired with the wrong partner and the check stops after 12 mismatches. The check that every session relies on would be blind for the rest of each page that holds a photo, unless the tool itself were changed to skip those elements. The condition was that the checks stay unchanged.
2. **The selectors themselves would have been fine.** I checked: no stylesheet uses a child combinator, `:has()` or a structural pseudo-class on a photo or its direct wrapper (the `:nth-child` rules are on `.tour__p` and `.ct-step`, further up), and no script walks from a photo to its parent or from a wrapper to its children (`fx.js` selects `.framed-photo img`, `.hero__ph img` and measures the `<img>` itself; `about.js`, `contact.js`, `services.js`, `site.js` do not touch the photos). `picture { display: contents }` would have made the wrapper layout-neutral, as an inline style or one new rule. So `<picture>` is workable if the two tools are taught to skip `picture` and `source`; it would win back the difference in the paragraph above.
3. **JPEG is safe by construction, not by testing.** With `<picture>` the fallback depends on each browser's handling of `<source type>`, which I cannot test here in Safari. With JPEG there is nothing to fall back from.
4. **The cost is small where it matters.** At the same measured fidelity the JPEG copies are about a fifth heavier than the WebP ones, and only on 1x screens, where the saving is still 41% or more.

**Proof** (`node tools/images-fallback.mjs`):
- all 108 files in `public/img/w/` are JPEG by their first bytes, and no built page, stylesheet or script mentions a `.webp` or `.avif` file;
- with every `.webp` and `.avif` request refused, each of the four pages read to the end shows every photo (Home 12 of 12, About 2 of 2, Contact 3 of 3, Services 2 of 2), at 1440x900 1x and 390x844 3x, all served as `image/jpeg`, and no such request is even made;
- with `srcset` and `sizes` taken off, as a browser too old for `srcset` would see the page, every photo still shows from its original.

## Why high-density screens save little

1. **The originals are not oversized for them.** The photos are 800 to 1600 pixels wide. On a phone the office tour draws each landscape photo 570 CSS pixels wide (it is cropped by its frame; the motion pans across it), which is 1140 device pixels at 2x and 1710 at 3x. A 1500-pixel original is what that screen can show. The same goes for a 2x laptop, where the tour needs about 1520 pixels. Contact is the exception: its three photos are small on the page (about 376 px on a desktop), so even at 2x a 1000-pixel copy is enough.
2. **The originals are already tightly compressed.** They are JPEGs at roughly quality 80. A copy of the same size that is faithful to them is not smaller for 12 of the 13 photos, so for those the original itself is the largest entry of the `srcset`, byte for byte what is served today. (The door is the exception.)
3. **I did not trade quality for bytes.** The brief says to choose quality when in doubt. Each copy is as light as it can be while still measuring the same as a lossless resize; see the next section.

## What was made

`node tools/make-images.mjs` reads every `.jpg` in `public/img/` (not the SVG logos, the favicon or `og-image.png`) and writes `public/img/w/<photo>-<width>.jpg`.

- **Widths:** 240, 320, 400, 480, 560, 640, 720, 800, 900, 1000, 1100, 1200, 1350, and the photo's own width; only widths below 90% of the photo's own width are made. Nothing is ever enlarged.
- **Resize:** Lanczos, no sharpening, no cropping, no retouching. Six filters were compared by how close the page renders to today's page; Lanczos was as close as any.
- **Colour:** the originals are untagged sRGB; the copies are untagged sRGB, 4:2:0 like the originals. No profile is added or converted. Measured mean colour difference of a copy from its lossless resize: at most 0.5 of 255 per channel.
- **Quality is set by result.** Each copy is decoded again and compared with the same resize kept lossless (structural similarity, 8x8 windows). Two JPEG encoders are tried (mozjpeg's and the standard one), from quality 86 upwards one step at a time, and the lightest file whose mean is at least 0.985 and whose worst 1% of windows is at least 0.93 is kept. The 108 copies ended up between quality 86 and 95 (median 90); 55 from mozjpeg, 53 from the standard encoder.
- **A copy has to earn its place.** One that is not at least 15% lighter than the next larger entry is not made. These photos are grainy, and a faithful copy at 960 wide can weigh as much as the 1200 original.
- **Full width:** a re-encoded copy at the photo's own width is kept only if it is at least 20% smaller than the original file; otherwise the original is the last `srcset` entry.

108 files, 6.7 MB in the repository (a visitor downloads only the one copy per photo that fits their screen). `tools/images-manifest.json` records each copy's size, quality, encoder, similarity and SHA-256.

| Photo | Original | Copies in `public/img/w/` (width: KB) | Largest entry of the srcset |
| --- | --- | --- | --- |
| `about-office.jpg` | 1200 x 1500, 267 KB | 240: 24, 320: 41, 400: 62, 480: 98, 560: 131, 640: 169, 720: 212 | the original itself |
| `about-portrait.jpg` | 1200 x 1500, 240 KB | 240: 18, 320: 31, 400: 47, 480: 70, 560: 97, 640: 133, 800: 184 | the original itself |
| `dr-emily-seated-crop.jpg` | 640 x 640, 49 KB | 240: 9, 320: 14, 400: 21, 480: 28, 560: 34 | the original itself |
| `dr-emily-seated.jpg` | 1067 x 1600, 148 KB | 240: 15, 320: 21, 400: 29, 480: 40, 560: 50, 640: 61, 720: 76, 900: 100 | the original itself |
| `office-door.jpg` | 1100 x 996, 134 KB | 240: 10, 320: 17, 400: 27, 480: 36, 560: 49, 640: 66, 720: 80 | re-encoded copy at 1100 wide, 96 KB (quality 86) |
| `office-lobby.jpg` | 1600 x 1067, 199 KB | 240: 10, 320: 15, 400: 23, 480: 30, 560: 40, 640: 50, 720: 64, 800: 77, 900: 98, 1000: 119, 1200: 159 | the original itself |
| `office-moss-detail.jpg` | 960 x 1200, 138 KB | 240: 17, 320: 26, 400: 38, 480: 49, 560: 60, 640: 70, 800: 99 | the original itself |
| `office-testing-room.jpg` | 800 x 1200, 127 KB | 240: 19, 320: 31, 400: 46, 480: 63, 560: 81, 640: 97 | the original itself |
| `office-therapy-room.jpg` | 1600 x 1067, 233 KB | 240: 11, 320: 20, 400: 29, 480: 40, 560: 52, 640: 66, 720: 80, 900: 113, 1000: 136, 1200: 174 | the original itself |
| `tour-basket.jpg` | 1500 x 1000, 185 KB | 240: 12, 320: 21, 400: 30, 480: 40, 560: 54, 640: 65, 800: 90, 1000: 119, 1200: 148 | the original itself |
| `tour-moss.jpg` | 1500 x 1000, 129 KB | 240: 8, 320: 13, 400: 19, 480: 23, 560: 31, 640: 37, 720: 43, 800: 51, 900: 61, 1000: 72, 1200: 91, 1350: 109 | the original itself |
| `tour-signs.jpg` | 1500 x 1000, 159 KB | 240: 7, 320: 13, 400: 21, 480: 30, 560: 45, 640: 58, 720: 72, 800: 89, 1000: 126 | the original itself |
| `tour-sofa.jpg` | 1500 x 1000, 204 KB | 240: 13, 320: 22, 400: 31, 480: 43, 560: 57, 640: 72, 720: 88, 900: 125, 1000: 151 | the original itself |

### Chosen not to compress

- **The full-width file of twelve photos** (everything in the table whose last column says "the original itself"): a faithful copy was not at least 20% smaller, so the original is served as it is today.
- **`og-image.png`, the SVG logos, the favicon and the touch icons:** not photographs shown on a page; out of scope.
- **No WebP, no AVIF:** see "Why JPEG and not `<picture>`".

## The pattern to copy for a new page

Add two attributes, `srcset` and `sizes`, directly after `src`. Change nothing else.

```html
<img src="/img/office-door.jpg"
     srcset="/img/w/office-door-240.jpg 240w, /img/w/office-door-320.jpg 320w, ... /img/w/office-door-1100.jpg 1100w"
     sizes="(min-width: 90em) 24.3rem, (min-width: 60em) 27vw, (min-width: 40em) 19.8rem, 105.3vw"
     width="1100" height="996" loading="lazy" alt="...">
```

(On one line in the page files, as the other attributes are.)

1. **`srcset`: paste it, do not write it.** `node tools/make-images.mjs --srcset` prints the exact value for every photo. The same photo has the same `srcset` wherever it is used; only `sizes` differs from place to place.

2. **`sizes` = 1.3 x the width the photo is drawn at.** This is the one rule that is not obvious, and it is what keeps the copies looking like the originals:
   - "Drawn" is the width the *file* is scaled to, not the box. Every photo here is `object-fit: cover`, so a 3:2 photo in a 4:5 box is drawn much wider than the box (the phone tour: box 304 px, photo drawn 570 px; the therapy room on Services: box 333 px, photo drawn 624 px).
   - The 1.3 is deliberate. Today the browser shrinks a large original to fit, and that shrinking is part of how the photo looks. A copy at almost exactly the drawn size is not shrunk, and lettering in particular comes out slightly softer than today (the door sign at 298 px, using lossless copies so that only the resizing is measured: similarity to today's page 0.983 with a 320 copy, 0.991 with a 400 copy, 0.993 with a 480 copy). With about a third more pixels than drawn, the browser treats the copy the way it treats the original.
   - Write it in the stylesheet's own units and breakpoints (`em` for the conditions where the CSS uses `rem`, `rem` and `vw` for the lengths), so it follows a visitor's font-size setting the way the layout does.
   - `min()` and `clamp()` are allowed in `sizes`, but an older browser that cannot read them skips that entry. So use them only in an entry of the form `(min-width: 1px) min(...)` followed by a plain last entry that is safe on its own. See the tour photos in `index.astro`.
   - Too large a value only costs bytes. Too small a value costs sharpness. When unsure, round up.

3. **Check it.** Add the page to `PHOTO_PAGES` in `tools/images-lib.mjs`, build, then:

   ```bash
   node tools/images-measure.mjs      # each photo's box and drawn width at five screen sizes, to write sizes from
   node tools/images-sweep.mjs        # 222 window sizes, motion on and off; fails if sizes is ever below 1.3 x drawn
   node tools/images-compare.mjs out  # photographs each photo with the original and with the copy and compares them
   node tools/images-fallback.mjs     # every file a JPEG; photos still show with modern formats refused and without srcset
   node tools/images-weight.mjs       # the before and after table
   ```

   These five take their own ports, so they can run alongside each other and alongside the `lib.mjs` checks.

The `sizes` values in use, and where each comes from:

| Photo | `sizes` | From |
| --- | --- | --- |
| Home, hero portrait | `(min-width: 44em) 29rem, (min-width: 31em) 31.2rem, 101vw` | column 27% of the 82.5rem wrap = 22.3rem; phone 86% of the wrap up to 24rem |
| Home, tour, landscape photos | `(max-width: 47.99em) and (orientation: portrait) 190.2vw, (min-width: 1px) min(128vw, clamp(29.3rem, 110vh, 72.6rem)), 128vw` | phone frame `min(78vw, 40vh)` at 4:5, a 3:2 photo covers it at 1.875 x its width; otherwise frame `min(82vw, 1.5h)`, photo 120% of the frame with motion on |
| Home, tour, the door | as above with `140vw` on phones | the door photo is 1100 x 996, so it covers the 4:5 frame at 1.38 x its width |
| Home, tour, tall photo | `(max-width: 47.99em) and (orientation: portrait) 100vw, (min-width: 1px) min(90.5vw, clamp(13rem, 48.9vh, 32.3rem)), 90.5vw` | frame `min(64vw, 33vh)` or `min(58vw, 0.667h)`, photo 120% of it |
| Home, moss detail (the quote) | `(min-width: 92.7em) 28.1rem, (min-width: 60em) 30.3vw, (min-width: 26.5em) 28.6rem, 109.2vw` | measured: 84% of the window up to 22rem; 23.3% of it from 60rem, up to 21.6rem |
| Home, welcome card portrait | `(min-width: 86.4em) 12.35rem, (min-width: 59.1em) 14.3vw, 8.45rem` | `clamp(6.5rem, 11vw, 9.5rem)` |
| Home and Services, appointment card, the door | `(min-width: 90em) 24.3rem, (min-width: 60em) 27vw, (min-width: 40em) 19.8rem, 105.3vw` | column `clamp(9rem, 15vw, 13.5rem)` at 4:5, covered at 1.38 x; 11rem column; full card width on phones |
| About, portrait | `(min-width: 91.1em) 36.8rem, (min-width: 60em) 40.4vw, (min-width: 28.6em) 31.2rem, 109.2vw` | measured: 84% of the window up to 24rem; 31.1% of it from 60rem, up to 28.3rem |
| About, office | `(min-width: 92.3em) 37.4rem, (min-width: 60em) 40.5vw, (min-width: 30.8em) 33.8rem, 109.9vw` | measured: 84.5% up to 26rem; 31.1% from 60rem, up to 28.7rem |
| Contact, the three arrival photos | `(min-width: 92.7em) 31.5rem, (min-width: 52em) 34vw, 113.6vw` | measured: one column, up to 87.3% of the window; three columns from 52rem, 26.1% of the window each, up to 24.2rem |
| Services, therapy room | `(min-width: 92.8em) 74.8rem, (min-width: 60em) 80.6vw, 213.2vw` | a 3:2 photo in a 4:5 frame, so drawn at 1.875 x the frame: measured up to 164% of the window on phones and tablets; 62% from 60rem, up to 57.4rem |

`tools/images-sweep.mjs` result: in all 444 cases (222 window sizes from 320 to 2560 wide, short and tall, each with motion on and off), `sizes` is at least 1.3 x the drawn width for each of the 19 photos on the four pages. It overshoots by a median of 0% to 2% for the photos sized by width alone and 23% for the tour photos (their size depends on window height in a way `sizes` can only bound from above).

## "Just as good": the evidence

### How it was measured

`tools/images-compare.mjs` photographs each photo in place on the real page, twice: once with the originals (the built page with `srcset` and `sizes` taken off on its way to the browser, which is the page as it was) and once as built. Same scroll position, same rectangle, device pixels. The two pictures are compared by structural similarity (1 = identical), the worst 1% of 8x8 windows, and mean colour difference per channel.

Run on the four pages at 390x844, 768x1024, 1024x768, 1440x900 and 1920x1080; at 1x and 2x (and 3x on the phone); with motion on and with Motion effects switched off: 418 comparisons, 0 console errors. (The first round also ran 70 under `prefers-reduced-motion`, with the same outcome; those were on the WebP copies and were not repeated.)

A control run (originals against originals) gives exactly 1.0000 everywhere, so the method itself adds nothing.

### Results

- **156 of the 418** are the untouched original file (high-density screens): identical.
- **262 use a copy.** Median similarity 0.989. Colour: the largest mean difference in any channel in any comparison is 0.66 of 255; there is no colour shift.

| Page | Photo | Comparisons | Shown with the untouched original | With a copy: similarity lowest / median | Lowest with no placement offset | Largest colour difference (of 255) |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| about | `about-portrait.jpg` | 22 | 12 | 0.987 / 0.988 | 0.987 | 0.26 |
| about | `about-office.jpg` | 22 | 12 | 0.979 / 0.981 | 0.979 | 0.27 |
| contact | `office-lobby.jpg` | 22 | 4 | 0.973 / 0.980 | 0.973 | 0.33 |
| contact | `tour-signs.jpg` | 22 | 6 | 0.922 / 0.975 | 0.974 | 0.65 |
| contact | `office-door.jpg` | 22 | 0 | 0.981 / 0.996 | 0.981 | 0.61 |
| home | `dr-emily-seated.jpg` | 22 | 10 | 0.987 / 0.994 | 0.993 | 0.28 |
| home | `office-lobby.jpg` | 22 | 12 | 0.971 / 0.984 | 0.974 | 0.11 |
| home | `tour-signs.jpg` | 22 | 14 | 0.965 / 0.989 | 0.984 | 0.37 |
| home | `office-door.jpg` (tour) | 22 | 0 | 0.987 / 0.997 | 0.987 | 0.13 |
| home | `office-therapy-room.jpg` | 22 | 12 | 0.975 / 0.985 | 0.975 | 0.17 |
| home | `tour-sofa.jpg` | 22 | 14 | 0.969 / 0.988 | 0.980 | 0.37 |
| home | `office-testing-room.jpg` | 22 | 12 | 0.986 / 0.992 | 0.986 | 0.37 |
| home | `tour-basket.jpg` | 22 | 12 | 0.975 / 0.988 | 0.983 | 0.30 |
| home | `tour-moss.jpg` | 22 | 12 | 0.982 / 0.994 | 0.991 | 0.51 |
| home | `office-moss-detail.jpg` | 22 | 10 | 0.985 / 0.993 | 0.985 | 0.55 |
| home | `dr-emily-seated-crop.jpg` | 22 | 0 | 0.991 / 0.995 | 0.991 | 0.10 |
| home | `office-door.jpg` (appointment card) | 22 | 0 | 0.958 / 0.988 | 0.983 | 0.66 |
| services | `office-therapy-room.jpg` | 22 | 14 | 0.970 / 0.979 | 0.978 | 0.15 |
| services | `office-door.jpg` (appointment card) | 22 | 0 | 0.958 / 0.989 | 0.983 | 0.66 |

### Reading the numbers

- **Even a lossless copy does not score 1.** A copy resized once by Lanczos and then fitted by the browser is not pixel-identical to an original fitted by the browser in one step. With lossless copies at 1.3 x the drawn size, similarity to today's page is 0.988 to 0.996. That is the ceiling; the figures above sit just under it. The remainder is the encoding.
- **"Placement offset" (31 of the 262).** At some positions on a page Chromium draws the same picture from files of two different sizes a fraction of a device pixel apart: usually half a pixel or less, up to one device pixel (half a CSS pixel) for the signs photo on Contact at 2x. It is a property of where the photo sits on the page, not of the files: the two files compared directly are not offset, and the same pair rendered on its own at the same size shows no offset (the Contact signs photo at 2x: 0.980, offset 0). It cannot be seen, but a pixel-by-pixel measure counts it, so the tool lines the two pictures up to an eighth of a pixel first and prints the offset it found. Every figure below 0.97 in the table is such a case; the column to its right leaves them out. I do not know the cause inside Chromium, only that the control run and the isolated run rule out the files and the method.
- **The lowest without an offset** is 0.973 (the lobby on Contact). The lobby and the therapy room are the busiest photos (blinds, panelling, many hard edges) and score lowest throughout; I enlarged them and they look the same.

### With my own eyes

Enlarged side-by-side crops (original | copy | difference amplified six times), at 2x magnification, of the JPEG copies:

- **Both portraits of Dr. Emily** (hero and About at 1x): skin, hair, the cream blazer and the ribbed top are the same. The difference picture is faint even noise.
- **Smooth walls:** the signs photo's painted wall (Home tour and Contact) and the moss photo's cream wall show no banding, blocking or blotching.
- **Fine texture and colour edges:** moss frames, the pink dried flowers against green, the patterned plant pot, the rug's weave: the same, with no colour fringing.
- **Lettering:** the door sign on Contact, on the appointment cards and in the tour, and the three wall signs: the same weight and sharpness.
- **The lowest-scoring pair** (the Contact signs photo at 2x): the same picture, sitting a fraction of a pixel lower.

In the first round I also compared qualities and filters at 3x magnification; that is what set the 1.3 rule and the fidelity target. I could not tell original from copy in any pair at normal size.

### Layout and motion

- **Layout:** on all four pages, at 1440 and 390 wide, each photo's position and size, the page height and the element count are identical with originals and with copies. `tools/layout.mjs` gives the same report, line for line, as on a clean checkout of the coordinator's commit 45bf5da, in all 24 combinations. (It covers Home, Fees, About and Media; Contact and Services have no 0.4.2 counterpart to compare with, so for those the evidence is the first sentence.)
- **No layout shift while loading:** `width` and `height` are still on every `<img>`, and every photo's size comes from CSS, so the space is reserved before the file arrives, as before.
- **Motion set pieces** (the hero, the office tour, the welcome card, About's portrait and office photo): `tools/motion.mjs` reports "every set piece runs as in 0.4.2", with output identical to the baseline's. The 418 comparisons were taken with motion on and off at every size, with 0 console errors.
- **Nothing in the scripts or stylesheets reads an image's `src`, `currentSrc` or natural size, or draws one to a canvas** (checked `fx.js`, `about.js`, `media.js`, `site.js`, `contact.js`, `services.js` and the CSS), so nothing depends on which file was chosen.

### Checks run

| Check | Result |
| --- | --- |
| `tools/images-sweep.mjs` | pass: `sizes` at least 1.3 x drawn in all 444 cases, 19 photos |
| `tools/images-compare.mjs` | 418 comparisons, 0 console errors (above) |
| `tools/images-fallback.mjs` | pass: all 18 cases (above) |
| `tools/make-images.mjs --check` | pass: all 108 copies match a fresh run |
| `tools/layout.mjs` | identical to the report for 45bf5da (all 24 say DIFF in both, for the changes already made to the footer, header and Home) |
| `tools/dom.mjs` | identical to 45bf5da except that the `srcset` values it quotes end in `.jpg` |
| `tools/motion.mjs` | pass, output identical to 45bf5da |
| `tools/behaviour.mjs` | **does not run, on this branch or on 45bf5da:** it waits for a header link to `/#services`, which no longer exists now that Services is its own page. Not from this work; the tool needs updating. It passed (544 checks) in the first round, before that change. |

## `fetchpriority="high"`: tested, not added

`tools/images-priority.mjs` loads Home and About on a throttled connection (1.6 Mbit/s, 150 ms latency), with and without `fetchpriority="high"` on the first photo, three times each (measured in the first round):

| Page, screen | First photo arrived: without / with | Largest paint: without / with |
| --- | --- | --- |
| Home, phone 3x | 1743 ms / 1836 ms | 1608 ms / 1812 ms (the heading, not the photo) |
| Home, desktop 1x | 837 ms / 965 ms | 5084 ms / 5104 ms (the hero photo, held back by the opening sequence) |
| About, phone 3x | 3118 ms / 3118 ms | 3164 ms / 3176 ms |
| About, desktop 1x | 1963 ms / 1909 ms | 1980 ms / 1944 ms |

No benefit I can show, so it was not added. The test server speaks HTTP/1.1; on Cloudflare's HTTP/2 and 3 the answer could differ, and it would be worth a second look on a preview deployment.

## Not tested, and things to know

- **Safari, Firefox and real phones were not tested.** Only Chromium is available here. Specifically unverified:
  - that Safari and Firefox choose the same file from `srcset` (the selection rule is standard, but browsers are allowed some freedom, for example to keep a larger file they already hold);
  - that Safari reads `min()` and `clamp()` inside `sizes`. If it does not, it falls to the plain last entry (`128vw` for the tour), which is the safe direction: a larger file, never a softer picture;
  - how other browsers shrink images. The 1.3 rule was tuned against Chromium's rendering of the originals. The copies have at least as many pixels as the screen shows in every browser, so they cannot look *coarser*, but "identical to today" is only proven for Chromium.
- What *is* certain in every browser: each one is given a JPEG, either a copy or the original.
- **Cache:** `/img/*` in `_headers` already covers `/img/w/` (a day, then revalidate). Because the copies have plain names, a re-processed photo is picked up within a day. No change needed.
- **`tools/dom.mjs`** reports the page views as different from 0.4.2 because of the two new attributes on each photo. Expected; the tool was not changed.
- **Larger text settings:** `sizes` uses `rem` where the layout does, so it follows the visitor's font size. Not exercised by the checks, which run at the default 16 px.

## Re-running

```bash
cd site
npm ci
node tools/make-images.mjs            # regenerate every copy from the originals (a minute or two)
node tools/make-images.mjs --check    # regenerate in memory and compare with what is committed
node tools/make-images.mjs --srcset   # print the srcset value for each photo
```

To replace a photo: put the new file in `public/img/` under the same name, run `make-images.mjs`, paste the printed `srcset` over the old one everywhere that photo is used (the list of widths can change), update `width` and `height` on the `<img>` if the dimensions changed, then build and run `images-sweep.mjs`, `images-compare.mjs` and `images-fallback.mjs`.

The copies are deterministic for a given sharp version (made with sharp 0.35.6, libvips 8.18.8, mozjpeg 0826579, recorded in the manifest). A different version may produce slightly different bytes of the same quality; `--check` will then report differences, and re-running the script and committing the result is the fix. sharp is not in `package.json`; it is there as a dependency of Astro, and the script says so.

## Files

- `public/img/w/`: the 108 copies.
- `tools/make-images.mjs`: makes them. `tools/images-manifest.json`: what it made.
- `tools/images-lib.mjs`: shared by the checks below (own port, "open with the originals", lining two pictures up).
- `tools/images-measure.mjs`, `tools/images-sweep.mjs`: the layout measurements behind `sizes`.
- `tools/images-compare.mjs`: original against copy, on the page.
- `tools/images-fallback.mjs`: every file a JPEG; photos show with modern formats refused and without `srcset`.
- `tools/images-weight.mjs`: the before and after table.
- `tools/images-priority.mjs`: the `fetchpriority` test.
- `src/pages/index.astro` (12 photos), `about.astro` (2), `contact.astro` (3), `services.astro` (2): `srcset` and `sizes` on 19 `<img>` tags; nothing else. `media.astro` and `fees.astro` hold no photographs (Media's only `<img>` is an example inside a comment); no component holds one.
