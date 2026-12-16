# Site statistics: how the website is measured

Written for Steve, for whoever holds the Cloudflare account, and for Dr. Emily's reference.

The site counts a few things for the practice's own use and shows them on one private page, `/stats/`. It uses no analytics product and sends nothing to any other company. The site's promise, "No cookies. No advertising trackers", stays true.

Contents

1. How it works
2. What is counted
3. Exactly what is stored, and what never is
4. The statistics page
5. Deployment steps (for the Cloudflare account holder)
6. How Dr. Emily opens the page
7. Limits
8. Testing, and what could not be tested
9. Files

## 1. How it works

- A small script, `src/scripts/measure.js` (about 6 KB, no dependencies), is loaded on every page after everything else (`async`, last in the page). It changes nothing on the page and attaches nothing to any button: it listens once, at the top of the document, for presses on links, and watches the fee estimator's form from outside. `site.js`, `fx.js` and the pages' markup are untouched.
- When something countable happens, the script sends a tiny message (at most about 60 bytes, for example `{"e":"consult","w":"footer","p":"/fees/"}`) to the site's own address, `POST /api/m`, with `navigator.sendBeacon` (or `fetch` with `keepalive` where that is missing). Nothing is sent to any other site; the Content Security Policy (`connect-src 'self'`) would block it anyway.
- `/api/m` is a Cloudflare Pages Function (`functions/api/m.js`). It checks the message against fixed lists, works out the day, the approximate place and the device type, and adds one to a daily total in a Cloudflare D1 database. It always answers `204` with no body.
- `/stats/` reads those totals through `/stats/data` (the same function as `/api/stats`) and draws them.

If the script, the function or the database fails, nothing a visitor can see changes. The script is wrapped so that it can only fail silently.

## 2. What is counted

| Counted as | When |
| --- | --- |
| Page view | A page is opened (also when Back returns to a page the browser kept). An address that is not a page is counted as "/404". |
| Visit | The first page view in a browser tab. See "visits, not people" below. |
| Consultation request | A press on any link to the SimplePractice request pages (`…clientsecure.me/request…`): "Request a free 15-minute consultation", "Meet with Dr. Emily", "Schedule a consultation". |
| Email | A press on any `mailto:` link ("Email me", the address in the footer, and so on). |
| Phone | A press on any `tel:` link. |
| Client Portal | A press on any link to `…clientsecure.me/sign-in`. |
| Get started | A press on a "Get started" button (header, menu) or any link to a `#get-started` section. |
| Map | A press on a Google Maps or Apple Maps link (the Contact page). |
| LinkedIn | A press on any link to linkedin.com. |
| Other outside link | A press on any other link that leaves the site. Only the domain it leads to is kept (for example `cms.gov`). |
| Estimator opened from Home | A press on one of Home's three "Who is the evaluation for?" cards. Which card is not recorded. |
| Estimator started | The first time, in a page view, that someone answers one of the estimator's questions. |
| Estimator result | The first time, in a page view, that the estimator shows a range or a quote after being started. |

Every button press also records where on the page the button sits, worked out from the page's structure: header, menu (the phone menu), hero (a page's opening section), contact bar (the bar along the bottom), Get started cards, estimator, closing band, footer, or "body" for anywhere else.

**Visits, not people.** To tell the first page of a visit from the pages after it, the script sets a marker in the browser's `sessionStorage` (`visit` = `1`). It is not a cookie, it holds no identifier, it is never sent anywhere, and the browser deletes it when the tab is closed. The site therefore cannot tell whether two visits are the same person, and the statistics page says so. If a browser blocks `sessionStorage`, a page reached from outside the site is treated as the start of a visit.

**Not counted at all:**

- Browsers that send Global Privacy Control or Do Not Track. The script does nothing for them (it does not even set the marker), and the server drops such a message if one arrives.
- Obvious robots: search-engine crawlers, link previewers, monitoring tools, headless and automated browsers. Checked in the script (`navigator.webdriver`) and on the server (the user-agent, which is read for this and then discarded).
- The statistics page itself.

**Pages loaded in the background are not counted.** Browsers can load a page before anyone opens it (Safari's top-hit preload, Chrome's prerender). The script waits until the page is actually shown (`document.visibilityState` is `visible`, and not prerendering) and then counts the load once. Before this change a preload and the real open could each count as a visit, so one load added 2 visits.

**Opting a device out.** The practice's own devices can stop being counted: open the site once with `?nostats=1` on the end of any address (for example `https://www.dremilypsych.com/?nostats=1`). That keeps one flag, `nostats`, in the browser's `localStorage` on that device only; it is never sent anywhere and holds no identifier. `?nostats=0` turns counting back on. Clearing the browser's site data also removes the flag.

## 3. Exactly what is stored, and what never is

One table, `counts` (`migrations/0001_counts.sql`). A row is a counter, not an event: "on this day, this happened *n* times, with these attributes".

| Column | Holds | Example |
| --- | --- | --- |
| `day` | The date, Eastern time. No clock time. | `2026-12-14` |
| `event` | What happened (the list in section 2). | `consult` |
| `page` | Which page, from a fixed list. No query string. | `/fees/` |
| `placement` | Where on the page, from a fixed list. Empty for page views and visits. | `footer` |
| `target` | For "other outside link" only: the domain linked to. | `cms.gov` |
| `ref` | For visits only: the referring site's domain, or `direct`. | `google.com` |
| `country`, `region`, `city` | The approximate place Cloudflare gives for the request. | `US`, `Ohio`, `Dublin` |
| `device` | `phone`, `tablet` or `computer`. | `phone` |
| `n` | How many times. | `3` |

Never stored, anywhere:

- IP addresses. Cloudflare uses the address to work out the approximate place; the function reads only the country, region and city, and never the address, postcode, coordinates or network name.
- The user-agent. It is read to choose phone, tablet or computer and to drop robots, then discarded.
- Cookies, `localStorage`, or any visitor, session or device identifier. There is none to store.
- Full referring addresses, search words and query strings. Only the referring site's domain is kept, and only on the visit's first page.
- Anything a visitor types, and any of the fee estimator's answers (who the evaluation is for, or which concerns).
- A timestamp, or a row per event. The same thing happening twice on the same day adds one to the same row.

What the server accepts is fixed in `functions/_lib/shared.js`: twelve event names, nine page addresses, nine placements. A message with anything else is ignored. A message over 300 bytes, one that is not from a page of this site (the `Origin` must be the site's own), or one that is not JSON is ignored. Domains (`ref`, `target`) must be bare domain names of at most 60 characters. Extra fields are ignored. The answer is `204` in every case, so it says nothing about what was counted.

**For the privacy page.** Three points go slightly further than the agreed principles, all in the more private direction: the referring domain is kept on visits only (not on page views or button presses); the page address of a missing page is kept as "/404", not as what was typed; and nothing at all is set in the browser for visitors who send Global Privacy Control or Do Not Track. One point the privacy page should mention plainly: the `sessionStorage` marker `visit`, alongside the existing `fx` setting for motion.

## 4. The statistics page

`/stats/` (`src/pages/stats.astro`, `src/styles/stats.css`, `src/scripts/stats.js`). The site's own header, type and colours; no contact bar, no motion.

- A choice of period: the last 7 days, 30 days, 90 days or 12 months, each compared with the period just before it. Days are Eastern time.
- Headline numbers: Visits; Page views; Consultation requests started; "Email me" presses; Phone taps; Client Portal opens; Fee estimator used (started, and how many reached a result).
- Visits over time (by day, week or month depending on the period), most-read pages, where visits come from, where visitors are (Ohio cities, then states, then countries), each button by placement, the estimator's steps, phone/tablet/computer, and other links followed.
- Notes beside the numbers: visits are not people; a press is not a booking; privacy-minded browsers are not counted; nothing identifies anyone.
- The chart is drawn by the page's own script (SVG, no libraries). It has a text summary for screen readers and a "Show these numbers as a table" control; every list is a real table with a bar under each name. Everything works by keyboard; colours meet WCAG 2.2 AA contrast; nothing depends on colour alone.
- With no data, each section says so in words.

**Privacy of the page itself.** `/stats/` and its data are behind HTTP Basic Auth in the Functions layer (`functions/stats/_middleware.js`, `functions/api/stats.js`, shared code in `functions/_lib/shared.js`). The password is the secret `STATS_PASSWORD`, which is not in the repository. If the secret is not set, every request is refused (503), whatever is sent. Responses always carry `Cache-Control: no-store` and `X-Robots-Tag: noindex`; the page also carries a `noindex` tag, is not in the sitemap or `robots.txt`, and is not linked from any page. The page's stylesheet and script are ordinary public files; they contain no data.

**A stronger alternative: Cloudflare Access.** Basic Auth is one shared password with no lockout. Cloudflare Access (Zero Trust; free for a few users) puts a sign-in in front of `/stats/*` and `/api/stats*` that emails a one-time code to named addresses (Dr. Emily's and Steve's), with a log of who signed in. It is switched on in the Cloudflare dashboard and needs no change to the code. If it is used, keep `STATS_PASSWORD` set as a second lock, or ask for the Basic Auth check to be removed.

## 5. Deployment steps (for the Cloudflare account holder)

Steps 1 to 5 were done on 14 December 2026 by the hosting session (project `dremilypsych`, database id now in `wrangler.toml`, password set by Steve; see `NOTES.md`, section 9). The steps stay here as the record of how. The build itself was made and tested without any Cloudflare account. Commands run from `site/`, with `wrangler` logged in to the account that owns the Pages project (`npx wrangler login`). Each step can also be done in the dashboard.

1. **Create the database.** `npx wrangler d1 create dremily-stats`. It prints a `database_id`.
2. **Put the id in `wrangler.toml`,** replacing the placeholder `00000000-0000-0000-0000-000000000000`, and commit. Important: once `wrangler.toml` is in the repository with `pages_build_output_dir`, Cloudflare Pages takes its bindings from that file, so the placeholder must be replaced before the first deployment. Check that the project name (`name = "dremily-site"`) matches the Pages project, or change it. (Alternative: delete the `[[d1_databases]]` block and add the binding in the dashboard instead: Pages project, Settings, Bindings, D1 database, variable name `DB`.)
3. **Create the table.** `npx wrangler d1 migrations apply dremily-stats --remote`.
4. **Set the password.** `npx wrangler pages secret put STATS_PASSWORD --project-name <project>`, or in the dashboard: Pages project, Settings, Variables and Secrets, add `STATS_PASSWORD` as a secret (encrypted) for Production. Use a long random password (20 characters or more) and give it to Dr. Emily by a private route. Set a different one, or none, for Preview deployments; with none, previews refuse `/stats/`.
5. **Deploy** as usual (root directory `site`, build command `npm run build`, output `dist`). Pages picks up the `functions/` folder next to `dist` by itself. After deploying, check: `/stats/` asks for a password; `/api/stats` without one answers 401; a visit to Home in an ordinary browser shows up on `/stats/` within seconds.
6. **Recommended: a rate-limit rule.** Security, WAF, Rate limiting rules: for `URI Path equals /api/m`, block an IP address for 10 seconds after about 30 requests in 10 seconds (the free plan allows one such rule). A real visitor sends a handful of requests per page. Optionally a second rule, on paid plans, for `/stats/*` and `/api/stats*` (for example 10 requests a minute) to slow password guessing; Cloudflare Access (section 4) removes that concern altogether.
7. **Optional: Cloudflare Access** for `/stats/*` and `/api/stats*` (section 4).
8. **Optional: remove old numbers.** Totals are kept until deleted. To keep, say, 25 months: `npx wrangler d1 execute dremily-stats --remote --command "DELETE FROM counts WHERE day < date('now', '-25 months')"`, by hand once a year or on a schedule.

Costs: at this site's size everything stays inside Cloudflare's free allowances (Pages Functions: 100,000 requests a day; D1: 100,000 row writes a day, 5 GB). Functions run only for `/api/*` and `/stats/*`, not for ordinary pages.

Local testing uses `wrangler` (a development dependency only, with its usage reporting switched off by `WRANGLER_SEND_METRICS=false` in the npm scripts):

```bash
npm run build
npm run stats:test              # the end-to-end check (section 8)
npm run stats:dev               # the site with counting, at http://127.0.0.1:8788 (password "local-only")
npm run stats:dev -- --sample   # the same, with made-up sample numbers on the statistics page
```

## 6. How Dr. Emily opens the page

1. Go to `https://www.dremilypsych.com/stats/` (worth saving as a bookmark; the page is not linked from the site).
2. The browser asks for a user name and password. The user name can be anything (for example `dremily`); the password is the one Steve provides. The browser can remember it.
3. Choose a period at the top. The numbers refresh each time the page is opened or the period is changed.

The page works on a phone. To keep a copy, print the page or save it as a PDF; the tables print as shown.

## 7. Limits

- **Visits are not people,** and there is no way to follow one visitor from a search to a consultation request. That is deliberate.
- **A press is not a booking.** What happens inside SimplePractice, or in someone's email or phone app, is invisible to the site.
- **Real numbers are somewhat higher.** Browsers with Global Privacy Control or Do Not Track (Brave and DuckDuckGo by default, Firefox when set) are not counted, and some ad blockers may block the request.
- **Sources are incomplete.** Many apps and some sites send no referring address; those visits count as "No referring site". Sources are attached to the visit's first page only, so the page cannot say "people from Psychology Today pressed the consultation button".
- **Places are approximate.** They are Cloudflare's guess from the network. Phones on mobile data and people on a VPN often appear in another city or state.
- **Devices.** Recent iPads describe themselves as Mac computers and are counted as computers.
- **Robots.** Well-behaved robots are dropped. One that pretends to be an ordinary browser and runs scripts would be counted; the rate-limit rule limits the damage. Someone determined could post made-up counts to `/api/m` from a script that imitates a browser; they could inflate totals but could not read anything or store anything outside the fixed lists.
- **Small numbers.** On a quiet day a row may describe a single visit ("one visit from Powell, Ohio, on a phone, from Google"). It still holds nothing that identifies a person, but it is the reason the statistics page and its data are private.
- **Basic Auth** is one shared password, sent with each request over HTTPS; there is no sign-out button (closing the browser forgets it unless it was saved) and no lockout after wrong guesses. Cloudflare Access is the stronger choice.
- **If the Functions are not deployed** (for example `dist/` uploaded by itself), counting silently does nothing, each page logs one failed request in the browser's developer console, and `/stats/` shows the page shell with a message and no numbers.

## 8. Testing, and what could not be tested

`npm run stats:test` (`tools/stats-e2e.mjs`) runs the built site in the local Cloudflare Pages emulation with a fresh local D1 database and drives the real pages in Chromium. After every step it compares the database with exactly what should have changed. 96 checks, all passing at the time of writing:

- Desktop (1440 x 900), phone (390 x 800) and tablet: page views, visits and sources; every kind of button in every placement (header, phone menu, hero, contact bar, Get started cards, middle of the page, estimator, closing band, footer) on Home, Fees, About and Media; middle-clicks; reloads; a missing page.
- The estimator: opened from Home's cards, started, result; further answers and "Start over" add nothing; no message ever contains an answer.
- Global Privacy Control and Do Not Track: no request is made and nothing is set in the browser; the server also drops such messages.
- Twenty kinds of bad message sent straight to `/api/m` (unknown names, a query string, not JSON, 10,000 bytes, another site's origin, robots, and so on): all answered with the same silent 204, none stored.
- The whole database dumped and searched: no IP address, user-agent, query string, address, search words, identifier, clock time or estimator answer; only the columns in section 3.
- `/stats/`, `/api/stats` and `/stats/data`: refused without the password, with a wrong one, and (503) when the secret is not set; `no-store` and `noindex` on every answer; not in the sitemap, `robots.txt` or Home.
- The pages with `/api/m` missing, refusing connections, and answering 500: they load and work, with no script errors.

Also checked by hand: Home and Fees at 1440 x 900 and 390 x 800, before and after adding the script, are pixel-identical (top of page and full page), with the same page height and no added layout shift; no console errors with the Content Security Policy applied; the statistics page with sample numbers and with none, at both sizes, and by keyboard.

**Not tested, because it needs a real Cloudflare deployment:**

- The real D1 database, the real secret, and the dashboard steps in section 5.
- Cloudflare's real place data. Locally the emulator supplies one fixed place; the function was also called directly with a made-up Cloudflare record to check what it keeps.
- The browser's own password prompt for `/stats/` (the test supplies the password directly), and how Safari and Firefox remember it. The page asks for its data at `/stats/data`, under the same address as the page, so that browsers reuse the password without asking twice.
- Real browsers other than Chromium, real phones, ad blockers, and how many real visitors send Global Privacy Control.
- Rate limiting and Cloudflare Access (dashboard settings).
- Screen readers: the markup follows the usual patterns (real tables, labelled regions, a status line), but it was not listened to in VoiceOver or NVDA.

## 9. Files

```
site/
  wrangler.toml                  Pages configuration: output folder, the D1 binding (placeholder id)
  migrations/0001_counts.sql     the one table
  functions/
    _lib/shared.js               the fixed lists, day and device helpers, the password check
    api/m.js                     POST /api/m: the counter
    api/stats.js                 GET /api/stats: the totals, as JSON (private)
    stats/_middleware.js         the password in front of everything under /stats/
    stats/data.js                GET /stats/data: the same totals, for the page
  src/scripts/measure.js         the script on every page
  src/pages/stats.astro, src/styles/stats.css, src/scripts/stats.js     the statistics page
  src/layouts/Base.astro         two added lines: the import and the script tag for measure.js
  tools/stats-lib.mjs            starts the local emulation, runs SQL against the local database
  tools/stats-e2e.mjs            the end-to-end check (npm run stats:test)
  tools/stats-dev.mjs            the site with counting, locally (npm run stats:dev)
  tools/stats-seed.mjs           made-up sample numbers for the local database only
  .gitignore                     two added lines: .wrangler/ and .dev.vars (local state and local secrets)
```
