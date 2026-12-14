# Media & Professional Contributions: notes from the page session

View `#media-contributions`. Files: `src/views/media.html`, `css/media.css`, `js/media.js`. No new images were needed.

## What I built, and why

One page, four sections in Dr. Emily's order, designed as a magazine feature rather than a list of cards. Every section shares one system: a large outlined numeral (01 to 04), a small capital label, the big Playfair title with the accent word in italic sage, then for each item an organization line, a title, a detail line and an understated link.

1. **Opening** (cream). The `<h1>`, a two-sentence introduction in her voice, and a numbered contents list that jumps to the four sections.
2. **In the Media** (green, with the moving line field). The Voyage Ohio interview is the lead feature, set as a cream "magazine page" with a thick frame: publication name in type, article title very large, description, and "Read the Interview".
3. **Speaking & Presentations** (cream). Three stops. Each has a framed typographic plate (Coimbra / Seattle / Rising Minds, with an outlined 2025 and a different fine-line pattern on each) beside its text, alternating sides. A fine route line runs from plate to plate.
4. **Research & Scholarship** (darkest green). The exhibition is a gallery wall: four frames hanging from a picture rail. Below it, "Manuscript in Preparation" beside a title page whose lines are still blank.
5. **Community Engagement** (pale sage). The Cityview Church workshop, with a plate that sets the four settings from her description (Home, School, Church, Community) large. Under it, a line inviting other communities to ask, which is also where further workshops will go.
6. **Closing band** in the existing `.closing` pattern, with one "Email me" button.

A slim index (01 to 04) follows the reader down the left edge on screens 1024 px and wider. It appears only while the four sections are on screen, shows the section name on hover or keyboard focus, and is absent on phones and tablets, where the contents list in the opening does the job.

## Motion

Everything sits under the `fx` class and uses the kit; the page is complete with motion off.

- Free from the kit: word-by-word headings (including the `<h1>`), the line field behind the interview, motes on the dark band, tilt and sheen on the plates and the magazine page, a lit passage on the exhibition sentence, the closing band's lines and sprigs.
- This page's own moments: **the route line** draws itself from stop to stop as you read, with a small sprig travelling at its head and a diamond filling in at each stop. **The gallery wall**: the rail draws across, the frames swing in and settle, they hang at different depths as you scroll, and a soft light follows the pointer. **The manuscript**: the lines write themselves across the sheet.
- Smaller touches: plates "develop" from the top and their frame settles behind; the outlined years and section numerals drift slightly; the magazine page is laid down at a slight angle.
- No pinned scene and no sideways strip, so nothing depends on screen height. Only transforms, opacity, clip-path and stroke offset are animated. The page adds no canvas of its own; the kit's canvases already stop when off screen, and the route line skips its work when it is far from view.
- With motion off or reduced: the route line is drawn complete (no travelling sprig), and everything else is simply in place.

## Decisions and assumptions

- **No logos or marks of other organizations.** The brief mentions "conference logos where appropriate". We have no permission to use them, so none are drawn, traced or imitated. Voyage Ohio, ISPA, NASP, Mental Health America of Northern Kentucky & Southwest Ohio, Franklinton Fridays and Cityview Church are all set in the site's own type.
- **No photographs yet.** Every photo place is a finished typographic plate that a photo replaces one for one (how to swap is in the comment at the top of `media.html`). Each has a reviewer-only note saying which photo is wanted. No stock, no generated images, and the office and portrait photos are not reused here.
- **The words on the plates are decoration** (hidden from screen readers); the same facts are in the real text beside them. "Stop 01/02/03" on the plates is a design label, in her order, not a claim about the order of the events.
- **"Manuscript in Preparation"** is labelled exactly so. Nothing names a journal or says forthcoming, in press or accepted. The public text is: "I am currently preparing a scholarly journal article. The title, the journal and a link will be added here as they become available." Title, journal and link have reviewer-only lines in the place they will go.
- **Franklinton Fridays.** One plain sentence from the brief. A second sentence connects the exhibition to the photovoice research with neurodivergent and gender-diverse high school students; that is an assumption from the NASP description and is marked to confirm.
- **Cityview Church workshop** is presented as a workshop she gave (no "upcoming", no "register"). Her link and link text are kept and marked to confirm.
- **Link treatment.** Her exact link text, an up-and-out arrow, `rel="noopener"`, and a small label saying where the link goes (voyageohio.com, PDF and page, LinkedIn, Cityview Church events). Each link also has a fuller name for screen readers that begins with the visible words.
- **Third presentation has no city** in the brief, so its plate shows the event name (Rising Minds) instead of a place.
- **The interview date** (March 5, 2026) comes from the article page, not the brief, so it is marked to confirm.
- **Copy I wrote, all marked to confirm:** the introduction, the one-line deck and the description for the interview, the exhibition's second sentence, the "Would a workshop like this one help your community?" line, and the closing band's heading and paragraph. Always "Dr. Emily" or first person; the article title keeps her full name as published.
- The email button opens a message with the subject "A talk, workshop or training" and three prompts. No phone number, form or booking widget on this page.
- The view's `<h1>` id is now `md-title` (the placeholder used `media-title`). All ids inside the view start with `md-`.

## For Dr. Emily to confirm or supply

1. **ISPA abstract page number: the brief says 163, the PDF says 164.** See "What I could read" below. The page currently prints "PDF, page 164", marked to confirm.
2. Approve or rewrite: the introduction, the interview description, the closing invitation, and the short community line.
3. Interview date shown as March 5, 2026: keep or remove?
4. Franklinton Fridays: the date, the title of the research, what was on the wall, and a sentence or two in her own words about the experience. Confirm the photovoice sentence is right for this exhibition.
5. Manuscript: title, journal and link, when they exist.
6. Cityview Church link: it is a registration page for an event that has passed. Is there a lasting page (a recap, a post, a recording) to use instead?
7. The city for the Rising Minds summit, if she would like it shown.
8. Photos wanted: Coimbra (ISPA), Seattle (NASP), the Rising Minds summit, three or four of the exhibition, and the Cityview workshop. The image named in her message (`04237BB2-…JPG`) never reached us.
9. "I reply within one business day" in the closing band repeats the line used elsewhere on the site and is still to confirm there too.

## What I could read

- **Voyage Ohio article: read in full.** It is a question-and-answer profile published March 5, 2026, covering her path from counseling to a PhD in School Psychology at Ohio State, the difficulties along the way, her practice (evaluations, therapy, consultation for schools and organizations) and advice on mentoring. The description on the page is my own two-part sentence about the path and the practice. Nothing is quoted. The published title is longer ("… of Dr. Emily Wojniak-Heselton, LLC"); the page uses the title as given in the brief.
- **ISPA Book of Abstracts: read.** Title matches exactly ("Developing Inclusive and Affirming Schools: Supporting Neurodivergent & Gender-Diverse Youth"). Presenters are listed as "Emily Wojniak-Heselton, Chanon Viriyasatien", so the co-presenter's spelling matches. It is listed as a Workshop on Friday 18 July. **It is on the page numbered 164, which is also the 164th page of the file, not 163.** The PDF was opened only to check this and was not saved in the repository.
- The two LinkedIn posts and the Cityview page were not opened. Their links are exactly as given.

## Changes I would like in the shared files (none are needed to merge)

- `tools/shots.js` counts an element as "still invisible" if it uses `visibility: hidden`. The slim index is meant to be hidden at the top and bottom of the page, so I move it off screen and mark it `inert` instead. No change needed; noting it in case another page meets the same thing.
- `js/fx.js` `cleanup()` clears only `transform, translate, rotate, scale, opacity` and six named custom properties. I kept to those (the wall light uses `--gx`/`--gy`). A generic "clear whatever `kit.set` set" would be more forgiving.
- With motion off, the header shows both "About" and "Media" underlined in my screenshots. It looks like a hover or current-page state in the header, not this page; worth a glance.
- The preview's search summary in `src/head.html` could mention the Media page's contents once the page is approved.

## What I tested

- `tools/shots.js` for `media-contributions` at 1920×1080, 1440×900, 1280×680, 1024×768, 768×1000 and 390×800 with motion on; at 1440×900 and 390×800 with motion `off` and with `reduced`. Every run: no console errors, page width equal to screen width, nothing left invisible. I looked at the screenshots in each mode at desktop and phone widths.
- "Highlight items to confirm" switched on at 1280: every reviewer note is readable and sits beside the thing it is about.
- Headings run h1, h2, h3 with no gaps. No duplicate ids in the document. Text contrast computed for every visible text element in the view: none below 4.5:1 (3:1 for large type). Tab order runs contents list, the five outside links in page order, "Ask about a workshop", "Email me"; every stop shows the 3 px focus outline. All five outside links have `rel="noopener"` and a name that makes sense on its own.
- Not tested: real phones and tablets, Safari and Firefox (checks ran in Chromium only), a screen reader, print, and whether the five outside links still resolve from a visitor's browser. The slim index relies on `inert`, which current browsers support; in an old browser it would still work but its links could take focus while off screen.
