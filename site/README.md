# Dr. Emily: production site

The launch build of the website for Dr. Emily Wojniak-Heselton, LLC (Dublin, Ohio). It is the approved preview, version 0.4.2 (`concepts/v0-4-2/`), re-housed as a static [Astro](https://astro.build) site for Cloudflare Pages at `https://www.dremilypsych.com`. Nothing was redesigned: the words, images, layout and motion are 0.4.2's. What had to change, and why, is in [NOTES.md](NOTES.md).

No client framework, no server rendering, no integrations. Every font, script, style and image is in this folder; the pages load nothing from any other site.

## Build and preview

Node 22 or later.

```bash
cd site
npm install
npm run build      # writes dist/  (not indexable: see "The noindex flag")
npm run preview    # serves dist/ at http://localhost:4321
npm run dev        # live development server
```

Deploying is not part of this folder. For Cloudflare Pages: root directory `site`, build command `npm run build`, output directory `dist`.

## The noindex flag

Preview deployments must not appear in search engines, so the build is **not indexable by default**:

- every page carries `<meta name="robots" content="noindex">`
- `robots.txt` turns every crawler away (`Disallow: /`)

The flag is the environment variable `SITE_NOINDEX`. It is on unless it is set to `false` (also accepted: `0`, `off`, `no`). At launch:

```bash
SITE_NOINDEX=false npm run build      # or: npm run build:launch
```

or set `SITE_NOINDEX=false` on the production environment in Cloudflare Pages and leave preview environments alone. With the flag off, the robots meta tag is gone and `robots.txt` allows everything and points to `sitemap.xml`. The 404 page is always `noindex`. The flag is read in `src/data/site.ts`.

## Pages

| Address | File | 0.4.2 view |
| --- | --- | --- |
| `/` | `src/pages/index.astro` | `#home` |
| `/fees/` | `src/pages/fees.astro` | `#fees` |
| `/about/` | `src/pages/about.astro` | `#about-me` |
| `/media/` | `src/pages/media.astro` | `#media-contributions` |
| `/services/` | `src/pages/services.astro` | new (notes/services.md) |
| `/contact/` | `src/pages/contact.astro` | new (notes/contact.md) |
| `/privacy-practices/`, `/privacy/`, `/accessibility/` | `src/pages/privacy-practices.astro`, `privacy.astro`, `accessibility.astro` | new (notes/legal-pages.md) |
| `/stats/` and `/api/…` | `src/pages/stats.astro`, `functions/` | new, private (notes/analytics.md) |
| `/404.html` | `src/pages/404.astro` | new |
| `/robots.txt`, `/sitemap.xml` | `src/pages/robots.txt.ts`, `src/pages/sitemap.xml.ts` | new |

Every in-page anchor of 0.4.2 is kept, so `/#services`, `/#process`, `/#get-started`, `/fees/#estimator`, `/about/#about-get-started`, `/media/#md-research` and the rest work.

## Folder layout

```
site/
  astro.config.mjs        static output, trailing slashes, HTML and CSS left exactly as written
  package.json
  public/                 copied to dist/ as it is
    _headers              Cloudflare Pages: security headers and cache rules
    _redirects            Cloudflare Pages: empty; the old site's redirects go here
    img/                  photos, logos, favicon.svg, og-image.png (plain names, cached for a day)
    favicon-32.png, apple-touch-icon.png
  src/
    data/site.ts          site address, the noindex flag, the practice's name, address and phone
    data/seasons.ts       seasonal header themes: the master switch and the dates (notes/seasons.md)
    seasons/              each theme's stylesheet and layer, and the date rules
    layouts/Base.astro    the one layout: <head>, header, <main>, footer, contact bar, scripts
    components/
      Header.astro        header and navigation (aria-current on the current page only)
      Footer.astro        footer
      MotionToggle.astro  the "Motion effects" switch (last item of the footer's legal row)
      ContactBar.astro    the bar fixed to the bottom edge
      Symbols.astro       the sprig and arrow SVG symbols
      StructuredData.astro  JSON-LD for the practice
      GetStartedHome.astro, GetStartedAbout.astro   the two "Get started" sections
    pages/                one file per page (see the table above)
    styles/               site.css, fx.css, about.css, media.css: the preview's files, unchanged
                          production.css: the few rules this build adds
    scripts/              site.js, fx.js, fx-boot.js, media.js: the preview's, changed only where
                          views became pages (each change is commented); about.js: unchanged
    fonts/                Playfair Display and Jost (variable, woff2)
  tools/                  the checks against 0.4.2 (below)
```

Stylesheets, scripts and fonts are emitted to `dist/_astro/` with a hash of their contents in the file name, and `_headers` lets browsers keep them for a year. They are linked as separate files in the preview's order, not bundled or minified, so that they behave exactly as approved. `about.css`/`about.js` load only on About, and `media.css`/`media.js` only on Media.

## Editing

- Words and markup: the page files in `src/pages/` and the components. They are plain HTML inside Astro files.
- Something not yet confirmed by Dr. Emily stays wrapped in `<span class="tbc">…</span>`; a whole block that must stay hidden takes the class `only-tbc`. `python3 tools/open-items.py` lists them all with file and line (NOTES.md is written from that list).
- The brand rules of 0.4.2 stand: Playfair Display and Jost, deep green `#384E31`, sage `#627B5A`, cream `#FEFCF3`, square corners, the sprig. Always "Dr. Emily". No remote files. See `concepts/v0-4-2/README.md` for the component classes and the motion kit.

## Seasonal header themes

Eleven small decorations dress the header for a few days around a holiday (New Year's Day to Christmas) and take themselves off again. The date, in Ohio time, decides in the visitor's browser, so no deploy is needed on the day. The master switch and every date range are in one file, `src/data/seasons.ts`; the plain-language guide is [notes/seasons.md](notes/seasons.md).

```bash
npm run seasons:list      # each theme's dates for this year and next, and today's pick
npm run seasons:test      # the date rules, tested
SITE_SEASONS=off npm run build   # a build with no themes in it at all (the same as enabled = false)
```

Add `?season=christmas` (or any theme's name, `off`, or a date such as `2027-10-27`) to a page's address to preview. The browser checks are `tools/seasons-check.mjs`, `tools/seasons-contrast.mjs`, `tools/seasons-smooth.mjs` and `tools/seasons-off.mjs` (notes/seasons.md, section 6).

## Checking against 0.4.2

Chromium and Playwright must be available (`require('playwright')`). Build first; each script starts its own two local servers (the preview on port 4401, `dist/` on 4402 with `_headers` applied, so the Content Security Policy is enforced during the checks).

```bash
npm run build
node tools/dom.mjs          # markup: every page equals its 0.4.2 view, scripts off
node tools/layout.mjs       # computed layout of every element, 4 pages x 2 sizes x 3 motion modes
node tools/shots.mjs /tmp/shots   # screenshots, compared section by section
node tools/audit.mjs        # links, <head>, headings, sideways scrolling, set pieces, page weight
node tools/behaviour.mjs    # navigation, Get started, anchors from other pages, the sheet, the switch
npm run check               # all but the screenshots
node tools/serve.mjs        # just the two servers, to look by hand
```

What these found, and what could not be tested, is in NOTES.md.
