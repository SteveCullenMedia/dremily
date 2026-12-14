# Notes on the three reading pages

For Steve, Dr. Emily and her lawyer. Covers `/privacy-practices/`, `/privacy/` and `/accessibility/`.

Files: `src/pages/privacy-practices.astro`, `src/pages/privacy.astro`, `src/pages/accessibility.astro`, `src/styles/doc.css`, `src/scripts/doc.js`, `src/components/DocToc.astro`, `src/components/DocEnd.astro`. No other file was touched.

Contents

1. Launch blockers
2. Notice of Privacy Practices: change table
3. Notice of Privacy Practices: questions for Dr. Emily and her lawyer
4. Website Privacy: where each statement comes from, and questions
5. Accessibility Statement: research, and questions
6. Design
7. What was tested, and what was not

## 1. Launch blockers

1. **The notice has no effective date.** The notice itself says "The effective date of the Notice will be posted on the first page." None has been given, and none was invented. Set `effectiveDate` at the top of `src/pages/privacy-practices.astro` (for example `'January 4, 2027'`); the line "Effective date: …" then appears under the title, on screen and on paper. While it is `null` nothing is shown.
2. **The notice has not had legal review.** It is another organization's 2020 template with the practice's name, address and phone number put in. Section 3 lists what a lawyer should look at.
3. **Website Privacy has no "last updated" date.** Same mechanism: `lastUpdated` at the top of `src/pages/privacy.astro`, `null` for now, not shown while null. Set it at launch.
4. **Website Privacy describes the merged launch build, not this branch alone.** It says the site counts visits anonymously and that the Contact page's map is served by this site. Both are other sessions' work. Before launch, read the page against the merged build (section 4 lists each statement).

## 2. Notice of Privacy Practices: change table

Source: `source-material/notice-of-privacy-practices-template.pdf` (four pages). Everything not in this table is the template's wording, word for word and in the template's order. This was checked by machine: the text of the built page was compared with the text of the PDF, word by word (2,111 words), and the differences found are exactly rows 3 to 13.

| # | Where | Template | Page |
| --- | --- | --- | --- |
| 1 | Page header | "DEPARTMENT OF PSYCHOLOGY" and "Psychological Services Center" (with the other organization's styling) | Removed. The notice is headed "Dr. Emily Wojniak-Heselton, LLC". |
| 2 | Title | "NOTICE OF PRIVACY PRACTICES" (capitals, on a red bar) | "Notice of Privacy Practices" (same words; set in the site's heading style) |
| 3 | Right to Request Restrictions | "in writing to the Clinic Director, Psychological Services Center, 105 Psychology, 1835 Neil Ave, Columbus, Ohio 43210." | "in writing to Dr. Emily Wojniak-Heselton, LLC, 6055 Tain Drive, Suites 205-206, Dublin, Ohio 43017." |
| 4 | Right to Request Confidential Communications | the same words as row 3 | the same replacement as row 3 |
| 5 | Right to Review and Copy | "in writing to the Clinic Director, Psychological Services Center, 105 Psychology, 1835 Neil Ave, Columbus, Ohio 43210." | "in writing to Dr. Emily Wojniak-Heselton, LLC, 6055 Tain Drive, Suites 205-206, Dublin, Ohio 43017." |
| 6 | Right to Review and Copy, last sentence | "appeal this decision in writing to the Clinic Director." | "appeal this decision in writing to Dr. Emily Wojniak-Heselton, LLC." |
| 7 | Right to Amend | "Submit your request to the Clinic Director, Psychological Services Center, 105 Psychology, 1835 Neil Ave, Columbus, Ohio 43210." | "Submit your request to Dr. Emily Wojniak-Heselton, LLC, 6055 Tain Drive, Suites 205-206, Dublin, Ohio 43017." |
| 8 | Right to an Accounting of Disclosures | "in writing to Clinic Director, Psychological Services Center, 105 Psychology, 1835 Neil Ave, Columbus, Ohio 43210." | "in writing to Dr. Emily Wojniak-Heselton, LLC, 6055 Tain Drive, Suites 205-206, Dublin, Ohio 43017." |
| 9 | Right to a Paper Copy of This Notice | "please contact Clinic Director, Psychological Services Center, 105 Psychology, 1835 Neil Ave, Columbus, Ohio 43210." | "please contact Dr. Emily Wojniak-Heselton, LLC, 6055 Tain Drive, Suites 205-206, Dublin, Ohio 43017." |
| 10 | For Treatment, fifth item | "outside of our service center" | "outside of our practice" |
| 11 | Research (twice) and Law Enforcement (once) | "one of the missions of our clinic"; "outside our clinic"; "occurring at our clinic" | "our practice" in all three |
| 12 | Complaints, first paragraph | "to Clinic Director, Psychological Services Center, 105 Psychology, 1835 Neil Ave, Columbus, Ohio 43210 or (614) 292-2345." | "to Dr. Emily Wojniak-Heselton, LLC, 6055 Tain Drive, Suites 205-206, Dublin, Ohio 43017 or 614.285.7511." (the number is a telephone link) |
| 13 | Two line-break hyphens | "work-­ related" (Workers' Compensation); "by e-mail" broken over two lines as "e-" / "mail" (Complaints) | "work-related"; "by email". The PDF's own text layer reads "email", and the template writes "Email" and "email" everywhere else. Say so if "e-mail" is wanted. |
| 14 | Page footers | "Notice of Privacy Practices & Acknowledgment V1.1 (7.23.20)" on page 1, "V1 (7.17.20)" on pages 2 to 4 | Removed |
| 15 | Effective date | none shown | none shown (launch blocker 1) |

In rows 3 to 7 the word "the" before "Clinic Director" is dropped with it, because "to the Dr. Emily Wojniak-Heselton, LLC" does not read. The university is not named anywhere on the page or in its code.

Not changes of wording, for completeness: the template's italic run-in titles ("Right to Amend.") are set in the site's italic display face; its two levels of bullets are kept as two levels; the heading "Additional uses and disclosures for which authorization or opportunity to agree or object is not required by HIPAA." keeps its full stop and sits at the same level as the other headings, as in the template; apostrophes are the template's own, character for character. Added around the notice, outside its text: "Back to the home page" (top and end), the "On this page" index (the notice's own headings), the "Print this notice" button, and the links to the other two pages at the end.

## 3. Notice of Privacy Practices: questions for Dr. Emily and her lawyer

Each of these passages is on the page exactly as the template has it. They were written for a university training clinic and may not fit a solo private practice.

1. **Research.** "Research is one of the missions of our practice…" and the second paragraph about researchers, a "specialized internal review board or privacy board" and reviewing records without authorization. Does the practice use client records for research at all? (The Media page mentions research Dr. Emily has done; whether that involves practice records is for her to say.)
2. **"student trainees"** (For Treatment, first item): "doctors, nurses, technicians, student trainees, and other people who help with your care." Are there any?
3. **Medical examples** in For Treatment: "prescriptions, lab work, and X-rays", and the cardiologist example. Accurate as examples, but they describe a medical setting.
4. **"available at registration locations"** (Our Duties, Notice Changes). The practice has one office and no registration desk that we know of.
5. **"posted at our web site" / "on the first page"** (same item). True once the page is live and the effective date is set.
6. **Email.** "We ask you not to use your personal email in contacting our Health Care Providers." The website has many "Email me" buttons and gives `emily@dremilywh.com` throughout. Either the notice or the site should change, or the two should be reconciled in wording (for example, email for scheduling questions only). Also "our Health Care Providers" is plural.
7. **"our health care provider may decide"** (Right to Review and Copy) and **"reporting crimes occurring at our practice"** (Law Enforcement): fine in substance; noted because the wording was written for an institution.
8. **Who receives requests.** The template names an officer ("Clinic Director"). As instructed, the page names the company. HIPAA asks a notice to give a contact person or office and a telephone number; the lawyer may want "Privacy Officer" or Dr. Emily's name and title here. Only the Complaints paragraph gives the phone number.
9. **Federal complaint contacts.** The Complaints section gives a Washington address, a toll-free number, an email address and the Region V office in Chicago with voice, fax and TDD numbers, all as of 2020. They were not verified and are not links. The Office for Civil Rights has reorganised its regional offices and contact numbers since then; please check every detail against hhs.gov before launch.
10. **Rules changed since 2020.** The template is dated July 2020. Federal privacy rules have been amended since (among them, changes to what a notice must say about substance use disorder records). Ohio law on mental health records and psychologist–client confidentiality is in places stricter than HIPAA and the template does not mention it. The lawyer should say whether additions are needed.
11. **Minors and personal representatives.** The practice sees children and teens. The template says nothing about parents, guardians or a minor's own rights.
12. **Psychotherapy notes** are mentioned once ("Most uses and disclosures of psychotherapy notes … require your authorization"). Enough for this practice?
13. **Acknowledgment.** The template's footer calls it "Notice of Privacy Practices & Acknowledgment", but no acknowledgment form came with it. Presumably clients acknowledge receipt in the client portal; nothing was built for it.
14. **The address** is written "Dublin, Ohio 43017" inside the notice (the template spells the state out) and "Dublin, OH 43017" in the site's footer.
15. **Paper copies.** The notice promises a paper copy on request. The print button and print stylesheet produce a clean five-page copy (Letter).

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
