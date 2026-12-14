# Notes on the three reading pages

For Steve, Dr. Emily and her lawyer. Covers `/privacy-practices/`, `/privacy/` and `/accessibility/`.

Files: `src/pages/privacy-practices.astro`, `src/pages/privacy.astro`, `src/pages/accessibility.astro`, `src/styles/doc.css`, `src/scripts/doc.js`, `src/components/DocToc.astro`, `src/components/DocEnd.astro`. No other file was touched.

Contents

1. Launch blockers
2. Notice of Privacy Practices: where the words come from
3. Notice of Privacy Practices: questions for Dr. Emily and her lawyer
4. Website Privacy: where each statement comes from, and questions
5. Accessibility Statement: research, and questions
6. Design
7. What was tested, and what was not

## 1. Launch blockers

1. **The notice has not had legal review.** It is the practice's own notice, in effect since 6/11/2025, carried over unchanged (section 2). Section 3 lists what a lawyer should look at; the first item is whether a notice written before the federal rule changes of February 2026 is still complete.
2. **Website Privacy describes the anonymous counting and the Contact page's map.** Re-read it against the built site whenever either changes (section 4).

Dates, as Steve instructed on 14 December 2026: the notice keeps its own sentence "This notice went into effect on 6/11/2025." and adds "Last updated: December 14, 2026." (`lastUpdated` at the top of `src/pages/privacy-practices.astro`). Website Privacy reads "Last updated: December 14, 2026" (`lastUpdated` in `src/pages/privacy.astro`).

## 2. Notice of Privacy Practices: where the words come from

**History.** The first version of this page adapted a template Steve supplied (`source-material/notice-of-privacy-practices-template.pdf`, another organization's notice from 2020). On 14 December 2026 Steve decided the practice's own existing notice should be used instead. The template version is in the repository's history (commits `e18d54f` and `cf6d8f1`) and is no longer on the site.

**Source.** `reference/current-site/notice-of-privacy-practices.pdf`, the notice on the practice's current website, as carried into `content/pages/notice-of-privacy-practices.md`. The page file is generated from that text so that no sentence is retyped. A word-by-word comparison of the built page with the PDF's text (1,628 words from "I. My pledge" to the end of section VI) shows only the differences in this table:

| In the PDF | On the page | Why |
| --- | --- | --- |
| Section headings in capitals with a colon or full stop ("I. MY PLEDGE REGARDING HEALTH INFORMATION:") | Sentence case, no closing punctuation ("I. My pledge regarding health information") | Headings; same words |
| The two capitalized statements at the top | Sentence case, in the opening band | Same words |
| List numbers (1 to 10) and letters (a to h), which the PDF's text layer partly drops | Shown by the page's numbered and lettered lists | Same order, same numbering |
| "For Treatment Payment, or Health Care Operations" | "For Treatment, Payment, or Health Care Operations" | Missing comma |
| "Made.You" | "Made. You" | Missing space |
| "the right get a paper copy" | "the right to get a paper copy" | Missing word |
| "dremilywh.comemily@dremilywh.com" | "dremilypsych.com" (a link to the home page) and "emily@dremilywh.com" on separate lines | Run together in the PDF; the website address is the new site's |
| "Acknowledgement of Receipt of Privacy Notice … BY SIGNING BELOW …" | Left off | It is the intake form's tick box and signature line; a public page has neither. It stays in the client portal's paperwork. |
| (nothing) | "Last updated: December 14, 2026." | Steve's instruction |

Nothing else was added, removed, reworded or reordered. In particular nothing from the template version was kept.

To rebuild the page after a change to the text: `python3 tools/make-notice.py ..` (from `site/`), then `npm run build`, then `python3 tools/check-notice.py dist/privacy-practices/index.html notice.txt`, where `notice.txt` comes from `pdftotext -layout` on the PDF. Checked on 14 December 2026 in Chromium at 1440 and 390 wide, reduced motion and motion on: one `<h1>`, no sideways scroll, 0 console errors, nothing loaded from another site. Where section 7 below speaks of the notice's word count and printed length it describes the earlier template version.

## 3. Notice of Privacy Practices: questions for Dr. Emily and her lawyer

None of these was changed on the page.

1. **Date and current rules.** The notice is dated 6/11/2025. The content rules for these notices changed with a 16 February 2026 compliance date, so it may pre-date them. A lawyer should check it against the current federal model notice. If the wording changes, the effective date changes with it; "Last updated" alone records only that the page was republished.
2. **Sections that appear to be missing.** No section on how to make a complaint (to the practice and to the U.S. Department of Health and Human Services, without retaliation), no named contact person or phone number for questions, no statement of the right to be told of a breach, and no statement that other uses need written authorization which can be revoked. These are standard parts of such a notice. They were not added.
3. **The fourth bullet under "I am required by law to".** "I can change the terms of this Notice…" is a reserved right, not a legal duty, but sits in that list.
4. **"about your child".** Under Lawsuits and Disputes the notice says "health information about your child", where the rest says "about you".
5. **"we would be permitted".** The treatment example switches from "I" to "we".
6. **A sentence fragment.** "Because therapists and other health care providers need access to the full record… in order to provide quality care." has no main clause.
7. **"who have direct treatment relationship".** Probably "a direct treatment relationship".
8. **"As a psychotherapist".** Used twice. Her protected title is Licensed Psychologist.
9. **Psychotherapy notes.** The notice says "I do keep 'psychotherapy notes'". Confirm.
10. **Research disclosures** (section IV, item 7). Confirm it applies to this practice.
11. **Section V** is a numbered list with one item.
12. **The acknowledgement block** was left off the page (section 2). Confirm clients still acknowledge receipt in the client portal.
13. **Address form.** The notice writes "6055 Tain Dr."; the rest of the site writes "6055 Tain Drive".
14. **Email.** The notice gives `emily@dremilywh.com`. If the practice's email address changes, this page changes with it.
15. **Minors.** The practice sees children and teens; the notice says nothing about parents, guardians or a minor's own rights.
16. **Paper copies.** The notice promises a paper copy on request. The print button and print stylesheet produce a clean copy.

## 4. Website Privacy

**The SimplePractice section.** The live page at `https://www.dremilywh.com/privacy` was fetched and read in full. It is not a short message: it is SimplePractice's complete "Client Portal Privacy Policy" (about 4,000 words, "Last Updated: September 2, 2022"), shown inside the practice's SimplePractice-hosted site. The new page gives it its own labelled block, "SimplePractice's Client Portal Privacy Policy, in summary": seven points in plain words, each traceable to a section of the policy (who it covers: introduction; what is collected: section 2; uses: section 3; sharing: section 4; cookies and Do Not Track: section 6; choices and state rights: sections 5, 8 and 9; retention and security: section 7). The block says it is a summary and that the policy itself is what applies. Nothing was pasted from the policy.

The link "Read SimplePractice's Client Portal Privacy Policy in full" goes to `https://emily-wojniak-heselton.clientsecure.me/privacy`, the same document on the client portal's own address (fetched: it returns the same policy). The live page points to no other full policy; its only links are `privacy@simplepractice.com` (kept in the summary) and a request form. The portal address was chosen over `www.dremilywh.com/privacy` because the old site's domain may stop serving that page once the new site launches.

**The rest of the page** states only the facts supplied, in the first person:

| Section | Statement | True because |
| --- | --- | --- |
| What this website does not do | No forms, no accounts; nothing typed is sent | No `<form>` on any page; the estimator's choices stay in memory (`site.js` header) |
| | No cookies; no advertising trackers | Footer already says so; no script sets one |
| | Nothing loaded from other companies, including the Contact page's map | Content Security Policy in `public/_headers`. **The map is another session's work: confirm after the merge.** |
| What your browser keeps | Three `sessionStorage` markers | `fx` and `fx-wipe` are in this checkout (`fx-boot.js`, `fx.js`). **The "already counted" marker is another session's work: confirm.** |
| Anonymous counting | What is counted, what is kept, Global Privacy Control and Do Not Track, where the totals stay | **All from the brief; none of it is in this checkout. Confirm against the merged build, item by item.** |
| Hosting | Cloudflare processes each request's network address | Supplied |
| Email | Links open the visitor's mail app; email is not secure | Supplied |
| Client portal | Personal things go in the portal, under SimplePractice's policy and the Notice of Privacy Practices | Supplied |
| Links to other sites | SimplePractice, LinkedIn, Google Maps, Apple Maps, cms.gov, the pages on Media | Supplied. **Google Maps and Apple Maps links are on the Contact page (another session): confirm.** |

Left out on purpose: governing law, children's privacy, data-subject rights, "we may change this policy" and similar boilerplate. Each would assert something nobody has told us.

Questions:

1. Is `emily@dremilywh.com` staying as the contact address when the site moves to `dremilypsych.com`? (Already raised in `NOTES.md`.)
2. The summary says of changing or deleting portal information that the policy asks clients to contact their provider, "which here means me". Is Dr. Emily content to be named as that contact?
3. The page says the SimplePractice policy "gives its date as September 2, 2022". If SimplePractice republishes its policy, the summary needs re-reading.
4. The opening line, "This website does not collect private information", follows Steve's description. The anonymous counts (page, day, referring domain, approximate place, device type) are described in full further down; a lawyer may prefer the opening to say "does not ask you for personal information".

## 5. Accessibility Statement

**Research.** Statements read (through a fetch tool, by a research helper; used for scope and tone only, no text copied):

- Ohio Therapy, North Canton: `https://www.ohiotherapy.org/accessibility-statement`
- PMA Assessment & Counseling, Cleveland: `https://www.pmapsychological.com/accessibility`
- Safe Mind Counseling, Cleveland: `https://www.safemindcounseling.com/accessibility-statement`
- Multiplicity of the Mind / Appleton Counseling & Consultation, Dublin: `https://multiplicityofthemind.com/accessibility-statement/`
- Strive CLE Counseling, Westlake: `https://striveclecounseling.com/` (the statement opens from the footer)
- Sandstone Counseling, Uniontown: `https://www.sandstonecounselingoh.com/accessibility`

What they have in common: a sentence of commitment, a named standard (five of six; WCAG 2.1 AA in four, 2.2 AA in one), hedged wording rather than a claim of conformance, and a way to report a problem by phone or email. About half list specific measures. Rare: known limitations (one), a promised response time (two), the office building (one), a date (none), a caution about sending health details by email (one). They run from 70 to 350 words; two or three are a website vendor's template. Statements are uncommon on Ohio private-practice sites, and most of those found belong to counselling practices.

**What the page does with that.** It covers the common ground (aim, standard, measures, report a problem) and adds the two things readers are rarely given: a plain account of what has and has not been checked, and which parts are run by others. It is about 300 words. It states only the supplied facts. It does not claim conformance, promises no response time, mentions no overlay or widget (there is none), and says nothing about the office. It borrows one idea from the research, in its own words: a line asking people to leave sensitive health details out of an email, which matches what Website Privacy says about email.

Questions:

1. **The office.** People look for this here, and one of the six practices gives it. Suites 205-206 are upstairs: is there a lift? Accessible parking? A step-free entrance? Accessible toilets? Nothing is said until Dr. Emily answers; a short "Visiting the office" section can then be added.
2. **Other accommodations** (an interpreter, materials in another format, telehealth in place of an office visit). Nothing is promised. Does Dr. Emily want to say anything?
3. **An independent audit.** The page says there has not been one. If one is commissioned, the "What has been checked" section should be rewritten around it. Screen readers have not been run against the site (`NOTES.md`, section 6) and colour contrast was not re-measured for the launch build; the statement claims neither.
4. **A date.** None of the Ohio statements carries one and none was asked for. One can be added the same way as on the other two pages.
5. The "Tell me about a problem" email link opens a message with the subject "Website accessibility". Say so if a plain link is preferred.

## 6. Design

Same design language as the rest of the site, nothing new: a deep-green opening band (the header runs into it, as on the 404 page) with the label, an `.h-xl` title with the accented words in `<em>`, a lede and a faint sprig; then a cream band with the "On this page" index beside a reading column of about 41rem (roughly 75 characters a line). The index is a framed cream panel; from 64rem wide it stays in view beside the text and underlines the section being read; below that it sits above the text. Section headings are in Playfair Display with a hairline rule above; list markers are small sage squares (hollow for the second level); square corners throughout; only colours from the existing tokens.

Motion: none added. The title rises word by word like every `.h-xl` on the site, and the page-to-page sheet works as elsewhere. No fields, leaves, motes or scroll scenes.

"Back to the home page" is the first thing in the page and the last (plus the logo in the header).

Print (`@media print` in `doc.css`): the document only. Header, navigation, contact bar, footer, index, back links, the print button and the sprig are removed; black on white, 11pt, headings kept with their text. The notice prints on five Letter pages, Website Privacy on four, the Accessibility Statement on two.

`doc.js` does two things: shows and wires the print button, and marks the current section in the index. Without scripts the pages are complete and the button stays hidden.

## 7. What was tested, and what was not

Chromium (headless), `npm run build`, `dist/` served with `_headers` applied so the Content Security Policy was enforced.

| Check | Result |
| --- | --- |
| Build | Clean, 8 pages. |
| The notice against the PDF | Word-by-word comparison of the built page with the PDF's text: the only differences are rows 3 to 13 of the change table. The four PDF pages were also read by eye. |
| Three pages × 1440×900 and 390×800 × motion on, switched off, reduced motion (18 combinations) | 0 console errors; no request to any other site; one `<h1>`; headings in order (h1, then h2s); nothing left invisible after reading to the end. Screenshots of the top of each and of the middle of each page were looked at. |
| Sideways scrolling | None at 1440, 1024, 768, 390 or 360 on any of the three. |
| Keyboard | Tab order on each page: skip link, header, "Back to the home page", (print button), the index, the links in the text, the end links, footer, contact bar. Every stop is on screen and has the 3px focus outline. The skip link moves focus to the main content. An index link lands its heading just below the header and marks itself current. |
| Print | Print-layout screenshots and PDFs of all three, with motion on and switched off: only the document shows; the title is complete in both. |
| Scripts off | Page complete; print button hidden. |

Not tested:

- **Safari, Firefox, real phones, real printers.** Chromium only. Print in particular should be tried once from Safari and from a phone.
- **Screen readers.** Not run. Markup is plain headings, lists, `nav`, `address` and links.
- **Contrast** was not measured with a tool. Text colours are the existing tokens on the existing bands (ink and deep green on cream, cream on green), the same pairs the rest of the site uses.
- **The site's own `tools/audit.mjs`** was started and produced no output within five minutes, so it was stopped; it was not investigated (the tools are off limits). The checks above cover the same points for these three pages. `/contact/` is linked from the footer and is not in this checkout.
- **Links out** (`clientsecure.me/privacy`) were fetched once to confirm they answer; `www.dremilywh.com/privacy` was fetched once to read it. Nothing about the project was sent.
- **The anonymous counting, the Contact page map and the "counted" marker** described on Website Privacy are not in this checkout and could not be checked against the page.
