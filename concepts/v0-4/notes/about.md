# About page (`#about-me`): notes

Branch `claude/v0-4-about`. Files: `src/views/about.html`, `css/about.css`, `js/about.js`, `img/about-portrait.jpg`, `img/about-office.jpg`, and this file. Nothing else was edited. `index.html` is not committed.

## What the page is, top to bottom

1. **Welcome** (deep green, same green as the header so the two join). "Welcome!" is the page's one `<h1>`, set as large as the column allows. Her next sentence, "I'm Dr. Emily, and I'm so glad you're here.", sits under it in the serif with "so glad you're here." in italic sage, the same two-tone pattern as the Home headline. Her remaining three sentences follow as three short paragraphs. The profile portrait is on the right in the cream offset frame; she faces the text. On a phone the order is heading, portrait, then the text.
2. **A little about me**, one section in four bands:
   - *Cream:* the heading "A little *about me*" and her first paragraph, set large under a thick green rule.
   - *Darkest green, "Deep roots":* a pull-out of her words "I have deep roots in the Columbus, Ohio area", above a ground line with the sprig standing on it and fine roots spreading underneath. This is the page's own motion moment (see Motion).
   - *Light cream:* the long read (her second and third paragraphs) beside a framed photo of her office. Two of her sentence openings are set as large serif lead-ins under a thick rule, so the column has two clear starting points instead of one grey block: "I've spent more than two decades working in mental health," and "Today, I enjoy bringing together my clinical and school psychology backgrounds". The office photo stays in view beside the text on wide screens.
   - *Sage:* her last paragraph, then her final sentence "I look forward to getting to know you!" very large, signed "Dr. Emily". A short stem under the signature runs down to the edge of the band and points into Get started.
3. **Get started**: the include line `<!-- include: partials/get-started-about.html -->` is the last thing in the view, untouched. The sage band above it ends with extra space and the stem, so any deep-green band follows naturally.

## Her text

Every sentence on the page is hers, in her order, with nothing added to it. What I changed:

- Typography only: curly apostrophes, non-breaking spaces to stop bad line endings ("Dr. Emily", "mental health,", "many years").
- Paragraph breaks for rhythm. The Welcome passage is split into the heading, one display line and three short paragraphs. Her third paragraph is split in two at "Today, I enjoy…". Her fourth is split so the last sentence can be the sign-off.
- Italic emphasis on a few of her own words: "so glad you're here.", "about me", "deep roots", "more than two decades", "clinical and school psychology", "getting to know you!".
- Labels I added (short, no facts in them): "About · Dr. Emily", "About me", "Deep roots", the link "A little about me", and the signature "Dr. Emily".
- One pull-out repeats her words: "I have deep roots in the Columbus, Ohio area". It is the first half of her sentence; the full sentence, including Ohio State, stays word for word in the paragraph directly above it. Because it is a repeat, the whole Deep roots band is hidden from screen readers so nobody hears it twice.

What is deliberately **not** here, as she asked: no timeline or anything in date order, no year graphic ("2016" appears once, inside her sentence, in ordinary body type), no licences section, no graduate section, no list of degrees. "The Ohio State University" appears once, as plain text in her sentence. No university colours, marks or imagery. The photo of her framed certificates was not used.

## Photos

- `about-portrait.jpg`: a new, taller crop (4:5) of the client's profile portrait, cut from the original so the lettering at the top of the frame is gone. It is the same photograph as the About block on Home but a different crop; the Home hero photo (seated) is not used on this page.
- `about-office.jpg`: a crop of Steve's photo 22 (the office seating: sofa, leather chair, wing chair, wall clock), with the ceiling light cropped out. It is not one of the frames used in the Home walk-through.
- Both are 1200 × 1500, JPEG quality 82, about 250–270 KB each. No captions (her note on Home was that captions seemed random).

## Motion

All of it sits under the `fx` class; with motion off or reduced, everything is simply there, fully drawn.

- **Deep roots (this page's own scene).** As the ground line comes up the screen, the line is laid, the sprig comes up out of it, and the roots draw outward from the base of the plant, each branch starting where its parent root has reached. It follows the scroll and does not pin or hold the reader. The words of the pull-out light up in order as they are read (the kit's lit-quote effect).
- **Welcome.** The heading and the display line rise word by word; the portrait is uncovered from the bottom and its frame slides in behind it; the three paragraphs arrive in turn; small sprigs drift in the green; the large watermark sprig moves slightly against the scroll.
- **Elsewhere.** Headings and the two lead-ins rise word by word; paragraphs fade up once; both photos slide a little inside their frames; the closing line rises word by word; the stem grows toward Get started.
- Only transforms, opacity and the stroke of the root lines are animated. There is no canvas of mine on the page (the roots are an inline drawing), and my script does one small pass per scroll frame, only while this page is showing.
- No second opening sequence and no pinned scene.

## Decisions and assumptions

- The welcome band is deep green rather than cream so the page does not look like a copy of the Home "I'm Dr. Emily" block, which uses the same portrait on cream.
- No buttons in the welcome. The header button, the bottom bar and the Get started section already cover that; a greeting with two buttons under it would read as a sales page. There is one quiet link down to "A little about me".
- "Deep roots" is a label on a pull-out, not a claim; I did not write "from Columbus" or "born in", because she did not.
- The page title in the browser tab is the placeholder's: "About Dr. Emily | Psychologist in Dublin, Ohio". Change it in the view's `data-title` if another form is preferred.
- The italic sage on deep green ("so glad you're here.") measures 4.46:1. It is large text (30 px and up), where the requirement is 3:1, and it is the same pairing as the Home headline. Every other text pairing on the page is 4.5:1 or better (lowest: the italic heading on cream at 4.54:1).

## For Dr. Emily to confirm

1. The pull-out uses half of her sentence ("I have deep roots in the Columbus, Ohio area"). Is she happy to see it lifted on its own?
2. The italic emphasis on her words (listed above), and the two sentence openings set large.
3. The split of the Welcome passage and of paragraphs three and four.
4. The new crop of her portrait and the choice of office photo.
5. The signature "Dr. Emily" after her last line.

## Changes I would like in the shared files (none are needed for this page to work)

- `src/head.html`: the page description and social text are written for Home; when pages get their own, About needs one.
- Home's About block: its link ("More about Dr. Emily") can point to `#about-me`.
- `js/fx.js`: `cleanup()` clears a fixed list of custom properties. I used `--p`, which is on the list. If the list grows, a note in the README of which names are cleared would help page authors.
- The get-started partial: the stem at the end of my page lands on the left edge of the content column, so a label or heading starting at that edge (as the stand-in does) lines up with it.

## What I tested

- `node tools/shots.js about-me …` at 1920×1080, 1440×900, 1280×680, 1024×768, 768×1024 and 390×800 with motion on; 1440×900 and 390×800 again with motion switched off and with reduced motion. Every run: no console errors, page width equal to screen width, nothing left invisible. I looked at the screenshots in each mode and width. A separate check at 360 wide also showed no sideways scrolling.
- The roots scene at three scroll positions on desktop and phone, to see the drawing part-way.
- Headings in order (h1 "Welcome!", h2 "A little about me", then the Get started h2). Both images have alt text. Tab order: the one link in my content, then the footer and bar. Focus outline visible (3 px cream on green).
- The "A little about me" link scrolls to the section and clears the header.
- Motion switch off and on again while on the page: the roots return to fully drawn when off and pick up again when on.
- Fees and Home still load without errors with my files present.

Not tested: real phones and tablets, Safari and Firefox (checks were in Chromium only), a screen reader, print, and the page with the finished Get started section in place.
