# Seasonal header themes

Written for Steve and for whoever looks after the site. Eleven small decorations dress the green header for a few days around a holiday and then take themselves off again. Nothing else on the site changes: the logo, the menu and the buttons stay exactly where they are, and with no theme showing the site is the approved site.

Everything you might want to change is in one file: **`site/src/data/seasons.ts`**.

Contents

1. The switch: turning the themes off or on
2. Changing a date range (three worked examples)
3. Adding or removing a theme
4. How the date is checked
5. Previewing a theme
6. Running the checks
7. What was built, and where it lives
8. What was changed from the design sources
9. Results
10. What was not tested

## 1. The switch

At the top of `site/src/data/seasons.ts`:

```ts
export const enabled = true;
```

- `true`: each theme shows on its own dates.
- `false`: no theme ever shows. Nothing seasonal is built into the site at all: no extra script, no extra files, and every page is byte for byte what it was before the themes existed.

Change the word, then build and deploy as usual. The switch takes effect with that deploy.

There is a second way to switch them off without editing the file: run the build with `SITE_SEASONS=off`.

```bash
SITE_SEASONS=off npm run build
```

That is the same as `false` for that one build. It can only switch them off; it cannot switch them on against the file.

To take just one theme out of service, see section 3.

## 2. Changing a date range

The dates are the table lower down in the same file, one line per theme:

```ts
{ name: 'Christmas', dataSeason: 'christmas', from: '12-04', to: '12-26' },
```

Dates are written month-day with two digits each (`'12-04'` is December 4). Both ends are included. The date that counts is the date in Ohio (Eastern time).

There are three ways to write a range.

| Way | Example | Meaning |
| --- | --- | --- |
| Fixed, the same every year | `from: '12-04', to: '12-26'` | December 4 to December 26. A range may run over New Year: `from: '12-28', to: '01-02'`. |
| Following a holiday that moves | `holiday: 'easter', daysBefore: 7, daysAfter: 0` | The 7 days before Easter Sunday, and Easter Sunday. |
| Fixed start, stopping before a holiday's week | `from: '08-10', endsBefore: 'labor-day-week'` | August 10 up to the day before the Labor Day theme begins. |

The holidays it knows: `'easter'` (Easter Sunday), `'memorial-day'` (the last Monday of May), `'labor-day'` (the first Monday of September), `'thanksgiving'` (the fourth Thursday of November). The site works these out for any year by itself.

**Example 1. Start Christmas on December 1 instead of December 4.** Change one value:

```ts
{ name: 'Christmas', dataSeason: 'christmas', from: '12-01', to: '12-26' },
```

**Example 2. Keep the Thanksgiving theme up through the weekend after.** Thanksgiving is a Thursday, so the Sunday is three days later:

```ts
{ name: 'Thanksgiving', dataSeason: 'thanksgiving', holiday: 'thanksgiving', daysBefore: 7, daysAfter: 3 },
```

**Example 3. Show Valentine's for two weeks instead of one.** Move the first day back:

```ts
{ name: "Valentine's Day", dataSeason: 'valentine', from: '02-01', to: '02-14' },
```

After any change, look at what it gives:

```bash
cd site
npm run seasons:list
```

This prints every theme's first and last day for this year and next (add a year to see another: `npm run seasons:list -- 2030`), and what today's theme is. Then build and deploy as usual.

**Two themes may never claim the same day.** If a change would make two overlap in any year from 2026 to 2040, or names a date that does not exist, the build stops and says so in plain words, for example:

```
src/data/seasons.ts has a problem:
  - "New Year's Day" and "Christmas" would both claim 28 December 2026. No two themes may share a day (checked for 2026 to 2040); move one of them.
Nothing was built. The guide is notes/seasons.md.
```

Nothing is deployed with a mistake in it; fix the line and build again. `npm run seasons:list` shows the same message, so you can check before building.

The words `name` and `dataSeason` are not dates. `name` is only a label for the lists. `dataSeason` is the theme's own name inside the site and must stay as it is.

## 3. Adding or removing a theme

**To take one theme out of service**, delete its line from the table (or put `//` in front of it). Its files stay in the project, unused and not sent to anyone, and putting the line back brings it back.

**To put one back**, add its line again. The eleven names are: `newyear`, `valentine`, `stpatrick`, `easter`, `memorial`, `july4`, `school`, `labor`, `halloween`, `thanksgiving`, `christmas`.

**To add a new theme** takes a designer or developer, because a theme is a drawing:

1. Two files in `site/src/seasons/`, both named after the theme: `<id>.css` (its stylesheet) and `<id>.html` (the markup of its layer). Take any existing pair as the model. The rules every theme follows are in section 7.
2. One line in the table in `site/src/data/seasons.ts`, with `dataSeason: '<id>'` and its dates.
3. `npm run build`, then the checks in section 6 for that theme: `node tools/seasons-check.mjs <id>` and `node tools/seasons-contrast.mjs <id>`.

Nothing else needs editing: the build picks the new files up by name.

**To remove a theme for good**, delete its line and its two files.

## 4. How the date is checked

- The date is checked **in the visitor's browser, each time a page loads**, so a theme arrives and leaves on the right day by itself. No deploy is needed on the day.
- The date used is **today's date in Ohio** (the `America/New_York` time zone), whatever the visitor's own time zone. A theme begins at midnight in Ohio and ends at midnight in Ohio. (If a very old browser cannot tell the time in Ohio, it falls back to the date on the visitor's own device.)
- The check is one small script, about 1.8 KB (about 1 KB as sent), that every page loads in its `<head>`. It works out the date, including Easter and the holidays that move, finds the theme if there is one, and marks the page before anything is drawn. Only then does it ask for that one theme's two files. **A visitor who comes out of season downloads the small script and nothing else.**
- Because the theme is in place before the header is first drawn, there is no flash of a plain header and nothing moves.
- If a visitor's browser has scripts switched off, no theme shows and nothing breaks.
- Nothing is stored and nothing is sent anywhere: no cookie, no tracking.
- Motion follows the rest of the site. With "Motion effects" switched off in the footer, or on a device that asks for reduced motion, each theme shows its still version and nothing moves.
- Halloween is also told which night it is (1 on the first day to 8 on the last), because its moon fills a little each night. That is what `countDays: true` on its line is for.

Someone who leaves a page open past midnight keeps what they had until they load a page again.

## 5. Previewing a theme

Add `?season=` to the address of any page. It works on the live site and on previews, as long as the switch is on. It stores nothing: take it off the address and the page goes back to the date.

| Address | Shows |
| --- | --- |
| `https://www.dremilypsych.com/?season=christmas` | The Christmas theme, whatever the date. Any of the eleven names from section 3 works. |
| `https://www.dremilypsych.com/?season=off` | No theme, even in season. |
| `https://www.dremilypsych.com/?season=2027-10-27` | The site as it will be on that day (here, Halloween on its fourth night). Useful for checking a change to the dates. |
| `https://www.dremilypsych.com/fees/?season=halloween` | Works on every page. `?season=halloween` on its own shows the last night, the full moon. |

The link only affects the page it is on; following a menu link goes back to the date.

## 6. Running the checks

From the `site` folder. Build first (`npm run build`); the browser checks need Chromium and Playwright, as the site's other checks do.

```bash
npm run seasons:list                  # each theme's dates for this year and next, and today's pick
npm run seasons:test                  # the date rules: about 500 checks, a few seconds
node tools/seasons-check.mjs          # every theme in a real browser: about 13 minutes
node tools/seasons-contrast.mjs       # contrast of the menu lettering over every theme: about 20 minutes
node tools/seasons-smooth.mjs         # frames per second with each theme running, and each theme's weight
node tools/seasons-off.mjs            # the switch: builds with it off and compares with the site as it was
```

What each one establishes:

- **`seasons:test`** tests the date rules (every theme's first and last day for 2026 to 2030, the day before and the day after, the range that runs over New Year, midnight in Ohio in winter and summer, that no two themes share a day from 2020 to 2045), and runs the script the browser uses for every single day from 2026 to 2040 to confirm it gives the same answer as the rules. It also feeds the config file each kind of mistake and checks that it is caught.
- **`seasons-check.mjs`** opens each theme at eight widths (1440, 1280, 1100, 1000, 800, 600, 390, 320) on Home, Fees and Services and confirms: no errors, nothing blocked by the security policy, nothing loaded from another site, no sideways scrolling, the logo, menu and buttons in exactly the same place as without a theme (at the top and after scrolling), every link and button still clickable, nothing moving under reduced motion or with "Motion effects" off, the phone menu opening and closing and looking exactly as it does without a theme, the browser understanding every rule of the theme's stylesheet, and the theme in place before the header is first drawn. One theme only: `node tools/seasons-check.mjs easter`. Pictures to look at: add `--shots some-folder`.
- **`seasons-contrast.mjs`** hides the lettering, steps every moving item through its whole path, and measures the least contrast the menu items, "Client Portal" and the Menu button would have against what is behind them, at 58 widths from 320 to 2560, at the top of the page, in the compact header, and with motion reduced. Everything must stay at 4.5 to 1 or better. `--quick` gives a first look in about five minutes.
- **`seasons-off.mjs`** builds the site with the switch off and compares it, file by file, with a build of the site as it was before the themes.

The site's older checks (`npm run check`) compare the pages with the approved preview and are not affected by the themes when run with `?season` absent and out of season; in season, the header's first child is the theme's layer, which those checks do not know about. Run them on a build made with `SITE_SEASONS=off`.

## 7. What was built, and where it lives

```
site/
  src/data/seasons.ts          the switch and the dates: the one file to edit
  src/seasons/
    engine.mjs                 the date rules, the check of the config, and the script the browser runs
    files.ts                   turns the config and the theme files into what the build writes
    <id>.css, <id>.html        each theme: its stylesheet and its layer's markup (eleven pairs)
  src/pages/seasons/[file].ts  writes the files under /seasons/ (nothing, when the switch is off)
  src/layouts/Base.astro       one line: the script tag in the <head> (absent when the switch is off)
  public/_headers              one rule: files under /seasons/ may be kept by browsers for a year
  tools/seasons-*.mjs          the list and the checks
  notes/seasons.md             this guide
```

In the built site the files are `/seasons/season.<hash>.js` (the script that picks the theme) and, for each theme, `/seasons/<id>.<hash>.css` and `/seasons/<id>.<hash>.js`. The hash in each name changes whenever the file's contents change, which is why browsers can safely keep them for a year: a changed date or drawing gets a new name, and the pages (never kept) always name the current files.

The rules every theme follows:

- It is **one layer** (Valentine's has two, side by side), `aria-hidden`, the first thing inside `.header__bar`, absolutely placed, `z-index: -1` (behind the logo, menu and buttons), `pointer-events: none`. It changes no size and no position. `.header__bar` gets `isolation: isolate` while a theme is on.
- Everything hangs off `data-season="<id>"` on `<html>`.
- Motion only under `html.fx`, the site's own motion class, so the footer's "Motion effects" switch and the device's reduced-motion setting both stop it.
- No remote files, no script running while the page is open, no cookies, nothing stored.
- Not shown in print or in forced-colours (high contrast) mode.

Four themes also tint the thin line that grows under a menu item on hover or marks the current page, for their days, in the desktop menu only: St. Patrick's (gold), Valentine's (blush), Back to school (pencil yellow) and Labor Day (a row of stitches). That line's size and place are unchanged. This is part of each design.

## 8. What was changed from the design sources

Each theme's stylesheet and layer were taken from its own design source, and each layer was compared with the one in the combined preview page: all eleven match. The mock-ups showed the header in framed windows (a 1440 desktop and a 390 phone). Each rule written for a frame became the media query its source names for it, and kept its weight in the cascade (the frame's class became `:root`, which weighs the same). What differs from the sources is listed here; in the files each addition is marked "added for the site".

**Mechanical, no change to the look**

| Theme | What |
| --- | --- |
| All | Only the chosen direction of each design is built. Left out: New Year's "A new leaf" confetti, Valentine's sprig-and-heart ornament, St. Patrick's "Gold thread", Easter's row of eggs, Memorial Day's row, Labor Day's "Sunflowers only". |
| All | Colours and drawings that the mock-ups kept on the page root now sit under `data-season`, so nothing exists unless that theme is on. |
| Valentine's, Fourth of July | Class names `season…` became `vseason…` and `jseason…` (Christmas keeps `season…`). |
| Memorial Day | The typing mistake in the petal's first keyframe is corrected (`calc(0 * var(--md-drop))`). |
| Christmas | Its five small drawings (wire, three bulbs, snowflake), which the mock-up made with a script, are written into the stylesheet. 86 bulbs instead of the mock-up's 50, as its own note asks, to reach 2560 wide. |
| Fourth of July, Thanksgiving | 22 shimmering stars instead of 14, and 16 acorns and leaves on the line instead of 11, for the same reason. Beyond 2560 wide the lines carry on without them. |
| Phone rules | `@media (max-width: 30rem)` for New Year's, Memorial Day, Fourth of July, Thanksgiving, Christmas, Back to school; `47.99rem` for St. Patrick's (its source says so); Labor Day's three rules at `68.75rem`, `60rem` and `30rem` as its source marks them; Easter and Halloween came with their media queries written. Thanksgiving's stronger leaves apply "wherever the menu is folded away" (its own words), so up to `68.74rem`. Valentine's `@container` rules became `@media` rules at the same widths. |
| All | Not shown in print or forced colours. Six sources had this rule already; it was added to the other five (Valentine's, St. Patrick's, Easter, Fourth of July, Christmas), and to Memorial Day for forced colours. |
| All | The files as served have their comments and indentation removed. The files in `src/seasons/` keep them. |

**Contrast: four themes changed, so that menu lettering stays at 4.5 to 1**

Measured with `tools/seasons-contrast.mjs` (section 6). Seven themes pass as designed. In four, a drifting item at full strength behind a word took the lettering below 4.5 to 1, as the design sessions had warned. Only the items that can pass behind a word, at the widths where they can, were changed; every other item is as designed.

| Theme | Before: menu items, "Client Portal", Menu button | What was changed | After |
| --- | --- | --- | --- |
| Christmas | 2.31, 1.82, 2.33 | Flakes that can pass behind lettering stop just above it, where they have already faded out: 12 of 23 on desktop widths, 6 where the Menu button shows on a tablet, 4 of the phone's 12. | 8.18, 5.55, 8.18 (the same as no theme) |
| Valentine's Day | 3.77, 2.33, 3.80 | The same for the falling hearts: 7 of 13 on desktop widths, 1 on phones narrower than about 360. | 8.18, 5.55, 8.18 |
| Fourth of July | 2.59, 4.94, 2.53 | A firework is as tall as the header and cannot be kept clear, so the ones that open behind lettering are dimmed there: to 24% behind the cream menu items (3 on desktop, 2 on a tablet, 2 on a phone) and to 10% for the one that can open behind "Client Portal". The others keep their strength (44% to 72%). | 5.33, 5.47, 5.23 |
| Back to school | 4.72, 3.73, 4.58 | Two of the eight falling pencils and books can pass behind "Client Portal" on desktop widths; those two stop just above it. Nothing else changed. | 4.70, 5.55, 4.58 |

The other seven, as designed: New Year's 6.72, 4.57, 6.74; St. Patrick's 6.75, 4.84, 7.22; Easter, Memorial Day and Labor Day 8.18, 5.55, 8.18; Halloween 8.18, 5.53, 7.48; Thanksgiving 5.55, 4.94, 6.85. With no theme the figures are 8.18, 5.55 and 8.18. In the compact header and in the still versions (motion off or reduced) every theme is higher than these; the lowest anywhere is 5.64. The closest calls are New Year's "Client Portal" (4.57) and Back to school's Menu button (4.58), both as designed and both passing.

If Steve would rather have the Fourth of July fireworks at full strength, the alternative is to move them out from behind the menu (left of it and into the right-hand gutter only); that is a design decision and was not taken here.

**Back to school: sizes for the widths in between**

The design shows 1440 and 390. Its ruler is thirteen school years of 5.5rem, which is 1144 px: wider than the header's contents below about 1375 wide, where it ran under the pencil and off the edge. So from 481 wide up, a year is a thirteenth of the room there is between the gutters (leaving a gap before the pencil), up to the designed 5.5rem; the numerals are left out while the Menu button shows (they would sit under the plants); and from 481 to 767 wide the phone's simpler drawing (no small divisions, smaller pencil) is used on the wider ruler. On phones narrower than about 388 the years give way a little so they do not run under the pencil. At 1440 and at 390 it is exactly the design.

**St. Patrick's Day: the gold hover line**

Its source tints the line under a menu item gold "on hover" at every width. In the folded menu (below 1100 wide) the approved site has no such line, and the rule would have added one under the current page's item. It is now applied from 1100 wide only, as Valentine's, Back to school and Labor Day already do with theirs. The folded menu is checked to look exactly as it does without a theme.

**Previewing Halloween**

`?season=halloween` shows the last night (the full moon), since a preview has no date. `?season=2026-10-27` shows a particular night.

## 9. Results (15 December 2026, Chromium)

- **Date rules** (`npm run seasons:test`): 507 checks, all passed. The script the browser runs agreed with the rules on all 5,479 days from 2026 to 2040. No day from 2020 to 2045 has two themes.
- **Browser check** (`tools/seasons-check.mjs`): 11 themes, 8 widths, 3 pages, motion on and reduced: 264 combinations, 5,282 checks, all passed. The header's logo, menu and buttons are in the same place to the hundredth of a pixel with and without each theme, at the top and after scrolling.
- **First paint.** In every theme the stylesheet and the layer are in place before the header is first painted, also on a slowed connection with nothing cached. No layout shift is added (0.0000 with and without a theme once the fonts are cached). On a fast connection first paint moves by a few milliseconds either way. On a very slow one (about 60 KB a second, 300 ms delay) a first visit in season paints about 0.6 to 0.7 seconds later than out of season (5.4 against 4.8 seconds), because the theme's two files are fetched first; later pages have them already.
- **Contrast**: the table in section 8. Everything is at 4.5 to 1 or better.
- **Smoothness** (`tools/seasons-smooth.mjs`): 60 frames a second for every theme at 1440 and 390 wide, with no late frame, at normal speed and with the processor slowed four times. The busiest are Christmas (140 things moving on a desktop) and New Year's (93): the main thread is about 16% busy at normal speed and about 60% slowed four times, against 7% and 22% with no theme.
- **Weight as built**: the script every page loads is 1,770 bytes (1,120 gzipped). A theme's stylesheet and layer together are 10 to 24 KB raw, 2.3 to 4.8 KB gzipped (the heaviest is Back to school at 4.8 KB gzipped; Easter is the largest raw at 23.9 KB). Out of season a page gains the script and a 51-byte tag, nothing else.
- **The switch** (`tools/seasons-off.mjs`): with it off there is no `/seasons/` folder and all 11 pages, and every script, stylesheet, font and image, are byte for byte what they were before the themes. With it on, the only differences are the 23 files under `/seasons/` and the one script tag in each page.

- **The site's older checks** (`npm run check`), run on a build made with `SITE_SEASONS=off`: `motion.mjs` passed; `behaviour.mjs` passed (568 checks, 0 failed; it took about 24 minutes); `dom.mjs` reports 14 differences, `layout.mjs` 24 combinations and `audit.mjs` one failure (links to the newer pages, which that tool does not know). Those three compare with the 0.4.2 preview and report the approved changes made since (the menu's wording, the Services page, the lighter photos). They are not from the themes: the switched-off build is byte for byte the earlier site. They were not run on the switched-on build.
- **Builds**: `npm run build` and `npm run build:launch` both complete, each with the 23 files under `/seasons/`.

## 10. What was not tested

- **Safari and Firefox.** Only Chromium was available. Every theme relies on the separate `translate`, `rotate` and `scale` properties for its motion (Safari 14.1, Firefox 72, Chrome 104 and later) and on `inset`. Nine use `mask` (written with and without the `-webkit-` prefix): all but Easter and Labor Day. Seven use `:is()`. Four draw hairlines with `vector-effect` inside their small pictures (Easter, Memorial Day, Halloween, Christmas). Five use `min()`, and three animate `clip-path` once on arrival (Valentine's, Back to school, Labor Day). In a browser too old for the separate transform properties the drifting items simply do not drift. The script in the `<head>` uses `document.write` to bring the theme's stylesheet in before the first paint; this is the one way that behaves the same in every browser, and Chromium, Safari and Firefox all honour it for a same-site file, but only Chromium was measured. Worth a look on an iPhone and in Firefox before the first season comes round.
- A real phone, a real tablet, and screens wider than 2560.
- The Home page's opening sequence together with each theme was not judged by eye frame by frame; the checks confirm nothing shifts and nothing errors.

**Known, and left alone as asked:** at 320 wide the Menu button runs off the right-hand edge of the screen (with or without a theme), and on the live site the browser console reports that `static.cloudflareinsights.com` is blocked by the security policy (Cloudflare's own analytics script; nothing to do with the themes).
