# Services page: notes

For Steve and Dr. Emily. The page is `/services/` (`src/pages/services.astro`, page id `services`). Nothing here is live. No existing file was changed.

## What was built

| File | What it is |
| --- | --- |
| `src/pages/services.astro` | the page |
| `src/styles/services.css`, `src/scripts/services.js` | this page's styles and script (classes start `sv-`) |

Bands, top to bottom, in the site's existing components and colours:

1. **Hero** (green). "Back to the home page", "What I offer", one line of introduction, three facts, a link down to the chooser.
2. **Find the one you need** (cream, `#find`). All eight services as tiles, each a link to its own section, and "Who is it for?" (Anyone, My child, My teen, Myself, A school or organization).
3. **Evaluations** (`#evaluations`): what every evaluation includes; then the five evaluations, `#adhd`, `#autism`, `#learning`, `#comprehensive`, `#iee`, each with Home's description, the Fees card's "What moves the fee", and links to its fee card and the estimator; then Home's sentence that an evaluation cannot promise a diagnosis or an accommodation.
4. **Who is the evaluation for?** (`#who`): Home's three cards with Home's links into the estimator.
5. **From first call to final report** (`#how-it-works`): Home's four steps, compact.
6. **Four things you can expect** (`#expect`): Home's section.
7. **Therapy** (`#therapy`).
8. **Caregiver consultation** (`#caregiver-consultation`) and **Training** (`#training`), side by side, then Dr. Emily's words from About on her school psychology work.
9. **In person and by telehealth** (`#where`): Home's block.
10. **Private pay, by design** (`#private-pay`): Home's section, word for word.
11. **Closing band**: Home's, plus links to Contact, Fees, How It Works and back to Home.

No dollar figure appears anywhere on the page. No form: "Who is it for?" is five radio buttons that only change how the tiles look; nothing is stored or sent. No request leaves the site.

## Motion set pieces

All under `html.fx`, on the site's motion kit. With "Motion effects" off, and under reduced motion, every piece is in its finished state and still.

- **Hero: the branch.** One stem draws itself up the green band and puts out eight leaves in order, numbered 01 to 08: five cream (the evaluations) and three sage (therapy, consultation, training). The leaves then sway very slightly, and the branch drifts against the scroll. Drawn as plain SVG when the site is built.
- **The chooser.** The eight tiles arrive one after another and lean toward the pointer (the site's stagger and tilt). Choosing who it is for turns the matching tiles green, one after another, and each puts out a leaf; the others step back a little but keep their full contrast and still work. A line above the tiles says the count ("Six of eight for my child") and is announced to screen readers.
- **The index.** From 1024 px wide, a slim strip of 01 to 08 slides in at the left edge while the services are on screen (the Media page's pattern), marks the service being read, and shows its name on hover or focus.
- **The five evaluations.** Each row rises as it is reached and a green rule draws across under it; the outlined numerals drift, and fill when the row is pointed at or arrived at by its address.
- **The four steps.** A line draws across as the section is scrolled and ends in the sprig; the four markers on it pop in and the steps rise in order.
- Free with the standard classes: headings rising word by word, the level lines behind the Evaluations heading, motes behind Therapy, the photo sliding in its frame, the quote lighting up word by word, the closing band, the green sheet between pages.

## Where every sentence came from

**Reused word for word**

| On the page | Source |
| --- | --- |
| Hero facts: "Children, teens and adults", "In person in Dublin", "Telehealth across Ohio" | Home, strip under the hero |
| The eight service names; each description under its name | Home `#services` |
| "Comprehensive psychological evaluations" (heading) | Home hero, "Comprehensive Psychological Evaluations" |
| "An evaluation helps you make sense of ... what to do next." | Home hero |
| "Today, I enjoy bringing together my clinical and school psychology backgrounds ..." | About |
| "Included in every evaluation" and its seven items; the "Typical time frames ..." note | Fees `#evaluation-fees` (the eighth item, the follow-up call, is not yet confirmed and is left out) |
| "What moves the fee" and its five texts; "Tell me about the district's evaluation and I'll quote a fee in writing."; the IEE small print ("A district-funded IEE ...") | Fees, the five fee cards |
| "See this fee card", "Estimate your fee" | Fees (estimator link, "On this page" list) |
| "An evaluation answers questions honestly. It cannot promise ..." | Home `#process` |
| "Who I see", "Who is the evaluation for?", its introduction, the three cards, "See what's involved" | Home `#who` |
| "The process", "From first call to final report", "Here is what happens, in order, ...", the four steps with their time lines and paragraphs | Home `#process` |
| "See how an evaluation works" | Home hero link |
| "How I practice", "Four things you can expect", its paragraph and four items | Home `#practice` |
| Therapy description | Home `#services` |
| "I opened my independent private practice in 2016 ..." | About |
| Therapy facts: "First appointment", "In person in Dublin or by telehealth for clients located in Ohio.", "Letters, forms and meetings outside session time, quoted separately.", "Paid at the time of each session.", "For therapy only. I reserve a limited number of reduced-fee spots. Please ask if you have questions." | Fees `#session-fees`, `#payment` |
| Caregiver consultation: description (Home); "Time to talk through what you're seeing at home and at school", "Nothing, unless you ask me to attend a school meeting." | Fees `#session-fees` |
| Training: description (Home); "Quoted for each engagement, based on length, audience and preparation.", "To ask about a date", "Email me" | Fees `#session-fees` |
| "Three presentations · 2025" and the three titles; "Speaking & Presentations" | Media |
| "I currently maintain an active role as a school psychologist ... stages of life." | About |
| "In-person and telehealth appointments are both available." "I see clients at my office in Dublin and by secure video anywhere in Ohio." | Home `#services` |
| "Telehealth is available to clients who are physically located in Ohio at the time of each session." | Footer |
| "Find the office" | Contact |
| Private pay section, whole | Home `#private-pay` |
| Closing band, whole; the consultation disclaimer | Home closing band |
| All buttons: "Meet with Dr. Emily / A free 15-minute consultation", "Email me / emily@dremilywh.com", the phone number, with their exact links | Home, ContactBar |
| "Back to the home page", "About Dr. Emily", "Contact", "Fees", "How It Works", "Session fees", "See fees and how payment works" | Contact, footer, Fees |

**Approved sentences shortened because part is not yet confirmed**

- Four things, Direct access: "After your evaluation you can email me with questions." The words "and I reply within one business day" and their asterisk are left out.
- Step 4: the two unconfirmed sentences (teens joining; the follow-up call) are left out.
- Therapy "Where": Fees says "Weekly or every other week, in person in Dublin or by telehealth ..."; the unconfirmed frequency is left out.
- Caregiver consultation "Included": the unconfirmed written summary is left out; "One to three sessions" is left out.
- In person and telehealth: the unconfirmed sentence about which appointments can be either is left out. Nothing about training's "Included" line is used.
- Closing band: the reply-time line and its note are left out (as on Contact).

**New words, for approval** (none states a new fact)

1. Page title: "Services: Evaluations, Therapy, Consultation and Training | Dr. Emily, Dublin, Ohio"
2. Page description: "Evaluations for ADHD, autism, dyslexia and learning, comprehensive diagnostic evaluations and Independent Educational Evaluations; therapy for teens 15+ and adults; caregiver consultation; and training for schools and organizations. In person in Dublin and by telehealth across Ohio."
3. Hero: "Services · Dr. Emily"; heading "What I offer" (Home's section heading, used as this page's title).
4. Hero: "Evaluations, therapy, caregiver consultation and training. Find the one that fits, see what it involves, and take the next step."
5. Hero: "See all eight services"
6. Chooser: "All services"; "Find the one you need"; "Who is it for?"; "Anyone"; "A school or organization" ("My child", "My teen", "Myself" are Home's).
7. Chooser count: "Eight services"; "Six of eight for my child"; "Seven of eight for my teen"; "Five of eight for myself"; "One of eight for a school or organization".
8. Tile labels: "Evaluation", "Therapy", "Consultation", "Training".
9. "Evaluations" (label); "Five evaluations" (label).
10. Therapy: "What a session involves"; labels "Sessions", "Where", "Payment", "Sliding scale"; "50 minutes" and "75 minutes" set as their own lines (Fees gives both lengths beside the prices). The same two lines on Caregiver consultation.
11. Training: the label "Fee".
12. Screen-reader names: "Jump to a service", "Consultation and training", "In person and by telehealth", and link names such as "See this fee card: ADHD evaluations".

## Questions for Dr. Emily

1. **Who each service is for.** The chooser needs one answer per service. As built: the four evaluations 01 to 04 for a child, a teen or an adult; IEE for a child or a teen; therapy for a teen or an adult (not "my child", because it starts at 15); caregiver consultation for a child or a teen; training for a school or organization. Is that right, in particular IEE and caregiver consultation?
2. Is "What I offer" right as the page's main heading, and are the new lines above acceptable?
3. The training card lists the three 2025 presentation titles from the Media page as examples. Keep, or remove?
4. The earlier unreviewed drafts (`content/pages/`) contain things that are not on the approved pages and were therefore not used. Would you like any of them written up for this page?
   - Therapy: a list of approaches (cognitive behavioral therapy, trauma-informed, strengths-based, identity-affirming), "executive functioning" as a reason people come, and how privacy between a teen and a parent is agreed at the start.
   - Caregiver consultation: what a first session covers and what you leave with.
   - Training: topics, audiences and lengths of workshops.
   - IEE: how a district-funded IEE works step by step, and common questions.
   - A short "what this evaluation looks at" paragraph for each of the five evaluations. At present each has one approved sentence.
5. Each evaluation shows "What moves the fee" from the Fees page (no prices). Is that welcome here, or should it stay on Fees only?

## For the coordinator

- Evaluation links go to the individual fee cards (`/fees/#fee-adhd`, `#fee-autism`, `#fee-learning`, `#fee-comprehensive`, `#fee-iee`), which already exist with those ids, and to `/fees/#estimator`; therapy, consultation and training go to `/fees/#session-fees`.
- Still to wire from shared files: Home's "See all services" button; the sitemap and counting page lists; the header and footer "Services" links (now `/#services`) if they should come here; `aria-current` for this page in `Header.astro` if so; README's page table.
- The page uses four existing photos' worth of markup but only two files: `office-therapy-room.jpg` and `office-door.jpg`, both `loading="lazy"` with their existing alt text.
- Ids on this page that also exist on Home (`who`, `routes`, `private-pay`) are only ever in separate documents.

## What was tested

Chromium (headless), on the local server with `_headers` applied so the Content Security Policy was enforced.

- Build clean. 0 console errors in every run. No request to any other site.
- Screenshots looked at: every band at 1440 x 900 and 390 x 800 with motion off; the hero mid-growth and grown, the chooser before and after a choice, and the four-step line half drawn, with motion on at 1440 and 390; hero and chooser at 1024 and 768.
- No sideways scroll at 1440, 1024, 768, 390 and 360, in all three modes (motion on, switched off, reduced motion), checked down the whole page. No button or tile label runs past its edge at any of those widths.
- Motion switched off (by `sessionStorage` and by pressing the footer switch mid-page) and reduced motion: nothing invisible, the branch fully drawn. Motion on: after reading to the end nothing is left invisible.
- Keyboard: 46 stops inside the page, all with a visible focus ring, none off screen and none under the contact bar; the radio group moves with the arrow keys and updates the count.
- From Home through the green sheet to `/services/#therapy`: the sheet rises, lifts on arrival, the section sits under the header; Back returns to Home with no sheet left. Direct arrival on `#adhd`, `#learning`, `#iee`, `#caregiver-consultation`, `#training` lands on each, fully visible, at 1440 and 390. (Home does not link here yet; the link was added in the test browser only.)
- One `<h1>`; headings in order.

## What was not tested

Safari, Firefox, real phones and tablets, screen readers, printing, a real Cloudflare deployment. Contrast was not measured with a tool; all text uses the site's existing colour pairs. The 1024 and 768 widths were looked at for the hero and chooser and machine-checked for the rest. The site's own check scripts (`tools/*.mjs`) compare against the 0.4.2 preview, which has no such page, so they were not run for it.
