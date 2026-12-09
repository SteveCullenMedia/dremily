# REPORT: inner pages

First-draft copy for every page of the site except Home and Fees.

- **Branch:** `claude/inner-pages-copy`
- **Commit:** page copy complete at `c29fdba`; this README was added in the commit after it (the branch head).
- **Pull request:** none opened, as instructed.
- **Facts to confirm:** 52 (numbered list below).
- **Checks run:** every page title is under 60 characters and every meta description under 155; every section that contains an asterisk has its note directly beneath; no "struggling", "problems", "what's wrong", "harder than it should be", superlatives, testimonials or "Buckeye"; "Emily" never appears without "Dr." outside the email address, the credentials line and the legal name; the two contact buttons carry the ROUND-3 second lines everywhere.
- **Not checked by anyone else yet:** the copy has had no legal or clinical review. The Notice of Privacy Practices concerns below need counsel.

## Files

| File | Page | URL | Approx. words in file |
| --- | --- | --- | --- |
| `evaluations.md` | Evaluations overview | `/evaluations/` | 860 |
| `evaluations-adhd.md` | ADHD evaluations | `/evaluations/adhd/` | 750 |
| `evaluations-autism.md` | Autism evaluations | `/evaluations/autism/` | 780 |
| `evaluations-dyslexia-learning.md` | Dyslexia and learning evaluations | `/evaluations/dyslexia-learning/` | 740 |
| `evaluations-comprehensive.md` | Comprehensive diagnostic evaluations | `/evaluations/comprehensive/` | 680 |
| `evaluations-mental-health.md` | Mental health evaluations (anxiety, mood, OCD) | `/evaluations/mental-health/` | 700 |
| `evaluations-iee.md` | Independent Educational Evaluations | `/evaluations/independent-educational-evaluation/` | 800 |
| `therapy.md` | Therapy (teens 15+ and adults) | `/therapy/` | 740 |
| `consultation-training.md` | Consultation and training | `/consultation-training/` | 670 |
| `how-it-works.md` | How it works | `/how-it-works/` | 940 |
| `about.md` | About Dr. Emily | `/about/` | 600 |
| `contact.md` | Contact | `/contact/` | 520 |
| `faq.md` | FAQ | `/faq/` | 1,190 |
| `in-the-media.md` | In the Media | `/media/` | 420 |
| `workshops-trainings.md` | Workshops and Trainings | `/workshops/` | 410 |
| `notice-of-privacy-practices.md` | Notice of Privacy Practices | `/notice-of-privacy-practices/` | 1,820 |
| `good-faith-estimate.md` | Good Faith Estimate | `/good-faith-estimate/` | 490 |
| `website-privacy.md` | Website privacy | `/privacy/` | 500 |
| `accessibility.md` | Accessibility statement | `/accessibility/` | 470 |

Word counts include the title, meta description, labels and the repeated button blocks (60 to 100 words a page), so the visible body copy is lower. How it works and FAQ run long on purpose: the brief asked for the process "in more depth" and for the full set of questions.

## The five decisions I was least sure about

1. **The fee for mental health evaluations.** ROUND-3 gives no figure for this page. I did not invent one. The page says, in brackets, that most fall within the comprehensive range ($2,250–$3,150\*) and that the fee is put in writing first. Dr. Emily needs to say what the fee is, and whether these evaluations are for all ages (also bracketed).
2. **The email caution.** ROUND-2 point 14 removed "please don't include clinical details in email" at the client's request. Research report 03 (B6, launch checklist item 6) lists a no-clinical-details line as a compliance requirement. I followed the client's decision on every marketing page and on Contact, and put one factual sentence on the Website privacy page ("Ordinary email is not encrypted from end to end, so the client portal is the more private place…"). The lead should decide whether that is enough.
3. **The Good Faith Estimate page.** "Carried over from the current site" amounts to one sentence and a link, which the research says is too thin. I kept that sentence and link word for word, added the federal model notice exactly as recorded in research report 03, and wrote a short, separate "How this works in my practice" section. The model text must be re-downloaded from cms.gov before launch, because the research could not confirm whether it changed in 2026.
4. **The Notice of Privacy Practices.** I changed formatting and four obvious typos only (listed below) and rewrote nothing. I moved the "Acknowledgement of Receipt… BY SIGNING BELOW" block to a marked section at the end with a recommendation to leave it off the public page, because a web page has no box to tick. That is a recommendation, not a deletion: the text is still in the file.
5. **Where the asterisks stop.** I followed ROUND-3's own examples: asterisks on fee figures, weeks, session lengths and the report turnaround; none on the free "15 minutes" (it is in the button label and step 1 is shown without one) or on "I reply within [one business day]" (shown without one in ROUND-3). If Dr. Emily wants those covered too, it is a mechanical change.

Smaller calls worth a glance: In the Media and Workshops are two pages as the task asked (the research suggested one combined page); the IEE page states only the legal points the research verified and says it is not legal advice; "what moves the fee" lines on four evaluation pages are carried from the earlier Fees draft and are bracketed; the accessibility "What has been done" list describes the intended build and must be checked against the finished site; nothing is written about Medicare, college or exam accommodations, or gifted testing, because none is confirmed.

## Conventions in these files

- `[Square brackets]` mark a fact that could not be verified from the repo. The words inside are a plausible placeholder.
- `\*` is the ROUND-3 asterisk on a time frame or fee. The note sits directly under the same section.
- Lines starting with `>` are notes for the build, not page copy.
- "Contact buttons" blocks show where the two buttons go. Labels and second lines never vary: **Request a free 15-minute consultation** / By phone, video or in person, and **Email me** / emily@dremilywh.com.
- Recurring sentences (emergencies, telehealth, consultation, no promises) are word for word from `content/concepts/microcopy.md` section 10.

## Facts to confirm

### Timing and process

1. Consultation usually available within [one week]. (evaluations, how-it-works, contact, faq)
2. First appointments typically within [two to three weeks]. (evaluations, how-it-works, faq)
3. Intake interview length: [60 to 90 minutes]. (how-it-works)
4. Testing: [4 to 8 hours across one or two visits]. (how-it-works, faq)
5. Email and voicemail reply time: [one business day]. (contact, how-it-works, comprehensive, media, workshops, accessibility)
6. [Teens are welcome to join for part or all of the feedback conversation.] (how-it-works; also stated on the autism page)
7. [One follow-up call within 30 days is included.] (how-it-works)
8. Availability line: Now scheduling [January 2027]. (evaluations)
9. Unbracketed process details I wrote from general practice, for Dr. Emily to read closely: a child's intake is usually with parents or caregivers; testing has breaks; the "what to bring" lists; the suggested words for telling a child. (how-it-works, autism, faq)
10. Medication on testing day: [discussed at intake; any change is a decision for you and the prescriber]. (how-it-works, adhd)
11. Report contents: [score tables at the back], and whether the section list matches her reports. (how-it-works)
12. Cancellation policy: [48 hours' notice]. (faq)
13. Consent policy for a child whose parents live apart. No answer written. (faq)

### Fees

14. Therapy fee [$250] per session, and session length [50 minutes]. (therapy)
15. Therapy frequency: [weekly or every other week]. (therapy)
16. Caregiver consultation fee [$250], length [50 minutes], [one to three sessions typical], [written summary provided], and that sessions are with the caregiver only. (consultation-training)
17. Mental health evaluation fee: [within the comprehensive range of $2,250–$3,150]. (mental-health)
18. "What moves the fee" for ADHD, autism, dyslexia and learning, and comprehensive evaluations. (four evaluation pages)
19. IEE when the district pays: [she works with the district's contract and billing; districts may have a fee limit]. (iee)
20. Good Faith Estimate practice: [an updated estimate is sent before any further work if the cost would change]. (good-faith-estimate)
21. Medicare and Medicaid position. Nothing is written; the research says to confirm opt-out status before the site says "private pay" to everyone.

### Services and scope

22. Mental health evaluations are offered to [children, teens and adults]. (mental-health)
23. Learning evaluations cover [dysgraphia and dyscalculia] by name. (dyslexia-learning)
24. IEE: [she can observe at school], [she can join the team meeting], [she sends districts her credentials and fee], [deadline handling], and that she sees families from across Central Ohio. (iee)
25. IEE: "I have worked as a school psychologist" (stated without brackets, from the ROUND-3 time line). Confirm the wording she prefers. (iee)
26. IEE: [the Ohio Department of Education and Workforce parents' guide] exists and should be linked. (iee)
27. Teen therapy and parents: [what stays private is agreed at the start]. (therapy)
28. Training audiences: [community organizations, clinics and workplaces]. (consultation-training)
29. Training topics, four placeholders. (consultation-training)
30. Training logistics: [planning call], [in person in Central Ohio or online; about an hour or half-day]. (consultation-training)
31. Whether college or exam accommodation evaluations and gifted testing are offered. Not written.

### About Dr. Emily

32. Settings worked in: [counseling practices, schools, a hospital grief-support program, early childhood programs and a university classroom]. (about)
33. Time line years: [2016], [2020], [2022], [2024], [2025], and the wording of each marker. (about)
34. Third license title: [Licensed School Psychologist (LSP)], exactly as issued. (about)
35. Whether license numbers are shown. (about)
36. [MA, Clinical Counseling, Ashland University]. (about)
37. Psychology Today profile link. (about)
38. The office description (armchairs, sofa, daylight, moss art) matches the photographs; confirm it is how she would describe it. (about)

### Contact and office

39. Office hours. (contact)
40. Parking. (contact)
41. Arrival directions: floor, stairs or elevator, waiting area. (contact)
42. Building access: step-free entrance, elevator, accessible parking. (contact, accessibility)

### Media and workshops

43. Interview topics offered to journalists, four placeholders. (in-the-media)
44. Portraits available to the press. (in-the-media)
45. All media entries, workshop cards, dates and past talks are placeholders. (in-the-media, workshops-trainings)
46. Continuing education credit: assumed not offered. (workshops-trainings)

### Website privacy and accessibility

47. Practice mailbox is [Google Workspace under a signed business associate agreement]. (website-privacy)
48. Host [Cloudflare], video host, and whether any analytics tool is used. (website-privacy)
49. Effective and review dates. (website-privacy, accessibility)
50. Accessibility: [videos captioned], [PDF and web versions of the notice], [how the site was checked], [review once a year]. (accessibility)
51. Time to fix a reported barrier: [ten business days]. (accessibility)
52. The federal Good Faith Estimate model notice wording is current. Re-download from cms.gov. (good-faith-estimate)

## Notice of Privacy Practices: changes made and concerns

### Changes made (formatting and obvious typos only)

- Restored the list numbers and letters that the PDF's text layer drops (they are visible on the PDF pages).
- "dremilywh.comemily@dremilywh.com" separated into the web address and the email address.
- "For Treatment Payment, or Health Care Operations" given its missing comma: "For Treatment, Payment, or Health Care Operations".
- "10 Appointment reminders…" made item 10 of section IV, where it sits in the PDF.
- "Made.You" given its missing space; "the right get a paper copy" corrected to "the right to get a paper copy".
- Section headings set in sentence case as headings; the two capitalized statements at the top kept as they are.

### Substantive concerns, not changed (for Dr. Emily and counsel)

1. **Date and current rules.** The notice is dated 6/11/2025. Research report 03 (B4) says the content rules for these notices changed with a 16 February 2026 compliance date and that this PDF may pre-date them. Counsel should check it against the current federal model notice. Any revision needs a new effective date.
2. **Sections that appear to be missing.** The notice has no section on how to make a complaint (to the practice and to the U.S. Department of Health and Human Services, without retaliation), no named contact person or phone number for questions, no statement of the right to be notified of a breach, and no statement that other uses need written authorization which can be revoked. These are standard parts of such a notice. I have not added them.
3. **The fourth bullet under "I am required by law to".** "I can change the terms of this Notice…" is a reserved right, not a legal duty, but it is set as the last item in that list.
4. **"about your child".** Under Lawsuits and Disputes the notice says "health information about your child", where the rest of the notice says "about you". Probably left over from a template.
5. **"we would be permitted".** The treatment example switches from "I" to "we".
6. **A sentence fragment.** "Because therapists and other health care providers need access to the full record… in order to provide quality care." has no main clause.
7. **"who have direct treatment relationship".** Likely "a direct treatment relationship". Left as is because it sits inside a legal sentence.
8. **"As a psychotherapist".** Used twice. Her protected title is Licensed Psychologist.
9. **Psychotherapy notes.** The notice says "I do keep 'psychotherapy notes'". Confirm that is accurate.
10. **Research disclosures.** Item 7 of section IV describes disclosures for research comparing forms of therapy. Confirm it applies to this practice.
11. **Section V** has a numbered list with one item.
12. **The acknowledgement and signature block** belongs to the intake form, not a public notice (see decision 4 above).
13. **Address form.** The notice uses "6055 Tain Dr., Suites 205-206, Dublin, OH 43017". The site uses "6055 Tain Drive". Harmless, but the research asks for one form everywhere.

## Other things the lead should know

- **Home and Fees links.** These pages link to `/fees/` and repeat fee ranges, installments and the footnote wording from ROUND-3. If round three changes any of those, the same change is needed here: search for `$1,500`, `four to six weeks`, `three equal installments` and `Typical`.
- **"Dr. Emily" in the legal pages.** The legal name "Dr. Emily Wojniak-Heselton, LLC" and "Emily Wojniak-Heselton, PhD" appear only in the notice, the address blocks, the credentials line and the press name line.
- **No testimonials, reviews, comparisons or outcome promises** appear anywhere. The media and workshop files carry build notes repeating the rules for future entries.
- **Telehealth** is described on every page that mentions it as available to clients physically located in Ohio at the time of each session.
