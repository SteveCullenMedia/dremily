# Concept C: Warm Editorial

A magazine-style profile of Emily that then guides each visitor. One `index.html` with two views, `#home` and `#fees`. Hand-written HTML, CSS and plain JavaScript; nothing is loaded from outside this folder.

Open `index.html` directly, or look at `screenshots/`: `home-desktop.jpg`, `fees-desktop.jpg` (1440 px wide, full page), `home-mobile.jpg`, `fees-mobile.jpg` (390 px, full page), and `hero-desktop.jpg`, `hero-mobile.jpg` (first screen only). All show the default view, as the public would see it at launch.

**Two modes.** With "Highlight items to confirm" off, the page is the launch site: no "to come" notes, no empty sections. With it on, the client-review layer appears: every unconfirmed fact is highlighted, the notes for each photo and video slot show, and the sections held back from launch (Insights and Media, the biography box, the Medicare line, the Psychology Today link, the unconfirmed credential wording) become visible.

## The idea

- **First screen.** A tall portrait slot sits on a sage colour block, half on and half off it. At launch the slot holds the real office with Emily's name on a sign-framed card (see "Launching before the photo shoot"). Beside it: "Hello, I'm Emily. Who can I help you *understand?*" and three large choices, My child, My teen, Myself, with the quiet therapy link beneath. The keyword line is inside the `<h1>` as a small tracked-capitals line.
- **Routing.** Choosing one scrolls to the matching card in "Who I see", marks it "Your choice", and pre-selects the first question of the fee estimator on the Fees view. The choice is held in memory only; nothing is stored.
- **Layout.** Portrait-and-colour splits (hero, Private pay), pull quotes taken from Emily's own copy, drop caps on the two frustration-first paragraphs and on the About lead, roman-numeral markers, a "Meet Emily" sidebar holding the video slot, and Watch / Listen / Read cards.
- **Type.** Playfair Display headlines at reading sizes with one italic phrase each; Jost body at 18 px (17 px on phones); small wide-tracked capitals as section markers.
- **The sprig** is the signature: it grows in beside every section label, is the bullet in the service, inclusion and "other routes" lists, sits in the routing buttons, the dividers of the closing bands and the portrait placeholders, and is a faint watermark in the estimator result.
- **Calls to action.** "Meet with Dr. Emily" with "A free 15-minute consultation" as its second line, everywhere. "Email Emily" carries the address as its second line, so the address is always visible next to the link. "Client Portal" is in the header and footer.

## Signature feature: the fee estimator (`#estimator`)

Built from `content/concepts/fees.md` section 13.

- Two questions: real radio buttons for "Who is the evaluation for?" and real checkboxes for "What are you hoping to understand?", each inside a `fieldset` with a `legend`. Fully keyboard operable (Tab, arrow keys, Space).
- The result updates as soon as both questions have an answer. It is an `aria-live="polite"` region; the large figure above the sentence is hidden from screen readers so the range is not read twice.
- The mapping table is implemented exactly: one concern maps to its own card; two or more of the first four map to the comprehensive evaluation; "I disagree with a school evaluation" always maps to the IEE; "I'm not sure yet" is ignored when other boxes are ticked and gives the "not sure" result alone. All 189 combinations (3 x 63) were checked by script against the table.
- The line "This is an estimate… Sample figures for design review — final fees to be confirmed." is always visible in the result panel, whatever is selected and whatever the highlight toggle says.
- A small scale shows where the range sits between the lowest and highest sample fee. "See this fee card" jumps to the matching card, which is marked "Matches your estimate".
- "Start over" clears the form and returns focus to the first question.
- Without JavaScript a note points to the fee cards, which hold the same ranges, hours and inclusions.

One piece of interface wording is not in the copy file: when a concern is ticked but question 1 is empty, the panel says "Now choose who the evaluation is for." The lead may want to reword it.

## Launching before the photo shoot

The site goes live before the shoot, so no slot may look like a missing image. Each slot below is finished at launch and keeps the exact size and crop of the photograph or video that replaces it, so nothing in the layout moves later. Wording such as "photo to come" and "Interim photo" appears only when "Highlight items to confirm" is on.

| Slot | At launch | After the shoot |
| --- | --- | --- |
| Hero portrait (P1), 4:5 on desktop, 16:10 on phones | A tight, warm crop of the real office (sofa, windows, lamp), with a cream card in the brand's sign frame carrying the sprig, "Emily Wojniak-Heselton, PhD" and "Licensed Psychologist (Ohio)". Caption: "My office in Dublin". The welcome stays personal through the first-person headline and her name. | Emily's portrait in the same frame. The name card can stay or give way to a "Watch · 2 minutes" chip linking to the video. |
| Meet Emily portrait (P3), 4:5 | A deep green panel with a fine sage frame, the sprig, and a pull quote in her words from the process copy: "I set the pace to the person in front of me." signed with her name. | Emily seated in her office, same size. The quote can move beside the biography. |
| Welcome video (V1), 16:9, in the "A welcome from Emily" sidebar | A cream sign-framed card with a line from her closing copy, "Tell me what you've noticed, and I'll tell you what I'd suggest.", then "The quickest introduction is a 15-minute conversation…" and the "Meet with Dr. Emily" link. No play button, so nothing looks broken. | The video poster with a play button in the same 16:9 panel, plus the caption from the copy. With the toggle on, the video placeholder and its caption show beneath the card. |
| Writing photo (P6), wide band under the hours table | Left out; the table closes the column. The slot shows as a sage band with the toggle on. | Emily at work on a report, cropped to the same band (it can grow taller without affecting anything else). |
| Insights and Media section | Hidden: the live site does not advertise an empty section. | Shown once real articles, video or podcast episodes exist; the three-card layout is visible now with the toggle on. |
| Office, detail and building photos | The interim photos, cropped tightly, small, with plain captions ("My office in Dublin", "Detail from the office", "6055 Tain Drive, Dublin"). | Professional photographs of the same subjects, same crops. |

Two lines in these slots are assembled from existing copy and not written new: the sidebar sentence joins the video placeholder caption ("the quickest introduction is a 15-minute conversation") with the closing band ("It's free, it's with me, and there's no obligation").

## Motion

Gentle, CSS plus a small script: sections rise in on scroll; the sprig grows from the foot of its stem; the process timeline fills from step 1 to step 5 as the visitor scrolls (it only fills, it never empties); cards lift on hover; the header settles with a hairline and shadow once the page moves. With `prefers-reduced-motion: reduce` there is no movement, the timeline is fully drawn and all content is visible. Without JavaScript both views show one after the other and nothing is hidden.

## Added beyond the brand system

| Addition | Where | Note |
| --- | --- | --- |
| **Terracotta accent (`clay-600`), approved by the client on 9 December 2026 "a little, for warmth"** | The short rule above each pull quote (three in total), and the outline of the "Sample" and "Coming later" tags | Kept to these small touches and nothing more. To see the concept without it, change two lines at the top of `css/site.css`: `--warm` to `var(--sage-500)` and `--warm-text` to `var(--sage-700)`. |
| A soft hand-drawn underline in `sage-300` under the italic phrase of the hero headline | Home hero only | Echoes the reference sites' emphasised phrase |
| Round numbered dots | Timeline, installments, estimator question numbers, FAQ toggles | The brand is square-cornered; circles are used only for numbered or state markers, following the round bullet on the signs |
| Fee scale bars | Fee cards and estimator result | Each range drawn on one shared scale ($1,800 to $4,800) so cards can be compared at a glance |
| Hours bars | "Where the time goes" table | Decorative; the table carries the figures |
| A pale yellow highlighter | Only when "Highlight items to confirm" is on | Preview tool, not a brand colour |
| A slight warm grade on the interim photos | All three photos | Saturation down a little, reds up a little, to sit with the cream |
| Sticky "Meet with Dr. Emily" bar | Phones only, after the first screen; it steps aside when a consultation button is already on screen | |

Nothing in the logo, typefaces or brand colours was changed. Token values are copied into `css/site.css`; the sprig is the brand's own path used as a CSS mask.

## What is placeholder

- Every portrait and video slot: filled with a finished launch treatment at the final size and crop (see "Launching before the photo shoot"). The slot names from `microcopy.md` section 8 show only when the highlight toggle is on.
- All fee figures (samples) and every fact that was in square brackets in the copy. Each is wrapped in `<span class="tbc">`; the toggle in the preview bar highlights them.
- The Insights and Media section with its three "Coming later" cards: hidden at launch, shown with the toggle on.
- Three interim office photos, cropped tightly and kept small. They are phone snapshots and must be replaced.
- Menu items and links to pages outside this preview show "Not part of this preview". "Fees" and the logo work; so do in-page links (services, fee cards, the estimator).
- The biography paragraph and the Medicare statement are not written; their marked placeholders show only with the highlight toggle on.

## Decisions made without asking

- The estimator sits directly under the Fees opening, ahead of "What paying privately gets you", because it is this concept's signature and answers the first question a visitor has on that page. An "On this page" list beside the opening keeps the rest one click away.
- "How It Works" in the menu shows the preview note, as the spec asks for pages that do not exist, even though the process section is on Home.
- The welcome video slot lives in the Meet Emily sidebar. After the shoot, a small "Watch · 2 minutes" chip on the hero portrait would jump to it; it is left out at launch because there is no video to promise.
- "Email Emily" opens the visitor's email program with the subject and body from `microcopy.md` section 3.
- External links are plain links with `rel="noopener"` and open in the same tab, as the spec requires; the real build would follow the microcopy note about the portal opening in a new tab.
- Good Faith Estimate links go to cms.gov/nosurprises because the notice page is not part of the preview.
- The descriptor line is not set as live text; it appears inside the full logo in the footer, exactly as on the signs.

## Known weak spots

- The concept leans on Emily's portrait. The launch hero is personal through her words and name, and shows her real room, but it has no face; the direction is at its best after the shoot.
- The Home page is long on a phone (about 17,000 px) because every section of the copy is present. A real build would shorten the phone page, most likely by collapsing the four practice points and the services list.
- The interim photos are phone quality and warm-toned from the room's tan walls; even cropped they are the weakest visual element.
- Tested in Chromium only. The highlight toggle and a few layout details use `:has()` and `text-wrap: balance`, which need current browsers.

## What a real build would add

Real pages behind every menu item; the welcome video with captions and transcript, loaded only on click; the Insights hub with filters; a map that loads on request; the Notice of Privacy Practices, Good Faith Estimate, Website Privacy and Accessibility pages; structured data; responsive image sizes; and testing in Safari, Firefox and with screen readers.

## Photos this direction needs from the shoot

No test materials, client files or legible screens in any frame.

| Slot | Subject | Orientation and crop | Mood |
| --- | --- | --- | --- |
| P1 Hero portrait | Emily from the waist up in the office, looking at the camera | Portrait 4:5 on desktop; the same frame must also crop to landscape 16:10 for phones, so keep her head in the upper-middle and leave room on both sides | Relaxed, natural window light, soft background; she will sit on a sage block, so avoid green clothing |
| P3 Meet Emily | Emily seated in the chair she uses with clients, mid-conversation, looking slightly off camera | Portrait 4:5 | Warmer and less formal than P1 |
| V1 poster | A frame of Emily mid-sentence, looking at the lens | Landscape 16:9 | Same setting as P3 |
| P4 The room | The sofa, chairs and windows as a client sees them on arrival, table clear | Landscape 4:3 (crops to 16:9 on tablets) | Daylight, tidy, lived-in |
| P7 Office detail | The olive branch and lamp on the console, or a similar real corner | Portrait 4:5, shown small with a white border | Quiet, textural |
| P6 Writing | Emily at her desk writing, from the side or behind the screen | Wide landscape, about 16:7 | Concentrated, unposed |
| P8 Building | The entrance at 6055 Tain Drive with the suite signs | Landscape 4:3, shown small | Clear day, so a first-time visitor recognises the door |
| P9 Speaking | Emily leading a talk, audience from behind or out of focus | Landscape 16:10 | For the Watch and Listen cards later |
