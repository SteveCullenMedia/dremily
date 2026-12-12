# Version 0.3.1: motion study

Version 0.3 with a full motion layer on top, at Steve's request (12 December 2026): a side pass to see how far the site can go as a visual experience. It is not the next step in the review sequence. Version 0.3 in `concepts/v0-3/` is unchanged and is still the version for Emily's review.

Brand is unchanged: same type, colours, square corners and sprig. Existing copy is unchanged. Two sections and a handful of lines are new (listed below).

## How it is built

- `css/fx.css` and `js/fx.js` sit on top of the version 0.3 files. Everything in them applies only when the page has the class `fx`. `js/fx-boot.js` is a few lines loaded in the head so the opening sequence starts without a flash of the page.
- **"Motion effects" switch** in the preview bar turns the whole layer off and on, live. With it off, the page is version 0.3 plus the two new sections in a plain layout.
- **Reduced motion**: if the visitor's device asks for reduced motion, the layer never starts. No opening sequence, no pinned scenes; the switch is shown as off.
- No libraries and no remote files. Canvas 2D for the line work; CSS for the rest.
- One change to `js/site.js`: the process thread used to re-read the tangle artwork on every layout, which blocked the page for a noticeable moment at load (this is in version 0.3 too). It now reads the artwork once, in short slices, and reuses it. Worth carrying back into the main line.

## What moves

| Where | What happens |
| --- | --- |
| Opening (first visit to the top of Home) | A tangled line draws itself, pulls straight and becomes the rule in the logo. The name rises, the sprig grows, then the sheet lifts off the page. About three seconds. Any click, key or scroll skips it. Not shown when arriving at Fees or at a section link. |
| Hero | The headline arrives letter by letter. Behind it, a field of fine lines starts as a loose skein on the left and settles into parallel lines; it calms near the pointer. Small sprigs drift. The portrait tilts slightly toward the pointer. |
| New: "It usually starts with a question" | A pinned scene. Nine questions surface one at a time while a line loops between them. As the visitor keeps scrolling the questions gather, the line pulls straight, and it resolves into "Every question deserves a thoughtful answer." |
| Headings, sitewide | Rise word by word the first time they come into view. |
| "Who is the evaluation for?" cards | Tilt toward the pointer with a soft sheen. |
| "Four things" and the services list | Items arrive in order. |
| New: "Come on in" | A pinned walk through the office: eight photos move sideways as the page scrolls, each sliding a little inside its frame, with a progress line. Ends on "Ready when you are." and the consultation button. |
| Process | The existing tangle-to-sprig thread, unchanged; the step numerals drift slightly. |
| Quote band | The words light up as the band crosses the screen; fine motes rise behind it. |
| Closing band | Lines converge on the call to action; the phone number rolls into place digit by digit. |
| Footer | "Thoughtful answers. A clear path forward." runs across in large outlined type, and speeds up with the scroll. |
| Fees | Headings rise; each fee range rises into place. The figures themselves never change during the motion (a count-up would briefly show wrong amounts on a fees page). |
| Everywhere | A thin thread at the right edge shows progress down the page (desktop). A square frame follows the pointer and grows over links (desktop). The main buttons lean toward the pointer. Moving between Home and Fees is covered by a green sheet with the sprig. A light film grain sits over everything. |

## New copy (all of it)

- Opening tag: "Psychological Evaluations • Therapy" (from the logo).
- Questions scene: "It usually starts with a question"; "Why is reading still so hard?"; "Is it ADHD, anxiety, or both?"; "Why does school take so much out of her?"; "Have I always been this way?"; "Is he bored, or is something in the way?"; "Why do small things feel so big?"; "What would actually help?"; "Am I missing something?"; "Where do we even start?"; "Every question deserves a thoughtful answer."; "That is what an evaluation is for."; "Keep scrolling".
- Office walk-through: "The office"; "Come on in"; "Scroll to walk through"; captions "The lobby / 6055 Tain Drive, Dublin", "Look for my sign / Suites 201 to 206 are to the left", "My door / Suite 205", "My office / Where we sit and talk", "A place to settle in / Interviews, feedback sessions and therapy", "The testing office / One-to-one work, at your pace", "On the table / Pencils, puzzles and fidgets", "On the wall / Moss, lichen and dried flowers"; "Ready when you are."

The questions are written as things a parent or adult might ask, not as quotes from clients. Emily should check that each one is a question she is comfortable answering with an evaluation, and that the captions are accurate (suite numbers, what each room is used for).

## Photos

- The three-photo row from version 0.3 is replaced by the walk-through, which uses the same three photos plus four more: hallway signs (photo 29), sofa (11), basket on the testing table (03) and the moss frames (12). New files: `tour-signs.jpg`, `tour-sofa.jpg`, `tour-basket.jpg`, `tour-moss.jpg`, each 1500×1000.
- **One retouch, in this build only:** on `office-door.jpg` the web address on the door sign was changed from the old address to `dremilypsych.com`, because the sign is large in the walk-through. The real sign still shows the old address. Version 0.3 keeps the photo as shot. Steve to decide: keep the retouch, or reshoot once the sign is reprinted.
- The hallway sign in `tour-signs.jpg` also carries the old address, too small to read at the size shown. Left as shot.

## Checked

Chromium only, in a headless container. Not yet tested in Safari, Firefox, or on a real phone; that matters more for this build than for any earlier one.

- No console errors and no sideways scrolling: Home at 390, 768, 1024, 1280, 1440 and 1920 wide; Fees at 390 and 1440.
- Pinned scenes fit at 1280×680 and 390×800.
- Motion switch off, then on again: page returns to the plain layout with no leftover styles, then resumes.
- Reduced motion: plain layout, no opening sequence.
- Keyboard: tabbing into the walk-through's last panel brings the button into view with its focus ring.
- Process thread still meets the sprig (desktop and phone).
- Frame rate while scrolling through every scene: 53 to 61 frames a second at 1440×900; 45 to 60 on a phone-sized screen with the processor slowed four times.
- Content checks from earlier rounds still pass (no sample text, no ages, no Ohio State marks).

## Known limits

- Touch devices get everything except the pointer effects (tilt, the frame that follows the pointer, buttons leaning).
- The opening sequence plays on every fresh load of the top of Home. On the real site it should play once per visit.
- Home is longer by the two pinned scenes: about 23,700 px tall at 1440 wide, against 14,900 px in version 0.3.
