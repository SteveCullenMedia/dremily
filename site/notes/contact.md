# Contact page: notes

For Steve and Dr. Emily. The page is `/contact/` (`src/pages/contact.astro`, page id `contact`). Nothing here is live. No existing file was changed.

## What was built

| File | What it is |
| --- | --- |
| `src/pages/contact.astro` | the page |
| `src/components/ContactMap.astro` | the map, drawn as SVG when the site is built |
| `src/data/contact-map.json` | the map data (100 KB), made once by the script below and committed |
| `tools/make-map.mjs` | fetches OpenStreetMap data and writes the file above. Run by hand only |
| `src/styles/contact.css`, `src/scripts/contact.js` | this page's styles and script (classes start `ct-` and `ctm-`) |

The page has five bands, in the site's existing components and colours:

1. **Hero** (green). "Back to the home page", the heading, one line of introduction, the address, and a link down to the map.
2. **Three ways** (cream). Three cards in the style of Home's "Get started" cards: the free consultation (SimplePractice link), email (the site's prefilled email), phone. Under them: the consultation disclaimer, the Client Portal for current clients, and the emergencies notice.
3. **Find the office** (sage). A card with the address, phone, email, "Open in Google Maps", "Open in Apple Maps" and the telehealth line; beside it, the map.
4. **Come on in** (cream). The lobby, the hallway signs and the door, in the order Home's office walk shows them, with Home's alt text. No captions (Dr. Emily removed the captions from Home's walk).
5. **Closing band** (green). Home's closing band, word for word, without the "I reply within one business day" line and its note, plus "Back to the home page".

No form of any kind. The page stores nothing and sets no cookie.

Page weight: the HTML is 155 KB (49 KB compressed), most of it the map. Stylesheet 18 KB, script 12 KB, three photos already used on Home.

## Motion set pieces

All of it sits under `html.fx` and uses the site's motion kit. With "Motion effects" off, and with reduced motion, every piece is in its finished state and still.

- **Hero: the neighbourhood draws itself.** The real streets around the office (the same data as the map, in fine lines) spread outward from the office across the green band, then the pin, a square plate in the sign's thick frame, drops onto Tain Drive, the sprig grows inside it from the foot of its stem, and soft rings ripple out on the ground. The streets drift a little against the scroll.
- **Three ways.** The cards arrive one after another and lean toward the pointer (the site's stagger and tilt); the phone number rolls into place.
- **The map: the way in.** The first time the map is seen, the view starts wide and settles on the office while a line draws itself from Muirfield Drive down Tain Drive and into the car park; then the pin lands on the building, its sprig grows, and a ring pulses. Touching the map at any point hands control to the visitor.
- **Come on in.** A line runs across under the heading as you scroll and ends in a sprig; the three photographs rise in order, each a little lower than the last, with outlined numerals that drift.
- **Closing band.** The site's own: converging lines, drifting sprigs, the phone number rolling.
- Free with the standard classes: headings rising word by word, the photos sliding in their frames, the green sheet between pages.

## The map

- Built from OpenStreetMap data, fetched once by `tools/make-map.mjs` (four requests to the OSM API, two seconds apart, plain user agent) and saved in the repository. The build and the visitor's browser contact nobody. No tiles, no library, no embed. It passes the site's Content Security Policy unchanged.
- Drawn in the brand's greens and creams: an area about 3.7 km by 4.2 km around the office, with Muirfield Drive, Memorial Drive, Avery Road, Brand Road, Glick Road and Dublin Road, every street, the golf courses, water, and the buildings near the office.
- Use: drag to move; the +, − and reset buttons; pinch; Ctrl or ⌘ with the wheel; arrow keys, + and −, and 0 when the map has focus. A plain wheel or an up-and-down swipe scrolls the page as usual, so the map never traps it; a short note appears if someone wheels over the map without Ctrl. On a touch screen a sideways drag moves the map.
- Accessibility: the map is one keyboard stop with a visible focus ring and a spoken name that says where the office is; the buttons are real buttons (44 px); changes are announced. The address in text beside the map is the real alternative.
- Credit: "© OpenStreetMap contributors", linked to openstreetmap.org/copyright, on the map.
- Without JavaScript the map still shows the office, the way in and the pin; it just does not move.

### The pin: how sure

**Sure of the street and the spot along it; fairly sure of the building. Please confirm with Dr. Emily.**

- OpenStreetMap has no house numbers on Tain Drive, so the building had to be chosen.
- Tain Drive is a short street (about 130 m) in Muirfield Village that runs south from Muirfield Drive to Cromdale Drive.
- Two geocoders were asked for "6055 Tain Drive, Dublin, OH 43017": OpenStreetMap's Nominatim (40.137378, −83.150580) and the US Census Bureau's (40.137412, −83.150610). Both place it on the east side of Tain Drive, at the northern end near Muirfield Drive. Both work by spreading house numbers along the street, and both rest on the same public address ranges, so they agree with each other but are not two independent proofs. The Census geocoder also puts odd numbers on the east side and even numbers (6050) on the west.
- On the east side at that end there is one office building beside the street, with a car park behind it and a smaller building further back. The pin is on the building beside the street (OpenStreetMap way 585259278), at 40.13704, −83.15047. That is about 40 m south of the geocoders' point, which itself falls on the lawn by the car park entrance.
- Not known: whether Suites 205-206 are in that building or the smaller one behind it (about 25 m east), and where the entrance is. The drawn line ends in the car park between the two.
- To move the pin: change `OFFICE_WAY` in `tools/make-map.mjs` and run it again.

The Census geocoder was used because Nominatim was not answering at first; it received only the public business address.

## Every new sentence, for approval

Everything else on the page is already on the site, word for word.

| Where | Words | Source |
| --- | --- | --- |
| Page title | Contact Dr. Emily \| Psychologist in Dublin, Ohio | the draft in `content/pages/contact.md` |
| Description | Request a free 15-minute consultation with Dr. Emily, send an email or call 614.285.7511. Office at 6055 Tain Drive, Suites 205-206, Dublin, Ohio. | the same draft |
| Hero and closing | Back to the home page | new |
| Hero | Three ways to reach me | the draft |
| Hero | Choose whichever way is easiest for you. | the draft |
| Hero | Find the office (also the map band's heading) | new |
| Card labels | Email · Phone · Current clients · In a crisis · The office · Dublin, Ohio · When you arrive | new ("When you arrive" is the draft's) |
| Email card | For questions about evaluations, therapy, fees or training. | the draft |
| Client Portal | Sign in to the Client Portal | the draft |
| Map buttons | Open in Google Maps · Open in Apple Maps | as asked |
| Under the map | Drag the map to move it. To zoom, pinch, use the buttons, or hold Ctrl (⌘ on a Mac) and scroll. With the keyboard: the arrow keys, plus and minus, and 0 to come back to the office. | new |
| On the map | Hold Ctrl or ⌘ and scroll to zoom the map | new |
| Map, for screen readers | Map of the streets around the office at 6055 Tain Drive, Dublin, Ohio. North is up. A pin marks the office, on the east side of Tain Drive, just south of Muirfield Drive. · Zoom in · Zoom out · Reset the map to the office · Map controls · Map zoomed in · Map zoomed out · Map reset to the office · Ways to reach Dr. Emily | new |

Reused in a new place: "A free 15-minute consultation" (a button's second line on Home) is the first card's heading; "Email or call me, and I'll get your intake appointment on the calendar." (Home, Get started) is on the phone card; "For current clients: appointments, forms, secure messages and payments." (the header link's tooltip) is under Client Portal; "Come on in" (Home's office walk) heads the photos.

## Left out because it is not confirmed

Office hours; parking; which entrance; lift or stairs to the second floor; step-free access; how quickly Dr. Emily replies (so no "one business day" anywhere on this page); how soon a consultation is usually available; nearby towns. The draft's bracketed sentences on these were not used.

## Questions

For Dr. Emily:

1. Is the pin on the right building? (See "The pin".) Is the office in the building beside Tain Drive, or the one behind it?
2. Is turning onto Tain Drive from Muirfield Drive the way you would send people? The drawn line assumes it.
3. Which entrance, and is there a lift to the second floor? Is there anything about parking people should know?
4. Office hours, or "by appointment"?
5. Would you like a line under each photo, or under the three together? There are none now.
6. The middle photo shows another practice's sign (it is already on Home). Fine here too?

For Steve:

1. The contact bar at the bottom slides away while the three cards, the map and the closing band are on screen (the site's own rule for sections that already show the same buttons). That is what keeps it off the map's controls. Say if you would rather it stayed.
2. Apple Maps opens with the practice's name as the label and the address as the place. Google Maps searches for the address alone.
3. The structured data and sitemap already list `/contact/`; nothing was added there.

## Tested

Chromium only, on the built site served with `_headers` applied, so the Content Security Policy was enforced.

- Built cleanly. 0 console errors and 0 requests to any other site, in every run.
- Looked at screenshots at 1440 x 900, 1024 x 768, 768 x 1024 and 390 x 800 with motion on (hero early and settled, each screen down the page, the map mid-draw and settled), switched off, and reduced motion.
- No sideways scroll at any of the four widths. Nothing left invisible with motion off or reduced, after reading to the end.
- Map, in all three motion modes: drag, zoom in, zoom out, reset, arrow keys, + and −, 0, Tab on to the controls, the limits (buttons marked unavailable at each end), main road names shown at the widest view, plain wheel scrolls the page and shows the note, Ctrl + wheel zooms without scrolling the page.
- Touch (emulated, 390 x 800): an up-and-down swipe over the map scrolls the page and leaves the map alone; a pinch zooms the map and the page stays; a sideways drag moves the map; buttons are 44 px.
- The contact bar never overlapped the map's buttons or credit.
- From Home's footer link: the green sheet rises, lifts on Contact, the page starts at the top; Back returns to Home without the sheet stuck. Both "Back to the home page" links and the logo go home.
- "Motion effects" switched off on this page: the map, route, pin and photos are in their finished state; on again works.
- Keyboard: every stop on the page is visible and shows a focus ring; the order follows the page.
- One `<h1>`; headings in order; title, description and canonical present; no form fields; no cookies; nothing in storage.

## Not tested

- Safari and Firefox. Two things to look at there: the hero's streets and the map's roads are painted with SVG `<use>` and inherited strokes, and the map's line widths use CSS `max()` and `calc()` in SVG.
- Real phones and tablets (touch results are Chromium's emulation). Pinch on a real phone in particular.
- Screen readers. The map is marked up as one named control with announced changes; no assistive technology was run.
- Contrast was not measured; the colours are the site's own pairs.
- Printing, beyond a rule that puts every animated piece in its finished state.
- The links out (SimplePractice, Google Maps, Apple Maps, OpenStreetMap) were not opened.
- The site's comparison tools against 0.4.2 were not re-run; no existing file changed.
