# Dr. Emily brand system

A web-ready version of the supplied signage (`reference/brand/`). Open `brand/index.html` for the visual brand sheet, or look at `brand/brand-sheet.png`.

Everything is labelled one of three ways:

- **brand**: taken directly from the supplied artwork
- **addition**: an extension proposed for the website; not on the signs
- **optional**: proposed, but needs the client's agreement before use

## Canonical artwork

The landscape **office-door sign** (`office-door-sign.png`) is the reference for all geometry, type and colour. It carries every element, and its values sit in the middle of the range across the five images.

| Image | How it differs from the office-door sign | Followed? |
| --- | --- | --- |
| `office-door-sign.png` | Reference. Deep green median `#384D30`, rules `#5E7656`, sprig `#697F5F` | Yes, for everything |
| `hallway-sign.png` | Same lockup plus a thin arrow. Everything about 2 px lower. Greens lighter (deep `#3E5137`, sprig `#71856D`) | Layout confirms the door sign; colour not followed |
| `lobby-hallway-sign.png` | Square. Lettering heavier and more condensed, name line tighter, sprig and rules darker (`#506A4A`), heavy arrow | No. Treated as a looser redraw of the same design |
| `suite-205-sign.png`, `suite-206-sign.png` | "SUITE" in the same serif capitals, lining numerals, rule 8 px thick on a 1254 px sign. Deep green `#384E31` / `#3C5235` | Used for the deep green value and for lining figures |
| `current-site/logo-dr-emily-current.png` | Same wordmark, sprig and rules. Darker green (`#293D27`), brighter sage (`#617D51`), low resolution | No. Confirms the wordmark + divider arrangement |

The sprig has five leaves with a cream midrib slit in every image. Leaf outlines differ slightly from image to image; the door sign's was traced.

The artwork is not perfectly centred (lines sit 1.5 to 6 px right of the frame's axis). The rebuild centres the name line, descriptor and web address on the axis.

## Typefaces

The images contain no font data. Each face was matched by rendering candidates in Chromium at the artwork's size and measuring overlap with letters cropped from the door sign. Evidence: `compare/fonts-*.png` and `compare/font-scores.md`.

| Use | Match | Weight | Tracking | Confidence |
| --- | --- | --- | --- | --- |
| Wordmark capitals "DR. EMILY" | **Playfair Display** | 545 | +0.013em (word space −0.025em) | **High.** Best of 21 serif families (37 styles): per-letter overlap 0.84, and the only one matching the R, M and E together |
| Name line | **Playfair Display** | 520 | −0.046em (word space +0.053em) | **High** for the family (ball-terminal j and y, a, k, x-height all agree). **Medium** for the exact weight: stems measure between 510 and 530 |
| Descriptor and web address | **Jost**, with its single-storey a (`ss01`) | 385 | +0.114em descriptor, +0.108em web address | **Medium.** Best of 16 sans families at 0.823, but Outfit is a near tie at 0.821. Jost was chosen because its letter widths and x-height fit better; see differences below |
| Body copy (**addition**) | **Jost** | 400 | 0 | Not a match: the signs have no body text. Proposed at 18 px / 1.6 line height (17 px minimum), using Jost's default two-storey a for easier reading |

In the door sign's pixels: wordmark cap height 155.75 px (font size 220 px), name line 102.7 px, descriptor 64.5 px, web address 59.5 px.

Playfair Display defaults to old-style figures. The suite signs use lining figures, so headings set `font-variant-numeric: lining-nums`.

### Font files and licences

| File | Source | Licence |
| --- | --- | --- |
| `fonts/PlayfairDisplay-Variable.woff2`, `fonts/PlayfairDisplay-Italic-Variable.woff2` | Google Fonts latin subset, unmodified, via `@fontsource-variable/playfair-display`. Weights 400–900 | SIL OFL 1.1, `fonts/OFL-PlayfairDisplay.txt` |
| `fonts/Jost-Variable.woff2`, `fonts/Jost-Italic-Variable.woff2` | Subset here from the Google Fonts source with `pyftsubset`, keeping the `ss01` feature that Google's own subset drops. Weights 100–900 | SIL OFL 1.1, `fonts/OFL-Jost.txt` |
| `fonts/src/*.ttf` | Unmodified variable sources from `github.com/google/fonts`, used by the logo build | Same |

Playfair Display declares a Reserved Font Name, which is why its web files are the unmodified Google subsets rather than a custom subset. Jost declares none.

## Logo

All logos are outlined SVG in `logo/`, built by `tools/build_logos.py`. They do not depend on font loading.

| File | Contents | Status |
| --- | --- | --- |
| `logo-full.svg` | Wordmark, rule–sprig–rule, name line, descriptor | brand |
| `logo-wordmark.svg` | Wordmark and rule–sprig–rule, as in the current site header | brand |
| `logo-horizontal.svg` | Sprig beside "DR. EMILY" on one line, for compact headers | addition (new arrangement of brand parts) |
| `mark-sprig.svg` | Sprig alone | brand |
| `sign-office-door.svg` | Full framed door sign including the web address; used for the fidelity check. Since 11 December 2026 it carries the new address, dremilypsych.com, so it differs from the photographed sign (dremilywh.com) in that line. `compare/` still shows the original check. | brand |

Variants of each logo: no suffix (deep green text, sage sprig and rules, as supplied), `-cream` (cream text with sage-300 sprig and rules, for deep green backgrounds), `-mono-green`, `-mono-cream`, and `-mono` (`currentColor`, for inlining). The sprig comes as sage, `-deep`, `-cream` and `-mono`.

**Clear space** is built into every `logo-*.svg`: half the wordmark's cap height on all sides. `mark-sprig*.svg` has an 8% margin.

**Icons** (`icons/`, addition): `favicon.svg`, `favicon-32.png`, `apple-touch-icon-180.png`, and the share image `og-image-1200x630.png`. The favicon sprig drops the midrib slits, which fill in below about 48 px. No `.ico` file is included.

### Browser-tab icon options

The client asked to compare the sprig icon with a monogram. Letters are outlined Playfair Display at the wordmark weight (545), built by `tools/build_icons.py`. Each option has an `.svg`, a `-32.png` and a `-180.png` (touch icon) in `icons/`.

| Option | Cream on deep green | Deep green on cream | At 16 px |
| --- | --- | --- | --- |
| A, leaf sprig | `favicon.svg`, `favicon-32.png`, `apple-touch-icon-180.png` | `icon-a-sprig-on-cream` | Clear, but reads as a generic leaf |
| B, "E" | `icon-b-e-on-green` | `icon-b-e-on-cream` | Crisp |
| C, "DE" | `icon-c-de-on-green` | `icon-c-de-on-cream` | Hairlines start to fill in |
| D, "Dr. E" | `icon-d-dr-e-on-green` | `icon-d-dr-e-on-cream` | Does not hold: about 5 px of letter height |
| E, "E" with sprig | `icon-e-e-sprig-on-green` | `icon-e-e-sprig-on-cream` | Sprig becomes a smudge |

**Recommendation: B, cream on deep green.** It is the only monogram that stays sharp at 16 px, and it reads as "Emily". A is the fallback. `favicon.svg` stays as option A until the client chooses.

### What was adjusted to follow the artwork

- The **sprig** is redrawn as smooth curves fitted to the door sign (five leaves, stem, four stalks, five slits). An automatic trace was tried first and was too lumpy to keep.
- **Wordmark letters** sit at the artwork's measured positions. E, L and Y are widened 5%, 4% and 9%, and the full stop is reduced to 88%, because the artwork's are wider and smaller than Playfair's.
- The **name-line hyphen** is drawn to the artwork's size (shorter and heavier than Playfair's).
- The **descriptor capitals** P, E, T are enlarged 8% (see below), and the bullet is drawn as a 15 px dot because Jost's bullet is far smaller.

These adjustments exist only in the outlined logos. Live text in the same fonts will differ by those amounts.

## Fidelity: differences that remain

`tools/compare.py` renders the rebuilt sign at the artwork's size and overlays it. Images are in `compare/`.

| Element | Overlap | Remaining difference |
| --- | --- | --- |
| Sprig | 0.93 | Edges are smoother than the artwork's soft raster edge |
| Wordmark | 0.86 | Artwork's **Y** has wider arms and its stem sits about 4 px left. The **R** leg ends in a fuller curl. Hairlines are about 0.7 px thicker in the artwork, and its E stem is heavier than its other stems |
| Name line | not meaningful | Letterforms agree. The artwork's spacing is uneven (wider gap after "Emily", "Wojniak" set tighter); the rebuild uses even spacing at the same total width |
| Descriptor, web address | not meaningful | The artwork's **capitals are as tall as its l and h**; Jost's capitals are 8% shorter than its ascenders. The artwork's **t has a small foot**; Jost's is straight. Letter spacing in the artwork wanders by up to 5 px; the rebuild is even |

Overlap scores for thin text are not meaningful: a 2 px shift on a 5 px stroke halves the score. Judge those lines from `compare/pair-*.png` and `side-by-side-office-door.png`.

## Colour

Sampled from the stroke interiors of all five images (medians, antialiased edges excluded).

| Token | Value | Status | Basis |
| --- | --- | --- | --- |
| `green-700` deep green | `#384E31` | brand | Door sign `#384D30`, suite 205 `#384E31`; range across signs `#344A2D`–`#3E5137` |
| `sage-500` sage | `#627B5A` | brand | Between the door sign's rules (`#5E7656`) and sprig (`#697F5F`); range across signs `#506A4A`–`#71856D` |
| `cream-100` cream | `#FEFCF3` | brand | Identical median in four of five signs |

Additions: `green-900/800/600`, `sage-700/400/300/200/100/50`, `cream-200/300/400`, text `ink #192217`, neutrals `stone-700 #46493D` and `stone-600 #595D50`, and `white` for form fields. Optional: a terracotta accent `clay-600 #9A5328` with tint `clay-100 #F3D8C4`.

### Print equivalents (approximate)

No original print values exist, and the client has accepted the web values as the brand colours. These are conversions from them, also in `tokens.json` under `print`. **A printer's proof on the actual stock is the final check.**

| Colour | Web | CMYK, coated (US) | CMYK, coated (Europe) | Pantone Coated candidates to check |
| --- | --- | --- | --- | --- |
| Deep green | `#384E31` | **C78 M52 Y91 K37** (total ink 258%) | C57 M19 Y68 K68 (212%) | 7735 C (nearest; slightly lighter and greener), 350 C (more saturated), 5743 C (more olive) |
| Sage | `#627B5A` | **C64 M37 Y71 K14** (186%) | C50 M16 Y58 K43 (167%) | 5615 C (nearest; noticeably greyer), 5625 C (lighter and greyer), 7742 C (much more vivid) |
| Cream | `#FEFCF3` | Paper colour, or C0 M0 Y5 K0 | Paper colour, or C0 M0 Y5 K0 | None |

- **CMYK method:** ICC conversion from sRGB with LittleCMS, relative colorimetric intent with black point compensation, rounded to whole percentages. US column: `GRACoL2006_Coated1v2.icc` (GRACoL 2006, coated #1 sheet). Europe column: `Coated_Fogra39L_VIGC_300.icc` (FOGRA39L, 300% ink limit), which uses more black and less colour ink. Soft-proofing the rounded builds back through the same profile lands within about ΔE 4 for the deep green and ΔE 2 for the sage. The profiles are not stored in the repository.
- **Pantone:** these are candidates, not matches. No licensed Pantone library was used. They were picked by comparing the web values with published on-screen approximations of each ink, and none is closer than about ΔE 4. The sage has no close single-ink match and is best printed as the CMYK build. Check every candidate against a physical Formula Guide (Coated).
- **Cream** is normally the paper: a warm white or natural stock with nothing printed. Use the light yellow tint only where cream must sit on bright white paper. The profiles give about C1 M1 Y6; yellow alone is cleaner on press.
- For small text and thin rules, a single spot ink prints sharper than a four-colour build.

### Contrast (WCAG 2.2)

Every text/background pair is in `contrast.json`; the brand sheet shows them. The main results:

| Text on background | Ratio | Result |
| --- | --- | --- |
| ink on cream-100 / cream-200 / cream-300 | 15.93 / 14.83 / 13.56 | AAA |
| green-700 on cream-100 / cream-200 / cream-300 | 8.87 / 8.26 / 7.55 | AAA |
| stone-700, stone-600 on cream-100 | 8.95, 6.57 | AAA, AA |
| sage-700 on cream-100 | 6.45 | AA |
| cream-100 on green-700 / green-800 / green-900 | 8.87 / 12.17 / 14.41 | AAA |
| sage-200 on green-700 | 6.02 | AA |
| cream-100 on sage-700 | 6.45 | AA |
| clay-600 on cream-100 | 5.61 | AA |

**Avoid for body-size text:**

- **sage-500 on cream-100: 4.54.** It passes by 0.04, and fails on every darker cream or sage tint (4.22 on cream-200, 3.86 on cream-300, 4.10 on sage-50). Use the brand sage for the sprig, rules and large text; use `sage-700` for sage-toned small text.
- cream-100 on sage-500: 4.54, same caution. Large or bold text only.
- sage-300 on green-700: 4.45. Fine for the sprig and rules, not for small text.
- sage-400, sage-300, sage-200 on any cream: 2.95 and below.
- green-700 or ink on sage-500: 1.95 and 3.50.
- clay-600 on any green: 2.56 and below. On cream-300 it is 4.77; on sage-200 it fails at 3.80.
- stone-600, sage-700 and green-600 on sage-200: 4.38 to 4.46.

## Tokens and motifs

- `tokens.css`: `@font-face` rules and CSS custom properties for colour, semantic aliases, fonts, type styles, type scale, spacing, radii, rule weights, frame and divider.
- `tokens.json`: the same values with an `origin` on each.
- `motifs/motifs.css`: `.brand-divider` with `.brand-sprig`, `.brand-frame`, `.brand-wordmark`, `.brand-name`, `.brand-descriptor`, `.brand-label`, `.brand-sep`.
- `motifs/divider.svg`, `-cream`, `-mono`: the rule–sprig–rule divider at sign proportions.

| Motif | From the signs | Notes |
| --- | --- | --- |
| Rule–sprig–rule divider | Sprig 14.7% of the divider width, gaps 3% each side, rule 3.7% of the sprig's width (6 px on the door sign) | brand |
| Thick frame | Stroke 1.77% of the framed width, set 2.2% in from the edge, square corners | brand. `--thin` and `--inverse` are additions |
| Wide-tracked descriptor | Mixed case, +0.114em | brand |
| Bullet separator | Round dot 0.23em across, centred 0.375em above the baseline | brand. Drawn by `.brand-sep` |
| Wide-tracked capitals | Not on the signs | addition, for navigation, eyebrows and buttons |

The brand is square-cornered throughout, so `--radius-none` is the default.

```html
<link rel="stylesheet" href="brand/tokens.css">
<link rel="stylesheet" href="brand/motifs/motifs.css">

<img src="brand/logo/logo-horizontal.svg" alt="Dr. Emily" height="56">
<div class="brand-divider" role="separator"><span class="brand-sprig"></span></div>
<p class="brand-descriptor">Psychological Evaluations <span class="brand-sep" aria-hidden="true"></span> Therapy</p>
```

## Rebuilding

```
pip install fonttools brotli uharfbuzz skia-pathops pillow numpy
python3 brand/tools/build_tokens.py   # tokens.css, tokens.json, contrast.json
python3 brand/tools/build_logos.py    # logo/, motifs/*.svg, icons/*.svg
(cd brand/tools && python3 build_icons.py)   # icons/icon-*-on-*.svg and PNGs (needs node + playwright)
python3 brand/tools/compare.py        # compare/overlay-*, pair-*, side-by-side (needs node + playwright)
python3 brand/tools/build_sheet.py    # index.html
node brand/tools/render.js brand/index.html brand/brand-sheet.png 1440 900 2 --full
```

The fitted constants (letter positions, sizes, tracking, sprig curves) are at the top of `tools/build_logos.py`. The sprig data URI in `motifs.css` is a copy of `logo/mark-sprig-mono.svg` and must be updated by hand if the sprig changes.

## Open questions for the client

**Client decisions, 9 December 2026:** the browser-tab icon is option A, the leaf sprig (cream on deep green, the existing `favicon.svg`). The one-line horizontal logo is approved. Jost is approved for body text. The terracotta accent is approved in small amounts, for warmth: one or two touches per page, never on green, never as a large area. Questions 5, 6 and 7 below are closed.

Answered so far (relayed by the lead session): the descriptor "Psychological Evaluations • Therapy" is confirmed; Jost is accepted for body text for now; no original files, Pantone or CMYK values exist; the web values are the brand colours going forward. Still open:

1. **Do original design files or font names exist?** If the signs were set in named fonts, or a designer has vector files, those should replace these matches, especially for the sans (Jost and Outfit are nearly tied) and for the Y and R of the wordmark.
2. **Which green is right in print?** The five images range from `#344A2D` to `#3E5137`. A Pantone or CMYK reference from the sign maker, or a photo of an installed sign next to a colour card, would settle it.
3. **Is the lobby sign's heavier, condensed lettering intended**, or is it just a variation? It was treated as variation.
4. **Descriptor wording.** The signs say "Psychological Evaluations • Therapy"; the current site says "Psychological Evaluations • Therapy • Consultation". Which should the logo and site use?
5. **Is the horizontal one-line logo acceptable?** It is a new arrangement for narrow headers.
6. **Is Jost acceptable for body copy**, and is the optional terracotta accent wanted at all?
7. **Favicon.** The proposal is the cream sprig on deep green. Would a "DE" or "E" monogram be preferred?
