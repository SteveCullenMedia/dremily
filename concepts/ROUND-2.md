# Round 2: three versions of B

The client chose the style and visual direction of **B. Clarity** and asked for three strong versions of it with their feedback applied. Each version is built in its own session and folder, starting from a copy of `concepts/b-clarity/`:

| Folder | Version | Hero | Motion that replaces the word band | Process device |
| --- | --- | --- | --- | --- |
| `concepts/b1-deep/` | B1. Deep | Full deep-green first screen, as in B | A line whose last word changes | A tangle that pulls straight |
| `concepts/b2-light/` | B2. Light | Cream first screen with giant deep-green type | Three lines that become one | A page that comes into focus |
| `concepts/b3-split/` | B3. Split | Half deep green with the headline, half the welcome card and framed office photo | Figures that count up | A path with four milestones |

`concepts/README.md` (the round 1 spec) still applies in full: folder layout, one `index.html` with `#home` and `#fees`, no remote assets, launch-ready default view with the review layer behind the "Highlight items to confirm" toggle, accessibility, reduced motion, screenshots as JPEG under 1.5 MB each plus `hero-desktop.jpg` and `hero-mobile.jpg`. Each view opens at the very top of the page. This file overrides the round 1 spec and the copy files wherever they differ.

Keep everything about B that is not changed below: the type scale and weights, full-width bands, large numerals, the cropped sprig, the sign frame, the bottom consultation bar, the Fees layout apart from the estimator and cards, the terracotta "Sample" tags.

## Client feedback, and what to do about each point

1. **Fee estimator.** Port the fee estimator from `concepts/c-warm-editorial/` (markup, script and mapping from `content/concepts/fees.md` section 13) and C's fee cards with their range bar and "most fall around" marker. Restyle both in B's language (square corners, B's numerals and bands). The estimator sits directly under the Fees opening. Keep it fully keyboard operable and re-test every combination.
2. **Selection cards.** Replace "Tell me who you're thinking about" with the heading given for your version below. Keep three cards (My child, My teen, Myself). The whole card is one clickable target with a visible hover and focus state. Clicking goes to `#fees`, scrolls to the estimator and pre-selects question 1.
3. **No scrolling banner.** Remove the moving word band. Build the replacement named for your version below. The client likes motion on the page, so make it good, purposeful and calm.
4. **New headline.** "The long answer, in plain language." is gone. Use the headline given for your version, in the same oversized two-line treatment with the italic sage ending.
5. **Always "Dr. Emily".** Never "Emily" alone anywhere a visitor reads or hears it, including alt text, captions and sign-offs. "I'm Dr. Emily", "Meet Dr. Emily", "About Dr. Emily", "A welcome from Dr. Emily", signed "Dr. Emily". The formal name "Emily Wojniak-Heselton, PhD" stays only inside the logo artwork, the credentials line and the footer's legal block.
6. **Contact buttons.** Two buttons, always together, in C's two-line style, repeated through the page (hero, after the process, in Meet Dr. Emily, closing band, and the bottom bar):
   - Primary: **Request a free 15-minute consultation** with the second line "With me, by [phone or video]".
   - Secondary: **Email me** with the second line "emily@dremilywh.com".
   - Short label where space is tight (phone bottom bar): "Free 15-minute consultation".
7. **Triple credentials.** Add the section "Three licenses" (copy below) to Home, between "Four things you can expect" and the process, and work the three licenses into the proof strip. This is a signature element; give it real design weight.
8. **Office photo.** No full-bleed photo floating on the page. Give it a deliberate treatment as named for your version: contained width, frame, shadow or mat, and a caption.
9. **Process graphic.** Remove the scattered-leaves animation. Build the device named for your version. Test: a first-time viewer must understand it in about two seconds, with no caption needed. It must also read correctly as a still image and under reduced motion.
10. **Four steps, not five.** Decision made by the lead: the separate "Scoring, interpretation and writing" step goes. Its one important idea moves into the last step. Use the process copy below.
11. **New pull quote.** Replace "I write every report so that the person it describes can read it." with: **"I tailor my care to you, and I give you next steps and recommendations that are concrete and specific."** Signed "Dr. Emily".
12. **Future sections.** The client will add "In the Media", "Workshops & Trainings" and video later. Build all three as designed sections that are hidden in the default view and shown when the toggle is on, alongside the existing Watch / Listen / Read cards. Placeholder content only, clearly marked in the review layer. Menu items for them are hidden by default too.
13. **Welcome card.** Bring in C's "A welcome from Emily" sign-framed card, retitled "A welcome from Dr. Emily", with the line "Tell me what you've noticed, and I'll tell you what I'd suggest." and the two contact buttons. B1 and B2 place it in the Meet Dr. Emily section; B3 places it in the hero.
14. **Remove the email caution.** Delete "Please don't include clinical or sensitive health details in email." and the footer line "Please do not send clinical or sensitive health information by email." everywhere. Keep "I reply within [one business day]." and keep the emergency notice.
15. **"No diagnosis required".** The lead's recommendation, to build: keep the idea, change the heading and wording so nobody reads it as "she doesn't diagnose". Use the copy below.

## Copy for round 2

`[Square brackets]` are still facts to confirm and are wrapped in `.tbc` spans.

### Hero, per version

All versions keep: the keyword line "ADHD, Autism & Dyslexia Evaluations in Dublin, Ohio"; the availability line "Now scheduling [January 2027] evaluations for children, teens and adults."; the two contact buttons; the Good Faith Estimate link.

**B1. Deep**
- Eyebrow: Dr. Emily · Dublin, Ohio
- H1: Clear answers. *A plan you can use.*
- Sub-headline: An in-depth evaluation explains why school, work or daily life is harder than it should be, and what to do about it. I'm Dr. Emily, a licensed psychologist, and I do every hour of it myself.

**B2. Light**
- Eyebrow: Dr. Emily · Psychological evaluations and therapy
- H1: One psychologist. Three licenses. *The whole picture.*
- Sub-headline: I'm Dr. Emily. I evaluate children, teens and adults as a psychologist, a clinical counselor and a school psychologist at once, and I do every hour of it myself.

**B3. Split**
- Eyebrow: A welcome from Dr. Emily
- H1: Understand the why. *Know what to do next.*
- Sub-headline: I'm Dr. Emily, a licensed psychologist in Dublin, Ohio. I spend unhurried time with one person at a time, then explain what I found in words you can use at home, at school and at work.

**Proof strip (all versions):** Licensed Psychologist · Licensed Professional Clinical Counselor · [Licensed School Psychologist] · Children [from age 6], teens and adults · In person in Dublin · Telehealth across Ohio

### Selection cards, per version

- B1 heading: **Who is the evaluation *for?***
- B2 heading: **Where would you like *to start?***
- B3 heading: **Who needs *answers?***
- Intro (all): Choose one to see what an evaluation involves and what it is likely to cost.
- Card titles and bodies: unchanged from `home.md` section 2. Link labels become "See what's involved" on all three.

### Three licenses (new section)

- Label: Credentials
- H2: Three licenses. *One person doing the work.*
- Intro: I hold three Ohio licenses. Each one changes what you get from an evaluation.
- Item 1: **Licensed Psychologist.** The diagnostician. I choose, give and interpret the full range of psychological tests, and I can make a diagnosis when one fits.
- Item 2: **Licensed Professional Clinical Counselor (LPCC).** The therapist. I know what daily life with ADHD, autism, anxiety or a learning difference feels like from the therapy room, so my recommendations are ones you can live with.
- Item 3: **[Licensed School Psychologist (LSP)].** The school lens. I know how schools decide who receives support, so your report is written in terms a school team can act on.
- Closing line: You get all three in every evaluation.
- Review-layer note (toggle on only): "Exact license titles and numbers to be confirmed against the license certificates."
- Do not write "unique", "rare", "only" or any comparison with other psychologists.

### Process: four steps

H2 unchanged: From first call to final report in about [six to eight weeks]

1. **A 15-minute consultation.** 15 minutes · free · by [phone or video]. Body unchanged.
2. **Intake interview.** [60 to 90 minutes] · in person or by telehealth. Body unchanged.
3. **Testing.** [4 to 8 hours across one or two visits] · in person in Dublin. Body unchanged.
4. **Your report and feedback session.** About [two to three weeks] after testing · [60 to 90 minutes] · in person or by telehealth. Body: Between testing and this meeting I score every measure and write your report, which is most of the work. Then I explain the results, answer every question you have, and go through the recommendations one at a time. You leave with the full written report. [Teens are welcome to join for part or all of the conversation.] [One follow-up call within 30 days is included.]

The note beneath the steps is unchanged. After the steps, repeat the two contact buttons.

### Private pay: the "no diagnosis" point, reworded

Fees section 2, second gain. Replace the heading "No diagnosis required" and its body with:

- Heading: **A diagnosis only if it fits**
- Body: Insurance pays for testing only when it is "medically necessary", which in practice means a diagnosis has to go on the claim. Here, nothing depends on one. If a diagnosis fits, I make it and document it clearly, so a school, physician or college can act on it. If it doesn't, you still leave with a full explanation and a plan.

Home section 7 ("Private pay, by design"): replace the sentence "A diagnosis is never a condition of being seen." with "You receive a diagnosis only if one fits."

### Meet Dr. Emily

- H2: I'm *Dr. Emily*
- Body: as `home.md` section 5, with the second paragraph shortened to "I also hold licenses in clinical counseling and school psychology, which is why my reports read as they do: one view from three trainings." because the Three licenses section now carries the detail.
- Pull quote band: the new quote from point 11.
- Welcome card: point 13.

### Future sections (review layer only)

- **Videos.** H2: Watch. Three video cards. First card title: "A welcome from Dr. Emily".
- **In the Media.** H2: In the media. A ruled list of four rows: outlet · title · date. All placeholder.
- **Workshops & Trainings.** H2: Workshops and trainings. Intro: I give talks and workshops for schools, parent groups and organizations. Three cards: topic · audience · length. Button: "Ask about a date" (mailto).
- **Insights.** The existing Read and Listen cards.

## Motion and devices, per version

All motion runs once or is user-paused, never loops unattended for more than five seconds without a pause control, is `aria-hidden` where decorative, and shows its finished state with no movement under `prefers-reduced-motion`. Keep the hero's soft-focus-to-sharp headline in all three.

**B1. Deep**
- Band (replaces the word band): one large line on a sage band, "Evaluations for *ADHD*", where the italic word cross-fades through ADHD, autism, dyslexia, learning differences and ends on "what's really going on". A pause button; the full list is in the markup for screen readers; static list under reduced motion.
- Process: a tangled, scribbled line at the top of the section that pulls straight as the visitor scrolls and runs down beside the four numerals, ending in the leaf sprig. Labels: "Questions" at the tangle, "A clear plan" at the end. Draw it in SVG with `stroke-dashoffset` or path morphing; it must look hand-drawn and elegant, not like a wire diagram.
- Office photo: contained to the text column, with the sign's thick green frame offset behind it and a soft shadow, caption in small capitals beneath.

**B2. Light**
- Band: the Three licenses section is the motion piece. Three thin labelled lines (Psychologist, Clinical Counselor, School Psychologist) draw in from the left and merge into one bold line that ends at "Your evaluation". Triggered once on scroll.
- Process: "coming into focus". A page-shaped card titled "Your report" that begins blurred and sharpens in four stops as the visitor scrolls the four steps, ending crisp with three readable lines: "What I found", "Why", "What to do next". A four-tick progress rule beneath it. It echoes the hero headline's blur-to-sharp.
- Office photo: set like a hung picture: a cream mat, a thin deep-green frame, a soft drop shadow, on a sage-tint band, with a small engraved-style caption plate.
- Because the hero is cream, the header is cream with the green logo; keep at least two deep-green bands lower on the page so the boldness of B survives.

**B3. Split**
- Band: three or four large figures that count up once when scrolled into view: "3 licenses", "1 psychologist", "[21 to 25] hours on a comprehensive evaluation", "[2 to 3] weeks to a first appointment". Lining numerals at B's display size.
- Process: a path with four milestones. A line that fills as the visitor scrolls, a dot per step that turns solid, a time marker under each ("Day 1", "[Week 1 to 2]", "[Week 3 to 4]", "[Week 6 to 8]"), and the sprig gaining a leaf at each step. Horizontal above the steps on desktop, vertical beside them on phone.
- Hero right half: the "A welcome from Dr. Emily" card over the office photo, which sits in the sign frame with a shadow. After the shoot the portrait replaces the photo.
- Office photo elsewhere on the page: a smaller framed inset with an overlapping caption card, never full width.

## Report

Commit to your own branch and push. Send the lead "REPORT: B1" (or B2, B3) with: branch and commit; five lines on the design; how each of the 15 points was handled, one line each; known weak spots; anything you would do differently from this brief and why.
