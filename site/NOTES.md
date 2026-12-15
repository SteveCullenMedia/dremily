# Notes on the production build

Written for Steve and for Dr. Emily's review. This build re-houses the approved preview, version 0.4.2, as real pages. Nothing was redesigned. This file lists what is still open, what could not be carried over exactly, and what was and was not tested.

Contents

1. What differs from 0.4.2, and why
2. Decisions needed before launch
3. Items still "to be confirmed" (for Dr. Emily)
4. Linked pages that are not built
5. What was tested, and the results
6. What was not tested
7. Launch checklist
8. Added since the first launch build (read this first for the current state)
9. Hosting: what is live on Cloudflare (14 December 2026)
10. Dr. Emily's approval (14 December 2026)
11. Seasonal header themes (15 December 2026)

## 1. What differs from 0.4.2, and why

Everything not listed here is the same: the words, the photos, the layout at every width, every motion effect, the reduced-motion behaviour. The checks in section 5 are how that was established.

**Removed, as asked**

- The review bar above the header (the version line, "Highlight items to confirm" and "Motion effects"). Pages start at the header, so everything sits higher by the bar's height (50 px on a desktop, 73 px on a phone).
- With "Highlight items to confirm" gone, the hidden placeholder sections and reviewer notes can no longer be switched on in the browser. They are still in the files, untouched, and listed in section 3.
- The search-summary line in the page head that described the preview.

**Moved**

- The "Motion effects" switch is now the last item of the footer's bottom row, after "Accessibility Statement" (`src/components/MotionToggle.astro`, styled in `src/styles/production.css`). It works exactly as before. On desktop and on a phone it fits into the existing row, so the footer's height is unchanged and only "No cookies. No advertising trackers." moves along to make room. One exception: on a phone whose settings ask for reduced motion, the switch reads "Motion effects are off (your device asks for reduced motion)", as in 0.4.2; that longer line wraps and the footer is 51 px taller.
- In 0.4.2 the switch was the second thing a keyboard reached. Now "Skip to main content" is first and the switch is reached in the footer. Every other step of the keyboard order is unchanged.

**Changed because views became pages**

- Addresses: `#home` is `/`, `#fees` is `/fees/`, `#about-me` is `/about/`, `#media-contributions` is `/media/`. Section anchors keep their names (`/#services`, `/fees/#estimator`, and so on). Links inside a page are still plain `#anchor` links.
- The green sheet between pages. In 0.4.2 it covered a change of view inside one document. Now it rises, the browser loads the next page behind it, and it lifts there (`src/scripts/fx.js` section 10, `src/scripts/fx-boot.js`). It looks the same. If a browser will not keep the small marker that links the two halves (private modes with storage blocked), the next page simply appears without the sheet.
- The opening sequence on Home plays on a fresh visit to the top of Home and on reload, as before. It does not play when Home is reached from another page of the site or with Back, which matches 0.4.2, where moving between views never replayed it.
- "Motion effects" switched off now has to be remembered from page to page, because each page is a new document. The choice is kept in the browser's `sessionStorage` for that tab only (`fx` = `off`), never sent anywhere, and forgotten when the tab is closed. 0.4.2 stored nothing. **This is a small conflict with "nothing is stored"; see decision 2.**
- Home's three "Who is the evaluation for?" cards still open the fee estimator with question 1 answered. The answer now travels in the link (`/fees/?who=child#estimator`) and is removed from the address bar on arrival.
- The current page's own link (the logo on Home, "Fees" on Fees) scrolls to the top without reloading, as it did.
- "Get started" behaves as in 0.4.2: About's own section on About, Home's section from everywhere else. One difference when arriving at Home's section from Fees or Media: the browser also moves keyboard focus to the section (the next Tab goes to its first button). 0.4.2 left focus on the button that was pressed. This is the browser's normal behaviour for a link to a section and is the better of the two for keyboard users; it was left alone.
- On a phone, the header slides away after any jump down the page and comes back on the way up. After arriving on a section from another page it is therefore tucked away, with the section in the same place on the screen as in 0.4.2 (80 px from the top). In 0.4.2 the header was sometimes showing after the same jump, depending on where the reader had been in the previous view.
- `about.css` and `about.js` now load only on About, `media.css` and `media.js` only on Media (0.4.2 loaded everything everywhere). The checks show no effect on any page.

**One defect of 0.4.2 fixed**

- On a phone, on About, pressing "Get started" inside the open menu scrolled the page behind the menu and left the menu open over it. The menu now closes (one line, marked in `src/scripts/site.js`). Say so if you want it put back exactly as it was.

**Added, as asked**

- Per page: title (0.4.2's own), description, canonical address, Open Graph and Twitter card tags, icons. Descriptions use words already on the page: Home keeps 0.4.2's description; Fees uses its opening paragraph; About uses Dr. Emily's opening lines; Media lists its own section headings, because its opening paragraph is still marked "to be confirmed".
- The sharing image is `brand/icons/og-image-1200x630.png` from this repository, unchanged. It shows the address `dremilypsych.com`.
- Structured data (JSON-LD, `src/components/StructuredData.astro`): the practice name, street address, phone number, site address, and service area (Dublin, Ohio; Ohio, from the telehealth notice). Left out on purpose: credentials (one is "to be confirmed"), opening hours, prices, the "January 2027" scheduling line, email, and any link to other profiles.
- `sitemap.xml`, `robots.txt`, a 404 page, `_headers`, `_redirects`, and the noindex flag (README).
- **New words, on the 404 page only** (please approve or reword): "Page not found", "This page isn't here", "The address may have changed, or the link may be out of date.", "Go to the home page".

**Not shipped**

- Three images in `concepts/v0-4-2/img/` that no page uses: `dr-emily-profile.jpg`, `logo-full.svg`, `mark-sprig-mono.svg`.

## 2. Decisions needed before launch

1. **"Not part of this preview."** Eight visible buttons stand in for pages that do not exist (section 4). Pressing one shows the small note "Not part of this preview", exactly as in 0.4.2. That sentence is wrong for a public site, but removing it would leave buttons that do nothing, and writing the pages or new wording was out of scope. It was kept and is flagged here. Before launch each button needs a real page, a new note, or removal.
2. **Remembering "Motion effects: off".** Kept for the tab in `sessionStorage` (section 1). The footer says "No cookies. No advertising trackers.", which stays true, but the future Website Privacy page should mention this one setting. The alternative is to store nothing and have motion come back on every page, which is worse for someone who turned it off.
3. **Words shown to the public that are still marked "to be confirmed"** (section 3, first table). They display as ordinary text. The most visible are "Now scheduling January 2027" (contact bar on every page, and Home's hero), "Licensed School Psychologist" (footer), "I reply within one business day", the cancellation terms and billing codes on Fees, and most of the Media page's descriptive text.
4. **Email domain.** The site will live at `dremilypsych.com`; the pages give `emily@dremilywh.com`, as in 0.4.2. Nothing was changed; noted in case it is not intended.
5. **Home's weight.** Home loads about 1.9 MB on a first visit, of which 1.7 MB is its 11 photographs, exactly as in 0.4.2. Smaller, modern-format copies would cut that by more than half with no visible change, but that alters the image files, so it was not done.

## 3. Items still "to be confirmed"

Generated by `python3 tools/open-items.py` from the files as committed. Nothing in these tables was removed or reworded.

### Shown on the page, marked "to be confirmed"

| File | Line | Words |
| --- | --- | --- |
| `site/src/pages/fees.astro` | 107 | one business day |
| `site/src/pages/fees.astro` | 138 | One follow-up call within 30 days |
| `site/src/pages/fees.astro` | 237 | A report delivered faster than the standard turnaround |
| `site/src/pages/fees.astro` | 260 | Weekly or every other week |
| `site/src/pages/fees.astro` | 261 | brief coordination with your physician or school with your permission |
| `site/src/pages/fees.astro` | 270 | One to three sessions |
| `site/src/pages/fees.astro` | 271 | a written summary of the strategies agreed |
| `site/src/pages/fees.astro` | 279 | Planning call, tailored content and materials for participants. |
| `site/src/pages/fees.astro` | 337 | all major credit and debit cards |
| `site/src/pages/fees.astro` | 339 | 48 hours' |
| `site/src/pages/fees.astro` | 339 | Therapy sessions cancelled with less notice are charged the full session fee. Testing visits cancelled with less notice are charged $250. |
| `site/src/pages/fees.astro` | 364 | 90791 for the intake interview, and 96130 to 96133 and 96136 to 96137 for testing |
| `site/src/pages/fees.astro` | 452 | one business day |
| `site/src/pages/index.astro` | 29 | January 2027 |
| `site/src/pages/index.astro` | 156 | one business day |
| `site/src/pages/index.astro` | 273 | Teens are welcome to join for part or all of the conversation. |
| `site/src/pages/index.astro` | 273 | One follow-up call within 30 days is included. |
| `site/src/pages/index.astro` | 334 | one business day |
| `site/src/pages/index.astro` | 370 | Interviews, feedback sessions and therapy can be either; testing is usually done in person. |
| `site/src/pages/index.astro` | 515 | one business day |
| `site/src/pages/media.astro` | 27 | Alongside my clinical work, I present, do research and teach in the community. These are some of the conversations in psychology, education, mental health and neurodiversity that I've been part of. |
| `site/src/pages/media.astro` | 60 | A published interview about how I came to this work and what I do now. |
| `site/src/pages/media.astro` | 68 | March 5, 2026 |
| `site/src/pages/media.astro` | 72 | A conversation about my path from mental health counseling to a PhD in School Psychology, and about my practice today: evaluations, therapy, and consultation for schools and organizations. |
| `site/src/pages/media.astro` | 110 | page 164 |
| `site/src/pages/media.astro` | 195 | The research used photovoice to center the perspectives of neurodivergent and gender-diverse high school students. |
| `site/src/pages/media.astro` | 241 | View Workshop Details |
| `site/src/pages/media.astro` | 257 | Would a workshop like this one help your community? |
| `site/src/pages/media.astro` | 270 | Planning a talk, a workshop or a training? |
| `site/src/pages/media.astro` | 272 | I work with schools and organizations that want to better support neurodivergent and gender-diverse young people. Email me a little about your audience and what you have in mind, and I'll tell you what I'd suggest. |
| `site/src/pages/media.astro` | 276 | one business day |
| `site/src/components/ContactBar.astro` | 7 | January 2027 |
| `site/src/components/Footer.astro` | 30 | Licensed School Psychologist |

### Hidden placeholder blocks and reviewer notes, still in the files

None of these is visible to visitors. "Hidden block" is the class `only-tbc`; "reviewer note" is the class `slot__note`.

| File | Lines | Kind | What |
| --- | --- | --- | --- |
| `site/src/pages/fees.astro` | 129 | hidden block | (list to be confirmed by Dr. Emily) |
| `site/src/pages/fees.astro` | 398 | hidden block | Links to specific local programs to be chosen by Dr. Emily. |
| `site/src/pages/index.astro` | 396–427 | hidden block | section #videos: Watch |
| `site/src/pages/index.astro` | 430–446 | hidden block | section #media: In the media |
| `site/src/pages/index.astro` | 449–468 | hidden block | section #workshops: Workshops and trainings |
| `site/src/pages/index.astro` | 471–501 | hidden block | section #insights: Read and listen |
| `site/src/pages/media.astro` | 103 | reviewer note | Photo wanted Dr. Emily presenting at, or attending, the ISPA conference in Coimbra. It replaces this plate. |
| `site/src/pages/media.astro` | 111 | hidden block | To confirm The brief says page 163. In the PDF as published today, the abstract is on the page numbered 164 (a |
| `site/src/pages/media.astro` | 125 | reviewer note | Photo wanted Dr. Emily at the NASP 2025 Annual Convention in Seattle (at the podium or with the poster or slid |
| `site/src/pages/media.astro` | 146 | reviewer note | Photo wanted Dr. Emily at the Rising Minds education summit, May 2025. It replaces this plate. Also to confirm |
| `site/src/pages/media.astro` | 185 | reviewer note | Photos wanted Three or four photographs of the exhibition (the wall, a close view of the work, visitors from b |
| `site/src/pages/media.astro` | 196 | hidden block | To confirm The date of the exhibition, the title of the research, what was shown on the wall, and a sentence o |
| `site/src/pages/media.astro` | 212–216 | hidden block | Article title To be supplied Journal To be supplied, once accepted Link To be supplied, once published |
| `site/src/pages/media.astro` | 217 | hidden block | Room kept These three lines appear on the public page only when you send them. Until then the page says "Manus |
| `site/src/pages/media.astro` | 242 | hidden block | To confirm The workshop has taken place, so this link goes to a registration page that may have closed or may  |
| `site/src/pages/media.astro` | 251 | reviewer note | Photo wanted The image sent with the brief (file 04237BB2…JPG) did not reach us. Please send it again, or a ph |
| `site/src/pages/media.astro` | 259 | hidden block | Room for more Further community workshops and outreach are added above this line, each in the same layout as t |
| `site/src/components/Footer.astro` | 27 | hidden block | Psychology Today (profile link to be supplied) |
| `site/src/components/Footer.astro` | 38 | hidden block | Insights |
| `site/src/components/Header.astro` | 22 | hidden block | Videos |
| `site/src/components/Header.astro` | 23 | hidden block | Insights |

Two hidden navigation items ("Videos", "Insights") and one hidden footer item ("Insights") link to hidden sections of Home (`/#videos`, `/#insights`). They cannot be reached by a visitor.

## 4. Linked pages that are not built

**Out of date in part: see section 8.** The footer buttons and Home's two visible buttons listed here have since been given destinations or removed. The hidden ones remain.

These are `<button data-soon>` elements, kept exactly as in 0.4.2. No page was written and no content invented for them.

| File | Line | Button | Visible? |
| --- | --- | --- | --- |
| `site/src/pages/index.astro` | 295 | How it works, step by step | yes |
| `site/src/pages/index.astro` | 371 | See all services | yes |
| `site/src/pages/index.astro` | 411 | Watch | no (inside a hidden block) |
| `site/src/pages/index.astro` | 417 | Watch | no (inside a hidden block) |
| `site/src/pages/index.astro` | 423 | Watch | no (inside a hidden block) |
| `site/src/pages/index.astro` | 488 | Read | no (inside a hidden block) |
| `site/src/pages/index.astro` | 494 | Listen | no (inside a hidden block) |
| `site/src/pages/index.astro` | 498 | All insights | no (inside a hidden block) |
| `site/src/components/Footer.astro` | 27 | Psychology Today (profile link to be supplied) | no (inside a hidden block) |
| `site/src/components/Footer.astro` | 36 | Private Pay | yes |
| `site/src/components/Footer.astro` | 40 | FAQ | yes |
| `site/src/components/Footer.astro` | 41 | Contact | yes |
| `site/src/components/Footer.astro` | 52 | Notice of Privacy Practices | yes |
| `site/src/components/Footer.astro` | 54 | Website Privacy | yes |
| `site/src/components/Footer.astro` | 55 | Accessibility Statement | yes |

Also to supply: the old site's addresses for `public/_redirects`, and the Psychology Today profile link (hidden footer item).

## 5. What was tested, and the results

All in Chromium (headless), on local servers, production served with its `_headers` applied so the Content Security Policy was enforced. Scripts are in `tools/`; README says how to run them.

| Check | Script | Result |
| --- | --- | --- |
| Build | `npm run build` | Clean: 5 pages, no warnings or errors. |
| Markup equals 0.4.2 | `tools/dom.mjs` | With scripts off, each page's content, the header, the footer, the contact bar and the SVG symbols are the same as in 0.4.2, element for element and word for word (links compared after mapping the new addresses back). The only additions are `aria-current` on the current page's link and the switch in the footer. |
| Computed layout | `tools/layout.mjs` | 4 pages x 2 sizes (1440 x 900, 390 x 800) x 3 modes (motion on, switched off, reduced motion) = 24 combinations, all matching. Between 235 and 962 elements per combination, each compared for position, size, type and colour, to within a pixel. The review bar's height is subtracted from 0.4.2. Footer: +0 px everywhere except +51 px on a phone under reduced motion (section 1). Some desktop pages are 1 px shorter overall because the review bar was 50.4 px tall and pixels are whole. |
| Screenshots | `tools/shots.mjs` | Motion off and reduced motion (still pages, full-page pictures, compared section by section with the review bar hidden): every section is identical, pixel for pixel, except the footer's bottom row, where the switch now sits. On Home with motion switched off, two small things keep moving as they do in 0.4.2 (the glow on the changing word, the end of the process line), so those two bands differ by a few pixels depending on the instant of the picture. Motion on: 176 screens compared at the same scroll positions; 131 identical, and the rest differ only in the drifting motes, sprigs and line fields, which are placed at random on every load (checked by eye on the most different screens of each page). |
| Motion set pieces | `tools/motion.mjs` | Each scene visited as a reader would reach it, at both sizes, in both builds; every reading agrees with 0.4.2, 0 console errors. Home: hero headline in 36 letters and its line field moving; office tour pinned and travelling sideways through its 8 frames; all 4 process steps reached and the line drawn to the sprig; Get started fork drawn; closing band lines moving and the phone number rolled into place reading 614.285.7511. Fees: closing band and the same phone number. About: portrait uncovered, deep roots fully grown, the sprig's stem fully grown, watermark drifting. Media: every piece arrives, the route line through the three presentations is drawn, gallery frames at depth, closing band moving. |
| Navigation and behaviour | `tools/behaviour.mjs` | 544 checks over both sizes and all three modes, all passing. Current-page mark on the right item only; "Get started" from every page; Services, Fees, About and Media from every page (through the menu on a phone); logo; the current page's own link; arriving fresh on ten different section addresses; the three "Who is the evaluation for?" cards; the green sheet rising and lifting; the opening sequence playing only on a fresh visit to Home; the switch holding off, and on again, across pages; the switch disabled with its explanation under reduced motion; Back never returning to a page left under the sheet. Landing positions were compared with the same action in 0.4.2 and agree to within 2 px. |
| Links and anchors | `tools/audit.mjs` | Every internal link and `#anchor` resolves; ids are unique; every `aria-labelledby`/`aria-controls` reference resolves. No page loads anything from another site (every request during a full read-through of each page went to the site itself). |
| Head | `tools/audit.mjs` | Every page: title, description, canonical, Open Graph, Twitter card, icons, JSON-LD that parses. The 404 page is `noindex` with no canonical, and an unknown address returns it with status 404. With the flag on: `noindex` on every page and `Disallow: /`. With `SITE_NOINDEX=false`: no robots tag, crawling allowed, sitemap named (checked by building both ways). |
| Headings | `tools/audit.mjs` | Exactly one `<h1>` on every page; heading levels never skip. |
| Sideways scrolling | `tools/audit.mjs` | None at 1440, 1024, 768 or 390, on any page, checked down the whole page. |
| Nothing left invisible | `tools/audit.mjs` | With motion off and under reduced motion, after reading each page to the end, no heading, paragraph, list item, image or link is invisible. With motion on, the only hidden items are the ones Home's scroll scenes hold back in 0.4.2 as well (the same list). |
| Content Security Policy | all of the above | The test server applied `_headers`; no script, style, font or image was blocked and the console showed 0 errors throughout. |

Page weight on a first visit, with every picture loaded (text measured with Brotli, which is what Cloudflare sends):

| Page | Files | On disk | Sent | Of which |
| --- | --- | --- | --- | --- |
| `/` | 23 | 2,062 KB | about 1,865 KB | photos 1,704 KB, fonts 102 KB, CSS 21 KB, scripts 19 KB, HTML 14 KB, logos and icons 6 KB |
| `/fees/` | 12 | 346 KB | about 158 KB | fonts 102 KB, CSS 21 KB, scripts 19 KB, HTML 10 KB, logos and icons 6 KB |
| `/about/` | 16 | 853 KB | about 668 KB | photos 507 KB, fonts 102 KB, CSS 23 KB, scripts 20 KB, HTML 11 KB, logos and icons 6 KB |
| `/media/` | 14 | 359 KB | about 162 KB | fonts 102 KB, CSS 26 KB, scripts 21 KB, HTML 7 KB, logos and icons 6 KB |
| `/404.html` | 12 | 306 KB | about 150 KB | fonts 102 KB, CSS 21 KB, scripts 19 KB, HTML 3 KB, logos and icons 6 KB |

Fonts, CSS and scripts are shared between pages and cached for a year, so a second page costs only its HTML and photos.

**A note on outside services.** Building needs the Astro package from the npm registry and nothing else. Astro can send its makers anonymous usage figures (tool versions, never project content); that is switched off in every `npm run` script here (`ASTRO_TELEMETRY_DISABLED=1`). The first two builds of this session ran before it was switched off, so it cannot be ruled out that those two sent that anonymous report.

## 6. What was not tested

- **Safari and Firefox, on any device.** Only Chromium was available. The sheet between pages, the remembered motion setting and the Back behaviour use standard features (`sessionStorage`, the `pageshow` event), but Safari's handling of Back in particular should be checked by hand: go from Home to Fees, press Back, and confirm Home is not left under the green sheet.
- **Real phones and tablets.** Phone results come from Chromium's 390 x 800 emulation with touch. Real scrolling (rubber-banding, the collapsing address bar), the pinned office tour and the performance of the canvases on an older phone are not covered.
- **A real Cloudflare Pages deployment.** `_headers` and `_redirects` were written to Cloudflare's documented format and the headers were applied by the local test server, but nothing was deployed. Compression, caching and the 404 behaviour should be confirmed on the first preview deployment.
- **Screen readers** (VoiceOver, NVDA, TalkBack). The markup, headings, labels and focus order are 0.4.2's, verified equal; no assistive technology was run.
- **Contrast.** No colours were changed, and the new switch uses the footer's existing cream on deep green; contrast was not re-measured.
- **The links out** (client portal, LinkedIn, the interview, the conference abstracts, the church registration page). They are 0.4.2's, unchanged; they were not opened, in keeping with sending nothing to outside services.
- **Printing**, and browsers with JavaScript switched off beyond confirming that each page's markup is complete without it.
- Widths other than 1440, 1024, 768 and 390 were not individually compared (the stylesheets are 0.4.2's, byte for byte).

## 7. Launch checklist

1. Resolve the decisions in section 2 and Dr. Emily's answers to section 3.
2. Supply the old site's redirects for `public/_redirects`.
3. Build with `SITE_NOINDEX=false` for production only (README). Check that `robots.txt` then allows crawling and names the sitemap.
4. In Cloudflare, leave these off for this site: Web Analytics (automatic script injection), Rocket Loader, Email Address Obfuscation and any "Zaraz"/tag features. They inject third-party or inline scripts, which this site does not allow (the Content Security Policy would block most of them and the console would show errors).
5. Test in Safari and Firefox and on a real phone (section 6).

## 8. Added since the first launch build (14 December 2026)

Sections 1 to 7 describe the first launch build, which re-housed 0.4.2 as five pages. This section lists everything added or changed afterwards, at Steve's request. Each new part has its own notes file with its sources, its new wording for approval, its questions and its test results.

**New pages**

| Address | What it is | Notes |
| --- | --- | --- |
| `/services/` | All eight services in one place, with a chooser by audience. Built from wording already on Home, Fees, About and Media; no prices (it links to Fees). | `notes/services.md` |
| `/contact/` | Three ways to reach Dr. Emily, a usable map drawn from OpenStreetMap data saved in this repository (nothing is loaded from a map company), buttons to open Google Maps or Apple Maps, office photos. | `notes/contact.md` |
| `/privacy-practices/` | The practice's own Notice of Privacy Practices (in effect since 6/11/2025), word for word, with "Last updated: December 14, 2026". An earlier version adapted from a supplied template was replaced the same day. | `notes/legal-pages.md` |
| `/privacy/` | Website Privacy: what the site does and does not do, and a summary of SimplePractice's client portal policy. Last updated December 14, 2026. | `notes/legal-pages.md` |
| `/accessibility/` | Accessibility Statement. | `notes/legal-pages.md` |
| `/stats/` | Private statistics page for Dr. Emily, behind a password set in Cloudflare (`STATS_PASSWORD`). Not linked, not in the sitemap, `noindex`. | `notes/analytics.md` |

**Changes to the pages of the first build**

- **"Now scheduling <month year>"** (contact bar on every page, Home's hero) is no longer fixed text. Before the 15th of a month it names next month; from the 15th it names the month after (Eastern time). It is worked out when the site is built (`src/data/scheduling.ts`) and again in the visitor's browser (`src/scripts/site.js`, section 0), so it stays right between builds. Tested across a year end.
- **Footer links** that were placeholder buttons now go somewhere: Private Pay (`/#private-pay`), Contact, Notice of Privacy Practices, Website Privacy, Accessibility Statement. The footer's FAQ item was removed at Steve's instruction: no FAQ page will be built, and the questions stay where they are on Fees.
- **Home:** "See all services" now leads to `/services/`. "How it works, step by step", which stood under the four steps and led nowhere, was removed at Steve's instruction. No visible button now shows "Not part of this preview"; the remaining `data-soon` buttons are all inside hidden blocks (section 4's table: the Watch, Read, Listen and All insights buttons, and the Psychology Today footer item).
- **Anonymous counting** (`src/scripts/measure.js`, loaded by the layout): page views, visits and presses of the main buttons, as daily totals. No cookies, no identifiers, no IP address or browser details stored; visitors sending Global Privacy Control or Do Not Track are not counted. One marker (`visit` = `1`) is kept in `sessionStorage` for the tab. Details and the deployment steps are in `notes/analytics.md`.
- **Header and footer "Services"** now go to the Services page (`/services/`), at Steve's instruction; in 0.4.2 they went to Home's services section. The header item is marked as the current page there.

**Because of these changes, the comparisons with 0.4.2 in section 5 now differ** in the expected places: the footer (links instead of buttons), the contact bar and hero (the scheduling month is wrapped in its own element), Home's process section (one button fewer) and Home's services block (a link instead of a button). `tools/dom.mjs` and `tools/layout.mjs` will report those; nothing else should differ.

**Decisions in section 2, as they stand now**

1. "Not part of this preview": resolved for every visible button (above).
2. Remembering "Motion effects: off": kept, and described on the Website Privacy page.
3. Unconfirmed wording: still open, except the scheduling line, which is now automatic. The list in section 3 stands.
4. Email domain: still `emily@dremilywh.com`; to be decided later.
5. Home's weight: lighter copies of the photographs are in place on Home, About, Contact and Services (`notes/photos.md`). They are JPEG files, so no browser can be handed a format it cannot show. On ordinary-density screens they save 41 to 81 percent of a page's photo weight; on high-density phones and laptops the saving is small (0 to 10 percent, 31 to 35 percent on Contact at 2x), because the originals are already about the size those screens show and going smaller would soften them. `tools/behaviour.mjs` was updated for the Services page.

**Tested after these changes** (Chromium only, as before)

- Build: clean, 11 pages.
- `npm run stats:test`: 96 checks passed, 0 failed (run twice, the second time with the Services page added).
- Each new page at 1440 and 390 wide, reduced motion and motion on: one `<h1>`, no sideways scroll, 0 console errors, nothing requested from another site; screenshots read by eye.
- Notice of Privacy Practices compared word by word with the practice's PDF (`tools/check-notice.py`): only the differences listed in `notes/legal-pages.md`.
- The scheduling month for 7 dates in 2 browser time zones.

Not tested, in addition to section 6: the map and the Services chooser on real phones; the statistics page and counting on a real Cloudflare deployment (they were run against a local copy of Cloudflare's runtime); print of the notice in its present form.

**Added to the launch checklist (section 7)**

6. Create the Cloudflare Pages project and the D1 database, run `migrations/0001_counts.sql`, put the database id in `wrangler.toml`, and set `STATS_PASSWORD` (steps in `notes/analytics.md`).
7. Redirect the old site, `dremilywh.com`: its home page to the new site, and its `/sign-in` and `/request…` addresses to the client portal at `emily-wojniak-heselton.clientsecure.me`. Keep the domain's Google Workspace mail records untouched. In SimplePractice, turn off the custom domain so the portal answers at its own address.
8. Have the Notice of Privacy Practices reviewed (`notes/legal-pages.md`, section 3).
9. Dr. Emily to confirm the map pin and the items in the notes files.

## 9. Hosting: what is live on Cloudflare (14 December 2026)

Recorded from the hosting session's hand-back at 12:55 pm Eastern on 14 December 2026, and checked from outside the same hour. From here on, hosting changes are logged in `notes/hosting-log.md` by the site operations session; this section is the starting state.

**The label change that went live with it.** At Dr. Emily's request the menu item "How It Works" now reads "How Evaluations Work", in the header, the footer menu and the link at the foot of the Services page. The link still goes to the same section of Home.

**What is live**

| Item | State |
|---|---|
| Address | `https://www.dremilypsych.com/`. The bare domain redirects to it with a 301, keeping the path and query. |
| Build | Commit `42662f5` of `claude/compassionate-einstein-cmyg6i`, built with `npm ci` and `npm run build`, deployed from `site/` with `functions/`. |
| Search engines | Still shut out: `noindex` on every page and `robots.txt` says `Disallow: /`. Launch needs a build with `SITE_NOINDEX=false`. |
| Cloudflare account | "Dr. Emily Psychology", account id `addfd13650281d2f728d690ddf4f252e`. Separate from every other project of Steve's. |
| Pages project | `dremilypsych` (also answers at `dremilypsych.pages.dev`). |
| Statistics database | D1 `dremily-stats`, id `980b393a-085d-4bb0-a54c-2510acdb8843`, migration 0001 applied, bound as `DB`. Empty after the test row was removed. |
| Stats password | `STATS_PASSWORD` is set as a production secret. Steve holds it. It is never written in the repository. |
| DNS for `dremilypsych.com` | Nameservers `piper.ns.cloudflare.com` and `yoxall.ns.cloudflare.com`. `www` and `@` are proxied CNAMEs to `dremilypsych.pages.dev`. The Namecheap email-forwarding MX and SPF records are untouched. |
| Zone settings | Rocket Loader off, Email Obfuscation off, Web Analytics not set up, Zaraz with no tools, Always Use HTTPS on. |

`wrangler.toml` now carries the real project name and database id. Before this, a deploy from the repository would have lost the database binding.

**Checked from outside by the coordinator**: Home and Services answer 200; a made-up address 404; the bare domain redirects with path and query kept; `/stats/` answers 401 without a password; `POST /api/m` answers 204; the `Content-Security-Policy` and `Strict-Transport-Security` headers are present; no Cloudflare script is added to the page; the new menu label is on the page. The hosting session's own review passed 9 public checks, with one thing to watch: 3 of about 600 requests for photos under `/img/w/` answered 500 once and 200 on every retry.

**`dremilywh.com` (the current site and Dr. Emily's email): not changed.** It has been added to the same Cloudflare account, but its nameservers are still Namecheap's, so nothing there is in effect. Its SimplePractice website records are set to "DNS only", and its Google Workspace mail records (MX, SPF, DKIM, DMARC) were copied across intact.

**Still open before public launch**

1. Dr. Emily's answers: lawyer review of the privacy notice, licence title, cancellation terms, map pin, the wording table, office details (section 3 and the notes files).
2. A launch build with `SITE_NOINDEX=false` for production only; then confirm `robots.txt` allows crawling and lists the sitemap.
3. The `dremilywh.com` cut-over: redirects for the old addresses (home page to the new site; `/sign-in` and `/request…` to `emily-wojniak-heselton.clientsecure.me`), the custom domain turned off in SimplePractice, the nameservers switched at Namecheap, and the Google Workspace mail records kept exactly as they are.
4. Recommended in `notes/analytics.md`, not done: a rate-limiting rule on `/api/m`, and optionally Cloudflare Access in front of `/stats/*`.
5. After launch: new website address on the Google Business Profile and Psychology Today; the email address decision.

## 10. Dr. Emily's approval (14 December 2026)

Steve reported on 14 December 2026 that Dr. Emily has reviewed the site at `https://www.dremilypsych.com/` and approved everything. Her one requested change, the menu label "How Evaluations Work", was already live when she reviewed.

**What this settles**

- The wording shown on the pages, including every phrase in the first table of section 3 ("to be confirmed"). Those phrases were always displayed as ordinary text, and she has approved the pages as displayed. The markers stay in the source files only as a record; nothing was edited because of the approval.
- Decision 3 in section 2, and item 1 of "Still open before public launch" in section 9, as far as the pages are concerned.
- The Notice of Privacy Practices as published: it is the practice's own notice, and she has approved it on the new site.

**What it does not change**

- Nothing hidden was switched on. The hidden blocks and reviewer notes in the second table of section 3 (Videos, Insights, the Psychology Today link, photos wanted on the Media page) stay hidden until the material arrives.
- Sentences left out of the Services page because they were unconfirmed (`notes/services.md`) stay out unless Steve asks for them.
- The questions for a lawyer in `notes/legal-pages.md`, section 3, and the questions about the office on the Accessibility page remain as suggestions for later. They no longer hold up launch.

**What is left before public launch is technical only** (section 9): the launch build with `SITE_NOINDEX=false`, on Steve's word, and the `dremilywh.com` cut-over, planned in `notes/cutover-plan.md` on the `claude/site-operations` branch.

## 11. Seasonal header themes (15 December 2026)

Asked for by Steve: "build all the themes into the website and turn them on", with the dates as the trigger, a switch, and an easy way to change the date ranges. The full guide is `notes/seasons.md`; this is the short version.

**What it is.** Eleven decorations for the green header, each from its own approved design: New Year's Day, Valentine's Day, St. Patrick's Day, Easter, Memorial Day, Fourth of July, Back to school, Labor Day, Halloween, Thanksgiving, Christmas. Each is one layer behind the logo, the menu and the buttons. Nothing in the header moves or changes size, nothing sits on top of anything, and screen readers skip it. No two themes share a day.

**What decides.** The date in Ohio (Eastern time), checked in the visitor's browser each time a page loads, by one small script in the page's `<head>` (about 1 KB as sent). In season it fetches that one theme's stylesheet and layer before the header is first drawn; out of season it fetches nothing. With scripts off no theme shows.

**The one file to edit** is `src/data/seasons.ts`: `enabled` (the master switch) and the table of dates. The build checks the file and stops with a plain message if a date does not exist or two themes would share a day. `npm run seasons:list` prints the dates it gives. A build run with `SITE_SEASONS=off` has the switch off without editing the file.

**With the switch off** the site is built exactly as it was before the themes: no extra script, no `/seasons/` files, and every page byte for byte the same (`node tools/seasons-off.mjs` checks this against a build of the earlier site). The one trace is a cache rule for `/seasons/` in `_headers`, which matches nothing.

**Preview.** `?season=christmas` on any page shows that theme whatever the date; `?season=off` shows none; `?season=2027-10-27` shows the site as on that day. Nothing is stored.

**Motion.** Each theme moves only under the site's own motion class, so the footer's "Motion effects" switch and a device's reduced-motion setting both stop it, and the still version shows.

**What differs from the design sources**, and what was and was not tested, is in `notes/seasons.md`, sections 8 to 10. In short: four themes had drifting items that would have taken menu lettering below 4.5 to 1 contrast, and those items now stop or dim before they reach a word; Back to school's ruler was given sizes for the widths between a phone and a desktop, which its design did not show; and only Chromium was available, so Safari and Firefox are untested.

**The older checks.** `npm run check` compares each page with the 0.4.2 preview, which has no themes. Run it on a build made with `SITE_SEASONS=off`, or out of season.
