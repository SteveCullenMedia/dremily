# Research 3 — SEO, compliance & content strategy

> Research report produced by a specialist session for the lead session on 2026-12-09. Research only; legal and compliance points are to be confirmed with the relevant board or counsel.

(Part 1 of 3 — Method, headline findings, Part A: Search and local visibility)

## 0. Method, limits and assumptions

- Six parallel research passes opened primary sources (codes.ohio.gov, eCFR/LII, CMS PDFs, Google Search Central, W3C, vendor pricing pages, competitor pages). This is research, not legal advice.
- **Verification tags:** [V] = primary page opened and read; [S] = secondary source or search snippet only; [U] = unverified. Pages were read through a fetch tool that sometimes summarises, so re-check any quote before publishing it verbatim.
- **Hosts that blocked us:** hhs.gov (OCR tracking bulletin, email FAQ, model NPP), apa.org (Ethics Code HTML — quoted from an official-pamphlet scan hosted by DC Health and from the 2017 PDF), psychology.ohio.gov, cswmft.ohio.gov, psypact.gov HTML, ssa.gov. Everything depending on those is tagged.
- **Search limits:** no paid keyword tools and no real Google rank positions, local pack, or "People also ask" boxes. "Who ranks" below means "domains that surfaced for the query"; competition levels are qualitative judgment.
- **Assumptions:** the new site launches on `https://www.dremilypsych.com` (changed on 11 December 2026; this report was written assuming it stayed on `https://www.dremilywh.com`, so the old domain now needs a site-wide 301 redirect to the new one); SimplePractice remains the EHR/portal; she is a solo practitioner with no Medicare/Medicaid participation; licence types and PSYPACT status are unconfirmed (see Part B).

## 0.1 Ten findings that change the build

1. **"State certified psychologist" is wrong for Ohio.** ORC Chapter 4732 issues licences; the protected title is "Licensed Psychologist". Use that. "LSP" is not a statutory abbreviation and needs spelling out and checking (B1).
2. **Do not ask clients for reviews, and do not publish client testimonials.** Ohio's rule bars asking any client to "solicit business"; the counselor code she is also bound by (as LPCC) bars soliciting former clients too. Her SimplePractice data holds three stored client testimonials (switched off) — leave them off (B1–B2).
3. **The Good Faith Estimate line in the current footer is thin.** The regulation requires the notice to be "prominently displayed (and easily searchable from a public search engine)" on the website. Post CMS's full model notice as indexable HTML (B3; full text supplied).
4. **The current site loads Google Tag Manager and Segment.** Google itself says GA offers no BAA. The new site should carry no ad pixels, no GTM, no session replay (B4).
5. **FAQ rich results are gone.** Google deprecated the FAQ rich result in May 2026 and removed the docs in June 2026 [V, changelog]. Build FAQs for people, not for a SERP feature. There is also no schema.org "Psychologist" type (A5).
6. **The site move is low-risk for search.** The whole current site is one URL (`/`) with ~350 words; `#anchors` are the same URL to Google. Keep the home URL, title theme and topics, and nothing needs redirecting for ranking purposes (A3).
7. **Open local gaps:** IEE in Central Ohio (no local evaluator page surfaced at all), adult/women/high-masking autism, published fee ranges (no local practice publishes a flat evaluation fee), gifted/2e, test-accommodation evaluations (A1–A2).
8. **Medicare is a real issue for a private-pay practice.** A psychologist who has neither enrolled nor formally opted out cannot privately bill a Medicare beneficiary for covered services. She needs to confirm opt-out status before the site says "private pay only" to everyone (B6).
9. **Accessibility dates moved.** HHS's Section 504 web rule dates were pushed a year in May 2026 (small recipients now May 10, 2028) and likely does not reach a practice with no federal funds anyway. ADA Title III still applies with no technical standard. Build to WCAG 2.2 AA (B5).
10. **Each key video needs its own page.** Google only indexes video from a "watch page" where the video is the main content, which shapes the Insights hub (A5, C1).

---

# PART A — Search and local visibility

## A0. Current site audit (https://www.dremilywh.com, raw HTML fetched) [V]

| Item | Finding |
|---|---|
| Title | "ADHD, Autism & Dyslexia Evaluations in Dublin, OH \| Dr. Emily" (stored with a leading tab) |
| Meta description | "Dr. Emily Wojniak-Heselton is a licensed psychologist in Dublin, Ohio, offering ADHD, autism, and dyslexia evaluations for children, teens, and adults." |
| Canonical | `https://www.dremilywh.com/` |
| H1 / H2 | H1 is the LLC name; H2s "ADHD, Autism & Dyslexia Evaluations in Dublin, Ohio" and "About" |
| Body copy | About 350 words including nav and footer |
| Anchors | `#home`, `#about`, `#services`, `#locations` |
| Other URLs | `/sign-in` (client portal), `/privacy`, `/terms-of-service`, `/license` (SimplePractice legal pages), NPP at `/client-portal-api/practice-website-uploads/454034` (302 to a CloudFront PDF) |
| Booking | SimplePractice widget on a `clientsecure.me` subdomain; self-scheduling on; card required for new clients |
| Address shown | 6055 Tain Drive, **Suites 205-206**, Dublin, OH 43017-8560; phone 614.285.7511 |
| Hero line | "Now scheduling December 2026 ADHD, autism, and dyslexia evaluations…" |
| `/sitemap.xml` | 404. `/robots.txt` allows all, no sitemap line |
| JSON-LD | One bare `LocalBusiness` (name, phone, url, address); postalCode malformed ("430178560") |
| Third parties | Google Tag Manager, Segment, Bugsnag, Stripe.js, Google Fonts, reCAPTCHA and Maps keys in config |
| Not in crawlable text | IEE, gifted, psychoeducational, learning disability, Columbus, cost, private pay, superbill, any FAQ. The specialties list (including IEE) exists only in embedded data |
| Social | facebook.com/dremilywh, linkedin.com/in/dremilywh |

## A1. Keyword landscape (Columbus / Dublin) — qualitative

| Intent | Example queries | Competition (judgment) |
|---|---|---|
| Local-transactional | psychologist Dublin Ohio; psychological testing Dublin Ohio; private psychological evaluation Columbus; child psychologist Dublin OH; + Powell / Hilliard / Upper Arlington / Worthington | High for "psychologist Dublin" (directories); medium for "testing/evaluation + Dublin" |
| ADHD | ADHD testing Columbus Ohio; adult ADHD testing Columbus; ADHD evaluation Dublin Ohio; ADHD testing for women/teens | High (Columbus); medium-low (Dublin) |
| Autism | autism evaluation Columbus Ohio; adult autism assessment Columbus; autism assessment for women Ohio; high-masking autism evaluation; AuDHD evaluation Ohio | High for child terms (hospitals); medium adult; low women/high-masking |
| Learning | dyslexia testing Columbus Ohio; learning disability testing Columbus; psychoeducational evaluation Columbus; dysgraphia/dyscalculia testing; adult dyslexia testing Ohio | Medium (institutions, few practices) |
| Diagnostic clarity | OCD assessment Columbus; is it ADHD or anxiety; psychological evaluation for diagnosis | Medium (OCD results are treatment-led) |
| Cost / insurance | how much does ADHD testing cost in Ohio; autism evaluation cost Ohio; psychological testing without insurance; superbill psychological testing; HSA/FSA evaluation | Medium nationally; low for Ohio-specific pages |
| School / IEE | independent educational evaluation Ohio; IEE evaluator Columbus; IEE at public expense Ohio; disagree with school ETR; private evaluation for IEP/504; IEE + district names (Dublin City, Olentangy, Hilliard) | Low — no local evaluator page surfaced |
| Accommodations | testing for college accommodations Columbus; SAT/ACT accommodations evaluation Ohio; LSAT/MCAT/GRE accommodations testing | Low (one thin local page) |
| Gifted / 2e | private gifted testing Columbus; IQ testing for children Columbus; WISC-V testing; twice-exceptional evaluation Ohio | Low (schools and state pages only) |
| Therapy | teen therapy Dublin OH; anxiety therapist Dublin Ohio; LGBTQ affirming therapist Columbus; therapy for autistic adults Ohio | High generic; medium-low with neurodivergent/LGBTQ+ modifiers |
| Trainings | neurodiversity training for schools Ohio | Low (not tested) |

**Question-style queries for FAQ and blog** (drawn from competitor FAQ headings and query modifiers):
- Cost: How much does ADHD testing cost in Ohio? How much is an autism evaluation in Columbus? Does insurance cover testing? What is a superbill? Can I use HSA/FSA? What is a Good Faith Estimate?
- Process: How long is the wait for an autism evaluation in Columbus? How long does testing take? What happens during an evaluation? When do I get results? What will the report include? What should I tell my child about testing day?
- Adults: How do I get tested for ADHD as an adult in Ohio? How do I get an autism diagnosis as an adult? Why is autism missed in women and girls? What is masking? Is it ADHD, autism or both? Is it ADHD or anxiety? Is an adult diagnosis worth it? Can autism be evaluated by telehealth?
- Medication: Can a psychologist prescribe? Should my child take ADHD medication on testing day?
- Learning: How do I know if my child has dyslexia? At what age can a child be tested? School dyslexia screening vs diagnostic evaluation? Psychoeducational vs neuropsychological evaluation?
- School: What is an IEE in Ohio? How do I request an IEE at public expense? Does the school have to accept a private evaluation? What is an ETR and what if I disagree? IEP vs 504?
- Gifted and accommodations: Can a private evaluation be used for gifted identification in Ohio? What does twice-exceptional mean? What documentation do colleges need? How recent must testing be for LSAT/MCAT/GRE?

## A2. Who surfaces now, and what their pages look like

**Pattern:** directories (Psychology Today above all, then Zocdoc, Healthgrades, TherapyTribe, Cap4Kids), hospitals/universities (Nationwide Children's, OSU Wexner, OSU Nisonger) and state agencies (Ohio DEW, OCALI) dominate every query. Few practice-owned sites surface repeatedly.

| Competitor | Page | Words | Fees shown | FAQ | Schema |
|---|---|---|---|---|---|
| Colvin Psychological Services (Columbus) | https://www.colvinpsychology.com/neuropsych-evaluations-columbus-ohio | ~1,050 | None on page; report "2-3 weeks" | 4 Qs | LocalBusiness, WebSite |
| Warburton Family Practice (Columbus) | https://www.warburtonfamilypractice.com/educational-testing | ~540–770 per page; separate ADHD, autism, dyslexia, gifted, college-testing pages | Counseling $120; in-network with UHC/Optum, UMR, Aetna for evaluations; no evaluation price | No | LocalBusiness, Organization |
| Wildwood Counseling (Toledo + Columbus) | https://www.wildwoodcounselingservices.com/adhd-evaluations | ~890 | Insurance-based; says its evaluations are not comprehensive psychoeducational | 5 Qs | LocalBusiness, Organization |
| Neuroconverge (Dublin, solo; nearest competitor) | Psychology Today profile only | ~1,280 | $250/session; out-of-network + superbill; targets "high-masking or high-achieving adult"; free 15-min consult | No | (PT template) |
| Focused Mind ADHD Counseling | https://focusedmindadhdcounseling.com/ | ~870 | None | Separate page | ProfessionalService, BreadcrumbList |
| LifeStance (national) | https://lifestance.com/services/psychological-testing/oh/columbus/ | ~890 | Insurance | 3 Qs | FAQPage, BreadcrumbList |
| Emora Health (national telehealth) | https://www.emorahealth.com/providers/ohio/adhd-testing | ~3,040 | ADHD "starts at $975" | Yes | FAQPage, ItemList, OfferCatalog |
| Balanced Innovative Care (telepsychiatry) | https://www.balancedinnovativecare.com/ | ~550 | "Direct pay practice"; "no waiting list" | Yes | LocalBusiness |

**Reading:** local practice pages are short (500–1,100 words), lightly structured, with bare LocalBusiness markup. A 1,200–1,800-word service page with a clear process, fee range, FAQ and proper markup exceeds the local standard.

**Local fee signals:** PASS (Bexley, private pay) $250 initial + $150/hr for 10–15 hours, implying ~$1,750–$2,500 [S]; Neuroconverge $250/session [V]; IEE evaluators on a NE-Ohio list "typical fees of $2,500 to $5,000" [S]; OSU Student Health says testing can take "up to three months" [S, 2023]. No Columbus practice we opened publishes a flat evaluation fee.

**Ignore:** a zarla.com page showing "$2,400 ADHD" is a website-builder template for a fictional practice.

**Gaps she can own:** (1) IEE in Central Ohio; (2) adult women / high-masking autism and AuDHD; (3) fee transparency; (4) stated scheduling and report turnaround; (5) Dublin-and-northwest-suburb geography; (6) gifted and twice-exceptional; (7) college and standardized-test accommodations; (8) diagnostic dyslexia/LD evaluation versus school screening; (9) differential diagnosis (OCD/anxiety/mood vs ADHD/autism); (10) evaluator who also does therapy, caregiver consultation and school training.

## A3. Recommended site map, titles, descriptions, redirects

Drafts avoid superlatives, outcome promises and unverified wait claims (see B1–B2). Google publishes no length limits [V: https://developers.google.com/search/docs/appearance/title-link]; ~60/~155 characters is convention only. "[Name]" = her preferred public name.

| URL | Keyword focus | Title draft | Meta description draft |
|---|---|---|---|
| `/` | ADHD, autism, dyslexia evaluations Dublin OH (keep current theme) | ADHD, Autism & Dyslexia Evaluations in Dublin, OH \| Dr. Emily Wojniak-Heselton | Private-pay psychological evaluations for children, teens and adults in Dublin, Ohio. In-depth assessment, clear answers and specific recommendations. Free 15-minute consultation. |
| `/about/` | psychologist Dublin Ohio | About Dr. Emily Wojniak-Heselton, Licensed Psychologist in Dublin, Ohio | Training, licences and approach of a licensed psychologist providing evaluations and therapy for children, teens and adults in the Columbus area. |
| `/evaluations/` | psychological evaluation Columbus Ohio | Psychological Evaluations in Columbus & Dublin, Ohio | How evaluations work here: who they are for, what is assessed, the timeline, and what you receive at the end. |
| `/evaluations/adhd/` | ADHD testing Columbus / Dublin; adult ADHD | ADHD Testing for Children, Teens & Adults \| Dublin & Columbus, OH | Comprehensive ADHD evaluations that look beyond a checklist, including related anxiety, learning and mood questions. Private pay; superbill provided. |
| `/evaluations/autism/` | autism evaluation Columbus; adult autism assessment; women | Autism Evaluations for Children, Teens & Adults \| Columbus, Ohio | Autism assessment for all ages, including adults and women identified later in life. LGBTQ+ affirming. Detailed written report and feedback session. |
| `/evaluations/dyslexia-learning/` | dyslexia testing, learning disability testing, psychoeducational evaluation Columbus | Dyslexia & Learning Disability Testing \| Psychoeducational Evaluations, Columbus OH | Diagnostic evaluations for dyslexia, dysgraphia, dyscalculia and related learning differences, with recommendations for school, college and work. |
| `/evaluations/independent-educational-evaluation/` | IEE Ohio; IEE evaluator Columbus | Independent Educational Evaluations (IEE) in Central Ohio | An IEE from a licensed psychologist for families who disagree with a school evaluation. How IEEs work in Ohio and how to begin. |
| `/evaluations/diagnostic-clarity/` | OCD assessment Columbus; psychological evaluation for diagnosis | Diagnostic Evaluations for OCD, Anxiety & Mood \| Columbus, Ohio | When it is unclear what is going on: careful differential diagnosis of OCD, anxiety, mood, ADHD and autism for teens and adults. |
| `/evaluations/gifted-twice-exceptional/` (only if offered) | private gifted testing Columbus; 2e | Gifted & Twice-Exceptional Evaluations \| Columbus, Ohio | Cognitive and achievement testing for gifted and twice-exceptional learners. |
| `/evaluations/accommodations/` (only if offered) | college / SAT / ACT / LSAT accommodations testing Ohio | Evaluations for College & Testing Accommodations \| Ohio | Updated documentation for college disability services and standardized-test accommodation requests. |
| `/therapy/` | teen therapy Dublin OH; therapy neurodivergent adults | Therapy for Teens (15+) & Adults in Dublin, Ohio | Individual therapy for teens 15 and older and adults, in person in Dublin and by telehealth for clients located in Ohio. |
| `/consultation-training/` | caregiver consultation; neurodiversity training schools Ohio | Caregiver Consultation & Training for Schools and Organizations | Consultation for parents and caregivers, and workshops for schools and organizations on ADHD, autism and learning differences. |
| `/process/` | what happens during a psychological evaluation | What to Expect: The Evaluation Process Step by Step | From the first 15-minute call to the feedback session and written report. |
| `/fees/` | ADHD testing cost Ohio; autism evaluation cost Columbus | Fees for Psychological Evaluations & Therapy \| Dublin, Ohio | Fee ranges by evaluation type, what is included, payment, superbills for out-of-network reimbursement, and your right to a Good Faith Estimate. |
| `/why-private-pay/` | psychological testing without insurance; out-of-network psychologist Columbus | Why This Practice Is Private Pay | What a private-pay model allows, what it costs, and how out-of-network reimbursement works. |
| `/faq/` | question queries | Frequently Asked Questions About Evaluations | Answers on cost, insurance, timelines, school use of reports, telehealth and more. |
| `/media-speaking/` | psychologist speaker Columbus | In the Media, Workshops & Speaking | Interviews, talks and workshops, with a speaking-request form. |
| `/insights/` (+ `/insights/articles/…`, `/videos/…`, `/podcast/…`) | informational clusters | Insights: Articles, Videos & Podcast | Plain-language explanations of ADHD, autism, dyslexia and school evaluations. |
| `/contact/` | contact, location | Contact & Location \| Dublin, Ohio | Request a free 15-minute consultation or send an email. 6055 Tain Drive, Dublin, OH. |
| `/good-faith-estimate/`, `/notice-of-privacy-practices/`, `/privacy/`, `/accessibility/`, `/terms/` | compliance | plain descriptive titles | — |

**Structure notes:** one topic per URL; adult and child content on the same service page under clear H2s at launch (split into `/evaluations/adult-autism/` etc. only when there is enough distinct content); breadcrumbs; every service page links to Fees, Process, FAQ and the consultation request. Service-area copy (Dublin, Powell, Hilliard, Upper Arlington, Worthington, Columbus) belongs in real sentences on Home, Contact and service pages, not doorway pages.

**Redirect and migration plan**

| Old | New | Note |
|---|---|---|
| `/` | `/` | Same URL. Keep the `www` host, HTTPS and self-canonical. Keep the title theme and an H1 containing "ADHD, Autism & Dyslexia Evaluations in Dublin, Ohio" |
| `/#about`, `/#services`, `/#locations` | `/about/`, `/evaluations/`, `/contact/` | Fragments are not separate URLs to Google ("Google Search generally doesn't support URL fragments" [V]). Optional small client-side script for human bookmarks |
| `/sign-in` | SimplePractice portal URL (the `clientsecure.me` address) | 301. Existing clients will have this bookmarked — must not break |
| NPP upload path | `/notice-of-privacy-practices/` | 301; publish the notice as HTML plus PDF |
| `/privacy`, `/terms-of-service`, `/license` | `/privacy/`, `/terms/`, `/` | These are SimplePractice's own legal pages; replace with the practice's own |

- Google's site-move guidance: use permanent (301/308) redirects, no chains, keep them "at least 1 year", expect "temporary fluctuation" [V: https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes]. The Change of Address tool is not needed for a same-domain rebuild.
- **To protect the home page's rankings:** same URL and host; preserve the existing title's key phrase; keep all current topics on the home page (ADHD, autism, dyslexia, children/teens/adults, Dublin, telehealth, therapy 15+, IEE) and add more text, not less; ship an XML sitemap and submit it in Search Console; verify Search Console before DNS cutover and record baseline queries; keep NAP identical; update the website URL on GBP, Psychology Today, LinkedIn and Facebook the same day.
- **Hidden dependency:** moving DNS off SimplePractice removes its booking widget, portal path and footer notices. Confirm with SimplePractice how the portal is reached once the custom domain no longer points to them.

## A4. Local SEO checklist

**Google Business Profile** [V: https://support.google.com/business/answer/3038177]
- Name must be the real-world name; no keywords added. For a solo practitioner under a brand Google's format is "[brand/company]: [practitioner name]"; since the brand is her name, use one profile, not two.
- Use the precise staffed address including the suite. A telehealth-only practice risks ineligibility, so keep the Dublin office as the listed location.
- Primary category "Psychologist" [U — no official list could be opened; confirm in the editor]; use as few categories as possible.
- Add services, appointment link (to `/contact/` or the consultation request), hours, telehealth attributes if offered in the dashboard [U], photos of the office exterior/interior (no clients, no test materials).
- **Reviews:** Google forbids incentives and "selectively solicit[ing] positive reviews" [V: https://support.google.com/contributionpolicy/answer/7400114]. Her professional rules go further (B1–B2): do not request reviews from clients at all. Colleague and workshop-organiser reviews are a possible, clearly-labelled alternative — board confirmation advised. If she ever replies to a review, the reply must not confirm the person was a client.

**NAP consistency** — pick one canonical form and use it everywhere: practice name exactly as registered; "6055 Tain Drive, Suites 205-206, Dublin, OH 43017"; "(614) 285-7511". The brief's address omitted the suite; the live site includes it. A scraped third-party listing already exists (schoolandcollegelistings.com), so expect some cleanup.

**Directories worth having**
- Psychology Today (dominant in every local query; complete the testing/evaluation fields, link to the new site).
- Ohio Psychological Association and APA Psychologist Locator if she is a member [U — not checked].
- OCALI's diagnosis-provider list and Cap4Kids Columbus (both surfaced for autism queries).
- CHADD and ADDitude directories; IOCDF if OCD work is substantial; International Dyslexia Association provider directory [U].
- State Support Team / district IEE evaluator lists for Central Ohio and special-education attorney/advocate referral lists (the IEE gap).
- College disability-services referral lists (OSU's surfaced for LD/ADHD testing).
- Healthgrades, Zocdoc, Vitals: claim and correct only; no paid placement needed.
- LinkedIn and Facebook pages with identical NAP.

## A5. Structured data (Google support as of late 2026) [V unless noted: https://developers.google.com/search/docs/appearance/structured-data/search-gallery]

| Type | Use | Status and caveats |
|---|---|---|
| `MedicalBusiness` (a LocalBusiness subtype) | Home/Contact: name, address, geo, telephone, url, openingHours, areaServed, sameAs, priceRange | LocalBusiness is supported; required `name`, `address`. **schema.org has no `Psychologist` type** (404) and `Physician` is for physicians. `ProfessionalService` is deprecated |
| `Person` in `ProfilePage` | About page: name, jobTitle, honorificSuffix, alumniOf, hasCredential, knowsAbout, sameAs (LinkedIn, Psychology Today) | Supported; do not put it on the home page |
| `Service` | Service pages | No rich result; harmless semantic markup |
| `FAQPage` | Optional | **Rich result retired** (deprecated May 2026, docs removed June 2026). No SERP benefit; don't design around it |
| `Article` / `BlogPosting` | Insights articles: headline, author (name + url to About), datePublished, dateModified, image | Supported. Author name only — no "Dr." or degrees in `author.name` |
| `VideoObject` (+ `Clip` / `SeekToAction`) | One per video watch page: name, thumbnailUrl, uploadDate, description, duration, contentUrl/embedUrl | Supported. Video must be the main content of the page to appear in video results. With click-to-load players, markup plus a video sitemap is what lets Google find the video |
| `PodcastSeries` / `PodcastEpisode` | Podcast pages | No Google feature since Google Podcasts closed; optional. YouTube is Google's podcast surface |
| `BreadcrumbList` | All inner pages | Supported; shown on desktop only since Jan 2025 |
| `Event` | In-person workshops | Supported for physical events only; virtual-only not supported |
| `Review` / `AggregateRating` | **Do not use** | Self-controlled reviews on LocalBusiness/Organization pages are ineligible for stars — and client testimonials are off the table anyway |
| `HowTo`, `Speakable`, `Course` | Skip | Retired / beta-news-only / needs 3+ courses |

Google's AI guidance: no special markup or files are needed for AI features; llms.txt is not used [V: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide]. For health ("YMYL") content, trust signals matter most: named, credentialed author bylines linked to the About page, and visible review dates [V: https://developers.google.com/search/docs/fundamentals/creating-helpful-content].

## A6. Technical baseline

- **Core Web Vitals "good" thresholds** at the 75th percentile: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 [V: https://web.dev/articles/vitals].
- **Images:** AVIF/WebP with `srcset`/`sizes`; explicit width and height; `loading="lazy"` for offscreen images only; never lazy-load the hero image, give it `fetchpriority="high"` [V: https://web.dev/articles/optimize-lcp].
- **Video:** poster-image facade that loads the player on click (web.dev cites a lite YouTube facade as "224 times faster") [V: https://web.dev/articles/embed-best-practices]; no autoplay; captions and transcript on the page.
- **Fonts:** self-hosted WOFF2, subset, `font-display: swap` or `optional` [V: https://web.dev/articles/font-best-practices]. This also removes the Google Fonts third-party request.
- **Crawl:** XML sitemap with accurate `lastmod` (Google ignores `priority`/`changefreq`), video sitemap, `Sitemap:` line in robots.txt, self-referential absolute canonicals [V].
- **Analytics:** Google states it "makes no representations that Google Analytics satisfies HIPAA requirements" and offers no BAA [V: https://support.google.com/analytics/answer/13297105]. Recommended: Google Search Console (no on-site script) plus cookieless aggregate analytics — Plausible (no cookies, raw IPs never stored [V]), Cloudflare Web Analytics (no cookies or fingerprinting [V]) or self-hosted Matomo. None of the cookieless SaaS tools verifiably offers a small customer a BAA [U], so keep analytics off the contact/consultation pages or have counsel decide. No GTM, no ad pixels, no session replay.

(continues in Part 2 — Compliance and ethics)

(Part 2 of 3 — Part B: Compliance and ethics. Research only, not legal advice; "confirm" items are for her boards or counsel.)

# PART B — Compliance and ethics

## B1. Ohio Board of Psychology: advertising, public statements, titles

Source: OAC 4732-17-01, effective January 1, 2025 [V: https://codes.ohio.gov/ohio-administrative-code/rule-4732-17-01]. The rule has no dedicated advertising section and no testimonial, license-number or license-display paragraph. The operative text:

| Cite | Text | Website consequence |
|---|---|---|
| (B)(4)(b) | "A license holder shall not include false or misleading information in public statements concerning psychological services offered." | The core rule for every page |
| (B)(3) | "shall not misrepresent through false or misleading information his/her professional qualifications such as education, specialized training, experience, or area(s) of competence." | Credentials, "specialist", "expert" claims |
| (B)(4)(a) | "shall not claim either directly or by implication professional qualifications that differ from actual qualifications…" and is "responsible for correcting a client or public media who misrepresent" them | "State certified psychologist" problem; also media bios |
| (B)(5) | "A license holder shall not request or authorize any client to solicit business on behalf of the license holder." | No review requests, no client testimonials, no referral incentives. Not limited to current clients |
| (C)(7) | Services "for the purpose of diagnosis, treatment, or personalized advice shall be provided only in the context of a professional relationship, and shall not be given by means of: public lectures or; internet… or social media." | Blog, vlog, podcast and comment replies must stay general and educational |
| (D)(1)(a)–(b) | Financial arrangements "made clear to each client in advance of billing"; "shall not mislead or withhold from any client, prospective client, or third-party payer, information about the cost" | Supports a clear Fees page |
| (E)(1)(d) | Advertisements for assessment services to other professionals must be "factual and descriptive" | Tone for IEE/school-facing copy |
| (G)(1)–(2) | Practice limited to areas of competence; one who practises in a specialty "will be held to the standard of care within that specialty" | Claiming a specialty raises the standard she is held to |
| (H) | Telepsychology (below) | |

Statute: ORC 4732.17(A)(12) makes "Advertising that the person will waive the payment of all or any part of a deductible or copayment" a disciplinary ground [V: https://codes.ohio.gov/ohio-revised-code/section-4732.17].

Ohio has its own code; APA and ASPPB codes are "aids in resolving ambiguities" and Ohio's rules prevail in a conflict (4732-17-01(A)(4)) [V]. We found no Board guidance on websites or reviews, but the Board's site was unreachable, so that is not confirmed.

### Credentials: what to write

- **"State certified psychologist" — do not use.** Chapter 4732 uses "license" throughout; "Licensed psychologist" is the defined term (ORC 4732.01(H)) [V: https://codes.ohio.gov/ohio-revised-code/section-4732.01]. No "certified psychologist" credential exists in the sections read.
- **"LSP" — spell out and verify.** It is not a statutory abbreviation. It most plausibly means Licensed School Psychologist. Points to check:
  - Since January 1, 2025 the Board of Psychology (not the education agency) issues school psychologist licences [V: State Board of Education bulletin, https://content.govdelivery.com/accounts/OHSBOE/bulletins/3c293ef].
  - A "school psychologist" licence is limited to employment by a school board, private school or a program for children with disabilities (ORC 4732.01(D)(2)). Private practice of school psychology needs the separate "licensed independent school psychologist" licence.
  - Her psychologist licence already covers school-psychology work ("Practice of psychology includes… the practice of school psychology", 4732.01(B)), so the school credential should be presented as background relevant to IEE and school work, not as the authority for private services.
- **LPCC.** Protected title under ORC 4757.02. OAC 4757-3-02(C) requires licensees to "indicate after their name on official documents the appropriate abbreviations of the current active license" [V: https://codes.ohio.gov/ohio-administrative-code/rule-4757-3-02]. Holding it also brings the counselor board's rules and the ACA code into play (B2).
- **License numbers** are not required in advertising by any rule we read; listing them is good practice and a trust signal.
- **"Dr."** is fine with a clear "PhD, Licensed Psychologist" designation. Constraints: degree relevant and accredited (4732-17-01(B)(4)(a); OAC 4757-5-02(A)(1)).

**Recommended credential line** (fill in exact licence names and numbers as issued):
"Emily Wojniak-Heselton, PhD — Licensed Psychologist (Ohio #____) · Licensed Professional Clinical Counselor (LPCC, Ohio #____) · [Licensed School Psychologist, exactly as issued]"

### Telepsychology and PSYPACT

- OAC 4732-17-01(H)(3): the rule "does not provide licensees with authority to practice telepsychology in service to individuals located in any jurisdiction other than Ohio" [V]. (H)(6) sets client-level duties (identity check, emergency plan, written informed consent, secure communications). Nothing mandates website wording.
- Ohio is a PSYPACT member (ORC 4732.40, effective August 3, 2021) [V: https://codes.ohio.gov/ohio-revised-code/section-4732.40]. Cross-state telepsychology requires her own E.Passport and APIT; the Ohio licence alone is not enough. PSYPACT Commission rules list "Misrepresentation of APIT… status" as grounds for revocation [V].
- **Site wording (our recommendation):** "Telehealth is available to clients who are physically located in Ohio at the time of each session." Mention PSYPACT states only if she holds a current APIT. PSYPACT does not extend to LPCC services.

## B2. APA Ethics Code 5.01–5.06 and what it means for reviews and claims

Quoted from the official APA pamphlet text [S — apa.org blocked; verify against https://www.apa.org/ethics/code].

- **5.01** No public statements that are "false, deceptive, or fraudulent", including about "(1) their training, experience, or competence… (3) their credentials… (5) their services; (6) the scientific or clinical basis for, or results or degree of success of, their services; (7) their fees".
- **5.02(a)** Those who "engage others to create or place public statements that promote their professional practice… retain professional responsibility for such statements." — she is responsible for what the web agency, SEO copy and directory listings say.
- **5.03** Workshop descriptions must "accurately describe the audience… the educational objectives, the presenters, and the fees involved."
- **5.04** Media advice must be based on professional knowledge and "not indicate that a professional relationship has been established with the recipient."
- **5.05** "Psychologists do not solicit testimonials from current therapy clients/patients or other persons who because of their particular circumstances are vulnerable to undue influence."
- **5.06** No uninvited in-person solicitation of potential clients.
- **4.07** No confidential, identifiable information in "writings, lectures, or other public media" without disguise or written consent.

As an LPCC she is also read against the **ACA Code C.3.b**, which is stricter: "Counselors who use testimonials do not solicit them from current clients, former clients, or any other persons who may be vulnerable to undue influence" [V: https://www.counseling.org/docs/default-source/default-document-library/ethics/2014-aca-code-of-ethics.pdf]. OAC 4757-5-02(D)(6) adds that identifiable client information, pictures or videos should not be used in promotional materials without written, revocable consent [V].

**Practical rules for the site (our synthesis; not board guidance)**

| Item | Position |
|---|---|
| Asking clients for Google/Healthgrades reviews | No — current or former. No "leave a review" links aimed at clients |
| Client testimonials on the site | No. Leave the three stored SimplePractice testimonials off |
| Unsolicited reviews already on Google | Leave them; do not republish them on the site without board/counsel sign-off and written consent |
| Replying to reviews | Avoid, or use a generic policy statement that never confirms a treatment relationship. APA Services: a client's public post "doesn't give you permission to acknowledge this fact" [S: https://www.apaservices.org/practice/business/marketing/take-charge-online-reviews] |
| Non-client endorsements (workshop organisers, referring professionals, schools) | Possible if genuine, labelled by role, not about clinical outcomes, and the person is not a client or parent of one |
| "Success stories" / case vignettes | Use clearly labelled composite or fictional examples only |
| "Best", "top", "leading", "#1", "expert", "specialist" | No per-se Ohio ban found, but unverifiable superlatives are hard to defend as not misleading. Describe training, years, populations and methods factually. No outcome guarantees ("will get your child an IEP", "guaranteed diagnosis") |
| "Concierge", "boutique" | Fine if the service matches the word: define it concretely (direct access, scheduling window, report turnaround). Any stated timeframes must be ones she actually meets |
| Aggregate alternatives | Factual process statements (hours spent, report length, turnaround), credentials, media and speaking record |

## B3. No Surprises Act — Good Faith Estimates

- **Applies to her.** Self-pay includes insured people who do not want a claim submitted (45 CFR 149.610(a)(2)(xiii)(B)) [V: https://www.ecfr.gov/current/title-45/section-149.610]. That is every client of a private-pay practice.
- **Website duty, 149.610(b)(1)(iii)(A)** — information on the availability of a GFE must be "Written in a clear and understandable manner, prominently displayed (and easily searchable from a public search engine) on the convening provider's… website, in the office, and on-site where scheduling or questions about the cost of items or services occur". It must also be given orally at scheduling and be available in accessible formats and the languages clients speak [V].
- **Timing:** scheduled ≥3 business days ahead → GFE within 1 business day; ≥10 business days ahead → within 3 business days; on request → within 3 business days. Any cost enquiry counts as a request [V].
- **Evaluations before a diagnosis:** CMS says diagnosis codes are not required where none has been determined, but expected service codes and charges are [V: https://www.cms.gov/cciio/resources/regulations-and-guidance/downloads/guidance-good-faith-estimates-faq-part-2.pdf]. A single GFE can cover recurring services for up to 12 months.
- **Dispute:** a bill ≥ $400 over the GFE can be disputed; patient fee $25 [V: https://www.cms.gov/medical-bill-rights/help/dispute-a-bill].
- **Model notice:** "Right to Receive a Good Faith Estimate of Expected Charges", OMB 0938-1433 [V: https://www.cms.gov/files/document/appendix-1-standard-notice-right-receive-good-faith-estimate-expected-charged-under-no-surprises-act.pdf]. GFE template: https://www.cms.gov/files/document/good-faith-estimate-example.pdf. CMS says use of the model "is not required" but is considered "good faith compliance".
- **Is the current footer sentence enough?** It arguably conveys availability, but it is not prominent, not the model text, and sits in a footer. Recommended: a dedicated indexable HTML page `/good-faith-estimate/` with the full model text, linked from the footer, the Fees page and next to the consultation button, plus a one-line teaser on the Fees page.

**CMS model notice text (publish as HTML):**

> **You have the right to receive a "Good Faith Estimate" explaining how much your health care will cost**
>
> Under the law, health care providers need to give patients who don't have certain types of health care coverage or who are not using certain types of health care coverage an estimate of their bill for health care items and services before those items or services are provided.
>
> - You have the right to receive a Good Faith Estimate for the total expected cost of any health care items or services upon request or when scheduling such items or services. This includes related costs like medical tests, prescription drugs, equipment, and hospital fees.
> - If you schedule a health care item or service at least 3 business days in advance, make sure your health care provider or facility gives you a Good Faith Estimate in writing within 1 business day after scheduling. If you schedule a health care item or service at least 10 business days in advance, make sure your health care provider or facility gives you a Good Faith Estimate in writing within 3 business days after scheduling. You can also ask any health care provider or facility for a Good Faith Estimate before you schedule an item or service. If you do, make sure the health care provider or facility gives you a Good Faith Estimate in writing within 3 business days after you ask.
> - If you receive a bill that is at least $400 more for any provider or facility than your Good Faith Estimate from that provider or facility, you can dispute the bill.
> - Make sure to save a copy or picture of your Good Faith Estimate and the bill.
>
> For questions or more information about your right to a Good Faith Estimate, visit www.cms.gov/nosurprises/consumers, email FederalPPDRQuestions@cms.hhs.gov, or call 1-800-985-3059.

Caveat: a 2026 paperwork renewal exists; whether CMS revised the wording could not be confirmed [U]. Re-download before launch.

## B4. HIPAA

**Is she a covered entity?** Only a provider who transmits health information electronically "in connection with a transaction covered by this subchapter" (claims, eligibility checks and similar) is covered (45 CFR 160.103) [V]. A provider who has never done so may not be. She posts an NPP and uses SimplePractice, so she presents herself as covered; design to HIPAA regardless. If she is not covered, FTC rules apply more directly, not less. **Confirm with counsel.**

**Notice of Privacy Practices.** 45 CFR 164.520(c)(3)(i): a covered entity with a website about its services "must prominently post its notice on the web site and make the notice available electronically through the web site" [V]. Publish as an HTML page plus PDF, linked in the footer. The NPP content rules changed with a February 16, 2026 compliance date (substance-use-record statements survived; the reproductive-health additions were vacated in *Purl v. HHS*, June 2025) [S]. Her existing PDF may pre-date this — **counsel should check it against HHS's February 2026 model notice** [U — hhs.gov blocked].

**Online tracking.**
- OCR's bulletin (Dec 2022, revised Mar 2024) says tracking technologies must not disclose PHI to vendors without a BAA or authorisation [S].
- *AHA v. Becerra* (N.D. Tex., June 20, 2024) vacated only the part treating IP address + a visit to a public health-related page as PHI; HHS dropped its appeal in August 2024 [S: https://www.aha.org/news/headline/2024-08-29-hhs-will-not-appeal-aha-court-victory-online-tracking-case]. The rest of the bulletin stands. Current page wording not verified [U].
- Risk remains outside HIPAA: FTC actions against BetterHelp ($7.8M) and Cerebral for sending health data to ad platforms [V: ftc.gov]; ongoing pixel class actions against providers [S]. Ohio has no consumer-health-data statute as of mid-2026 [S].
- **Build rule:** no Meta/Google Ads/LinkedIn/TikTok pixels, no GTM, no session replay, no chat widget, no "advanced matching".

**Contact and consultation forms.**
- For a covered entity, name + contact details + reason for seeking care submitted to obtain services is PHI on receipt. Any vendor that receives or stores it is a business associate and needs a BAA.
- Safe pattern:
  - Minimal fields: name, email or phone, preferred contact time, a non-clinical dropdown ("evaluation — child / teen / adult", "therapy", "IEE", "speaking").
  - No free-text "tell me what's going on" box; add "Please don't include clinical details."
  - Route submissions through a BAA-covered form processor into a BAA-covered mailbox, or link out to the SimplePractice portal for appointment requests.
  - Static pages on a host that never receives form data need no BAA.
- **"Email Emily" button:** a `mailto:` link to a mailbox under a BAA (Google Workspace and Microsoft 365 both offer one [V]), with a note that email is not secure for clinical detail and is not monitored for emergencies. HHS permits unencrypted email with patients with safeguards [S — FAQ not opened].
- Vendor BAA availability: Jotform (Gold/Enterprise) [V]; Vercel (paid add-on), Netlify and Cloudflare (enterprise only) [S]. Prefer a link to the SimplePractice portal over embedding its widget, since the widget loads third-party scripts on her pages and its BAA scope was not confirmed [U].
- Embeds: self-host fonts; click-to-load for maps and video; a honeypot or non-profiling CAPTCHA instead of reCAPTCHA.
- The privacy policy must match what the site does exactly; FTC cases turn on that mismatch.

**Ohio law applies either way:** ORC 4732.19 (privilege) and OAC 4732-17-01(F) confidentiality; (H)(6)(g) asks for secure client communications "whenever feasible" [V].

## B5. Accessibility

- **ADA Title III** covers a health-care provider's office. DOJ's 2022 guidance: the ADA applies to goods and services "including those offered on the web"; there is no technical regulation and businesses "have flexibility in how they comply"; WCAG is "helpful guidance" [V: https://www.ada.gov/resources/web-guidance/].
- **DOJ Title II rule** (WCAG 2.1 AA) binds governments only; dates were extended to April 2027/2028 by an April 2026 interim rule [V: govinfo.gov FR-2026-04-20].
- **HHS Section 504 rule (45 CFR 84.84)** requires WCAG 2.1 AA of recipients of federal financial assistance. A May 2026 interim rule moved the dates to May 11, 2027 (15+ employees) and May 10, 2028 (fewer than 15) [V: https://www.govinfo.gov/content/pkg/FR-2026-05-11/html/2026-09266.htm]. A practice with no Medicare, Medicaid or federal funds should not be a "recipient" (our inference from 45 CFR 84.10). Enrolling in Medicare Part B would change that.
- **Sixth Circuit:** case law leans on a nexus between a website and a physical place [S, opinions not opened]; a practice with an office and a booking site plausibly has that nexus.
- **Target:** WCAG 2.2 AA (2.1 AA is the legal benchmark in the federal rules).

| Topic | WCAG criterion | Build requirement |
|---|---|---|
| Video captions | 1.2.2 (A) | Captions on every prerecorded video. W3C: auto-captions do not meet requirements unless confirmed fully accurate — edit them [V: https://www.w3.org/WAI/media/av/captions/] |
| Podcast / audio | 1.2.1 (A) | Transcript on every episode page ("Transcripts are required at WCAG Level A") |
| Audio description | 1.2.3 (A), 1.2.5 (AA) | For talking-head video, describe on-screen visuals in speech or provide a descriptive transcript |
| Autoplay sound | 1.4.2 (A) | None |
| Motion | 2.2.2 (A); 2.3.1 (A); 2.3.3 (AAA) | Any auto-moving content over 5 seconds needs pause/stop/hide; no flashing. Honouring `prefers-reduced-motion` (technique C39) is AAA best practice — do it anyway for a neurodivergent audience: no parallax, no autoplaying background video, reduced or no transitions |
| Contrast | 1.4.3, 1.4.11 (AA) | 4.5:1 text; 3:1 UI components and large text |
| Targets and focus | 2.5.8, 2.4.11 (AA, new in 2.2) | 24×24 px minimum targets; sticky headers must not hide focus |
| Forms and help | 3.3.7, 3.2.6 (A, new in 2.2) | No re-entering data; contact options in the same place on every page |

- **Accessibility statement** at `/accessibility/`: commitment, standard ("aims to conform to WCAG 2.2 AA", never "fully ADA compliant"), contact route and response time, known limitations (the third-party SimplePractice portal), date [V: https://www.w3.org/WAI/planning/statements/].
- The GFE notice must itself be accessible (real text, not an image or PDF only).

## B6. Private-pay and fee language

**Medicare — confirm before launch.**
- Clinical psychologists can opt out (42 U.S.C. 1395a(b); 42 CFR 405.400 lists "clinical psychologist") [V via LII]. Opt-out runs in automatically renewing 2-year periods and requires an affidavit to the Medicare contractor (CGS for Ohio [U]) and a written private contract with each beneficiary containing prescribed terms (42 CFR 405.415).
- A provider who is neither enrolled nor opted out must submit a claim for covered services to a beneficiary (42 U.S.C. 1395w-4(g)(4)); APA Services: "Even those who never applied to become Medicare providers must abide by this requirement" [V: https://www.apaservices.org/practice/medicare/opting-out]. So private pay with a Medicare beneficiary is only valid under a formal opt-out.
- Adult evaluations and therapy will attract some Medicare-age or disability-Medicare clients. The site should state the true position: either "Dr. X has opted out of Medicare; Medicare beneficiaries can be seen only under a written private contract and cannot submit claims", or not accept Medicare beneficiaries for covered services.
- **Medicaid:** Ohio lets a provider bill a Medicaid recipient for a covered service only with specific prior written notice and a signed agreement (OAC 5160-1-13.1(C)) [V]. Whether that binds a non-enrolled provider is unclear; screen for Medicaid at intake and have counsel advise.

**Fee ranges.** Publishing ranges is consistent with Ohio's rule against withholding cost information. Conditions: ranges must be accurate and current, say what drives the range, state what is and is not included, and be backed by an individual Good Faith Estimate. Never advertise waiving copays or deductibles (ORC 4732.17(A)(12)).

**Out-of-network and superbills.** Suggested wording: "This practice does not bill insurance. On request you will receive a superbill (an itemised receipt with service and diagnosis codes) that you may submit to your plan. Reimbursement depends on your plan and is not guaranteed." The superbill must show the fee actually charged (APA 6.06).

**Sliding scale.** Say it only if it exists with written, consistently applied criteria. A boutique practice can honestly say none is offered and link to lower-cost options (university clinics, hospital programs).

**Free 15-minute consultation.** State that it is a brief call about fit and logistics, not an evaluation, diagnosis or treatment, and creates no psychologist–client relationship.

**HSA/FSA.** IRS Pub. 502: "You can include in medical expenses amounts you pay to a psychologist for medical care" [V: https://www.irs.gov/publications/p502]. It does not address psychoeducational testing specifically; say "may be eligible; check with your plan administrator."

**Cancellation fees.** Allowed if agreed in advance (OAC 4732-17-01(D)) [V]. State the policy on the Fees page.

**Ohio price transparency.** ORC 5162.80 (written good-faith estimate, names psychologists) is on the books but was reportedly enjoined and the injunction affirmed in 2020 [S — not confirmed]. The 2025 hospital price-transparency law is hospital-directed [S]. The federal GFE covers the practical need. The Consumer Sales Practices Act exempts physicians and dentists by name, not psychologists (ORC 1345.01(A)) [V] — treat ordinary consumer-protection standards as applying.

**IEE language.** Federal rule: a parent has the right to an IEE at public expense when they disagree with the school's evaluation, subject to the district's criteria on examiner qualifications and location (34 CFR 300.502); Ohio mirrors it and a private evaluation "must be considered" if it meets agency criteria (OAC 3301-51-05) [V]. Suggested disclaimer: "A private evaluation does not guarantee school eligibility or services. Districts must consider it but make their own decisions. District-funded IEEs are subject to district criteria — contact your district before scheduling."

**Standard disclaimers (footer or dedicated blocks)**
- **Emergencies:** "This website, its contact form and email are not monitored for emergencies. If you are in crisis, call or text 988, chat at 988lifeline.org, call 911, or go to the nearest emergency room. Franklin County: Netcare Access 614-276-2273." (988 and Netcare verified [V]; Ohio "4HOPE" text line not verified on a current state page [U] — omit or confirm.)
- **No relationship:** "Content on this site is educational, is not psychological advice, and does not create a psychologist–client relationship."
- **Telehealth:** the Ohio-location sentence in B1.
- **No PHI:** "Please do not send clinical or sensitive health information by email or through this form."
- **Insights content:** general information only, no personalised advice (OAC 4732-17-01(C)(7)).

## B7. Confirm with board or counsel

1. Exact licences held, numbers and status; acceptable form of the school-psychology credential; drop "state certified".
2. Whether the Board reads (B)(5) to bar requesting online reviews and to reach former clients; position on displaying unsolicited reviews and on colleague/organiser endorsements.
3. Medicare opt-out status, affidavit and private-contract template; Medicaid screening and notice.
4. HIPAA covered-entity status; NPP against the February 2026 requirements.
5. GFE notice wording (re-download the CMS model) and GFE practice for evaluations.
6. BAAs actually signed for the exact email, form and scheduling products used; SimplePractice widget scope.
7. Current OCR tracking guidance; multi-state privacy exposure if she serves clients in other states.
8. E.Passport/APIT status before any PSYPACT wording.
9. Use of "specialist"/"expert", "concierge", and any stated wait or turnaround times.
10. Current APA Code wording (apa.org) for any quoted standard; NASP ethics were not reviewed.
11. Title III exposure and the accessibility target; accessibility of the third-party portal.

(continues in Part 3 — Content and media strategy; launch checklist)

(Part 3 of 3 — Part C: Content and media strategy; prioritized build checklist)

# PART C — Content and media strategy

Evidence quality here is weaker than in Parts A–B. Recommendations labelled "opinion" are informed judgment, not established fact.

## C1. Blog, vlog and podcast

**Cadence.** No controlled evidence links a posting frequency to local rankings. Survey data (Orbit Media, self-reported) shows longer posts and higher frequency correlate with reported results [S: https://www.orbitmedia.com/blog/blogging-statistics/]; practice-marketing vendors recommend at least two posts a month [S, self-interested].

**Recommendation (opinion):**
- Two substantive articles a month (1,200–2,000 words), each answering a real intake question from the list in A1.
- One recorded conversation a month (20–30 minutes), recorded video-first and repurposed into: a YouTube video, a podcast episode, an edited article with transcript, and 2–3 short clips.
- Sustainable for a solo clinician only if batched: one recording day a month. Start with articles and short videos; add the podcast once there are 4–6 episodes banked.
- Every piece carries her byline, credentials, a link to About, and a "last reviewed" date.

**Topic clusters (pillar page = the matching service page)**

| Pillar | Cluster topics |
|---|---|
| ADHD | Adult ADHD evaluation in Ohio; ADHD in women and girls; ADHD or anxiety; medication and testing day; what a comprehensive evaluation adds over a screener |
| Autism | Late-identified adults; masking; autism in women; AuDHD; telehealth vs in-person assessment; is a diagnosis worth it |
| Dyslexia and learning | School screening vs diagnostic evaluation; dysgraphia and dyscalculia; adult dyslexia; psychoeducational vs neuropsychological |
| School rights and IEE | What an IEE is in Ohio; requesting one at public expense; ETR disagreements; IEP vs 504; how schools must consider private reports |
| Gifted / 2e and accommodations | Twice-exceptional profiles; gifted identification in Ohio; college documentation; SAT/ACT/LSAT/MCAT accommodation requests |
| Cost and access | What evaluations cost and why; superbills and out-of-network reimbursement; HSA/FSA; Good Faith Estimates; why wait times are long locally |
| Diagnostic clarity | OCD vs anxiety; mood vs ADHD; when a broader evaluation is warranted |

**Hub structure.** One `/insights/` index with crawlable type filters (Articles / Videos / Podcast) and topic tags, with each item at its own stable URL: `/insights/articles/…`, `/insights/videos/…`, `/insights/podcast/…`. Keep a `/insights/podcast/` landing page with subscribe links.
- Why: clusters stay together for readers and internal linking, while each video gets the dedicated watch page Google requires ("a blog post where the video is complementary to the text" does not qualify for video results) [V: https://developers.google.com/search/docs/appearance/video].
- Trade-off: separate `/blog` and `/podcast` sections are simpler to build but split topics; the unified hub needs three disciplined templates.

**Good models:** Summit Center (single resources hub: https://summitcenter.us/); Stixrud Group (blog, lectures, linked "Featured in": https://stixrud.com/); Neurodivergent Insights (resources grouped by type: https://neurodivergentinsights.com/resource-overview/); Explaining Brains (audience-split navigation: https://explainingbrains.com/).

**Video hosting** (vendor pages [V] unless noted)

| Host | Cost | Privacy | Branding | Verdict |
|---|---|---|---|---|
| YouTube | Free | Privacy-enhanced mode stops embed views personalising YouTube; it is not "no tracking" [V: https://support.google.com/youtube/answer/171780] | YouTube chrome; `rel=0` only limits related videos to the same channel | Best discovery; Google's podcast surface |
| Vimeo | Creator $9/mo, Core $24.50/mo, Professional $71/mo (annual), per Oct 2026 restructure | Ad-free; domain-level embed privacy from Core | Full player branding only on Professional | Turnkey, but recent plan-change complaints [S] |
| Bunny Stream | ~$1/mo minimum, usage-based | Player collects no identifying data per vendor docs [S] | Customisable | Cheapest clean option |
| Cloudflare Stream | $5 per 1,000 min stored + $1 per 1,000 delivered | No ads | Plain player | Simple, predictable |
| Wistia | Free with branding; $79/mo to remove | Ad-free | Strong | More than a solo practice needs |
| Mux | Usage-based with $20 monthly credit | Domain restrictions | Developer-oriented | Only if the build team prefers it |
| Self-hosted MP4 | Bandwidth only | No third party | Full | No adaptive streaming; manual captions |

**Recommendation (opinion):** hybrid. Publish all public videos to a YouTube channel for discovery. On the site, show a self-hosted poster image and load the `youtube-nocookie.com` player only on click. Host the 3–5 brand videos on conversion pages (hero, why private pay, consultation walkthrough) on Bunny Stream or Cloudflare Stream so no YouTube recommendations appear beside the booking button. Budget roughly $1–10 a month.

**Podcast hosting** (vendor pricing pages [V])

| Host | Price | Notes |
|---|---|---|
| Transistor | $19/mo | Embeddable player, auto transcription, video and YouTube distribution |
| Buzzsprout | $15/mo audio; $25/mo with video | Auto transcripts on paid plans |
| Captivate | $17/mo (annual) | All features on every tier |
| Libsyn | from $8/mo | Transcripts not mentioned |
| Podbean | $12/mo (annual) | Video on higher plan |
| RSS.com | Free; $15/mo for transcripts | |
| Castos | $19/mo | WordPress-oriented |
| Spotify for Creators | Free [S] | Least control; Spotify-branded embed |

- Apple Podcasts auto-generates transcripts and displays supplied ones via the RSS transcript tag [V: https://podcasters.apple.com/support/5316-transcripts-on-apple-podcasts]. Publish the edited transcript on the episode page too (accessibility requirement, B5).
- YouTube's RSS ingestion creates static-image videos only [V: https://support.google.com/youtube/answer/13525207]; upload real video instead.
- Edison reports YouTube as the primary podcast service for 39% of weekly listeners, ahead of Spotify (20%) and Apple (11%) [S].
- No vendor page makes a privacy claim for its embedded player. Use click-to-load, or a native audio element pointed at the host's MP3.
- **Pick (opinion):** Transistor or Buzzsprout for audio distribution; YouTube for the video version.

## C2. Short practice videos

**Length evidence:** Wistia's 2026 report (13M+ videos) shows the highest engagement under one minute, viewers watching more than half of 1–5 minute educational videos, and decline after five minutes [V: https://wistia.com/blog/optimal-video-length]. Cite the direction, not exact percentages.

| Segment | Length | Placement |
|---|---|---|
| Welcome — who I am and who I help | 45–60 s | Home hero area, About |
| What an evaluation involves, step by step | 2–3 min | Process page, Evaluations overview |
| Who I work with | 60–90 s | Evaluations overview |
| For adults seeking answers | ~90 s | ADHD and autism pages |
| For parents, including what to tell your child | 90–120 s | Child/teen sections |
| What the report and feedback session look like | ~2 min | Process page (show a mock, fictional report) |
| Why private pay | ~90 s | Why-private-pay page, Fees |
| What happens in the 15-minute consultation | 45–60 s | Beside the consultation button, Contact |
| IEEs explained | ~2 min | IEE page |

**Production and presentation (opinion unless cited)**
- No autoplay. Custom poster with her face and a 3–5 word title. Click-to-load player.
- Human-edited captions and a transcript beneath every video (B5).
- Eye-level camera, soft window or key light, lavalier or USB microphone; audio quality matters more than picture.
- Bullet points rather than a teleprompter for warmth; teleprompter only for the hero video.
- B-roll: office, waiting area, desk, closed test kits. No clients, no real reports.
- **Test security:** Pearson says professionals may not share recordings or screen captures including test content on "social media or any public-facing location (e.g., YouTube)" [V: https://www.pearsonassessments.com/footer/appropriate-use-of-pearson-clinical-assessment-content.html]; APA Standard 9.11 requires protecting test materials [S]. Never show open stimulus books, record forms, blocks laid out, item screens or scoring software in video or photography. This applies to the site's still photography as well.
- Content stays general; no personalised advice on camera (OAC 4732-17-01(C)(7)).
- One video per watch page under `/insights/videos/` with `VideoObject` markup, also embedded on the relevant service page.

## C3. "In the media / workshops" page

**Patterns that work** (examples opened)
- Topics grouped by audience with learning objectives, named past hosts, downloadable speaker sheet: https://drsharonsaline.com/speaking/ (strongest model).
- Titled talk list with a simple request link, solo-appropriate: https://laconciergepsychologist.com/presentations-trainings-workshops/
- Upcoming and past talks with CE details; "Featured in" logos each linking to the actual piece: https://stixrud.com/services/lectures
- Offerings by format (webinar, half-day, consultation) and audience: https://www.theneurodiversitypractice.com/training-education

**Recommended components**
1. Short speaker bio and 2–3 downloadable headshots.
2. Workshop catalogue cards: title, audience (educators, clinicians, parents, workplaces), format and length, three learning objectives. APA 5.03 requires these descriptions to be accurate on audience, objectives, presenter and fees.
3. Media section: outlet, date, title, link to the piece. Label honestly as "Featured in", "Quoted in" or "Guest on".
4. Past engagements by year.
5. Organiser quotes (not clients), labelled with role and organisation, used with permission.
6. One-page speaker sheet (PDF, accessible).
7. Speaking-request form: organisation, date, audience, size, format, budget. No clinical data, so no BAA concern.
8. CE statement only if accurate about who the approved sponsor is.
9. `Event` markup for upcoming in-person workshops.

**Logo care.** An advertising self-regulatory decision treated an "As Seen In" logo box as implying the outlets had spoken favourably [S: https://www.kelleydrye.com/viewpoints/blogs/ad-law-access/nad-decision-considers-as-seen-in-claims]. Safer: outlet names in text, or unaltered logos each linked to the specific piece, only where she was actually featured. She must also correct media that misstate her credentials (OAC 4732-17-01(B)(4)(a)).

## C4. FAQ — the questions a private-pay evaluation client most needs answered

Compiled from eight private-pay assessment practices' FAQ pages (e.g. https://palmettopsych.com/faq/, https://stixrud.com/faq, https://www.parentchildpractice.com/faq, https://hammondpsychology.com/faq/) plus gaps we identified.

**Cost and payment**
1. How much does an evaluation cost, and what is included?
2. Do you take insurance? Why is this practice private pay?
3. What is a superbill, and what should I ask my insurance plan?
4. What is a Good Faith Estimate, and when will I receive one?
5. How does payment work — deposit, schedule, HSA/FSA, cancellation?

**Process and timing**
6. How soon can I be seen?
7. What happens at each step, from the consultation to the report?
8. How long does testing take, and is it all in one day?
9. When will I get results, and what does the report include?
10. What happens in the free 15-minute consultation?
11. Is testing in person or by telehealth? Do I need to be in Ohio?

**Fit and scope**
12. What ages do you see? Do you evaluate adults?
13. Do I need a full evaluation, or a focused one?
14. How is this different from a school evaluation, or from a neuropsychological evaluation?
15. I think I may be autistic or have ADHD but was missed as a child — can you help?

**School and accommodations**
16. Will the school accept the report? Will it get my child an IEP or 504 plan? (Diagnosis is not eligibility; no guarantee.)
17. What is an IEE, who pays, and can I choose you?
18. Can the evaluation support college or SAT/ACT/LSAT/MCAT accommodations?

**Practical**
19. How do I prepare my child, and what should I tell them? Should they take medication on testing day? (Psychologists do not prescribe.)
20. Who sees my results? How are records kept confidential, and what changes when insurance is not involved?
21. Do both parents need to consent? When should we re-evaluate?

Placement: 5–6 most relevant questions on each service page, the full set on `/faq/`, each answer short with a link to the fuller page or article. Write for readers; FAQ rich results no longer exist (A5).

## C5. Fees page and "why private pay" page

**Does publishing ranges help or hurt?** Evidence is suggestive, not conclusive.
- A Deloitte conjoint study found a lower-rated provider offering a price estimate was preferred over a higher-rated one without it [V: https://www.deloitte.com/us/en/insights/industry/health-care/health-care-pricing-strategies.html].
- Surveys report most consumers want provider prices though many never look [S].
- No study measures conversion for psychological practices.
- Locally, no Columbus practice we opened publishes an evaluation fee, so ranges are a differentiator and also answer the cost queries in A1.
- **Opinion:** publish ranges. For a premium practice they pre-qualify enquiries, reduce awkward first calls, signal confidence, and fit Ohio's rule against withholding cost information. The risk (sticker shock without context) is handled by showing hours and deliverables next to the number.

**How comparable practices publish fees** [V]

| Practice | Published | Framing |
|---|---|---|
| CPEA Atlanta | Comprehensive psychoeducational $3,480; ADHD-only $1,560; dyslexia-only $1,440 | Flat menu |
| The Parent Child Practice (Atlanta) | $3,500–$4,300, "most $4,100" | Range plus typical figure |
| Palmetto Psych (SC) | $1,700–$2,535 | ~50% due two weeks before; explains GFE |
| Harbour Point (FL) | ADHD $1,350 adult / $2,000 child; autism $1,350 / $2,500 | "No hidden fees"; inclusions per tier |
| East Bay practice (https://www.melissanolan.com/pages/psychoeducational-evaluation-cost) | Adult ADHD $3,000–$4,000; comprehensive $6,000–$7,000 | Premium; estimate after intake |
| Illumii (NC) | Child psychoeducational $2,400–$3,500; adult $2,500–$2,900 | "Ballpark" plus a "why evaluations cost what they do" explainer |

Rough 2025–26 private-pay ranges from these pages: ADHD-focused ~$1,350–$4,000; autism ~$2,100–$2,500 and higher when combined; psychoeducational ~$1,440–$4,300 (to $6,000 on the coasts); comprehensive ~$3,500–$7,000. Columbus signals sit around $1,750–$2,500 for general private-pay testing and $2,500–$5,000 for IEEs [S]. Her actual numbers are hers to set; these are context only.

**Fees page structure**
1. One or two sentences on the model.
2. Table by evaluation type: range, "most clients fall around…", typical clinician hours (interview, testing, scoring, record review, teacher/partner input, report writing, feedback), what you receive.
3. Therapy and consultation session fees.
4. What is not included (school observation, attending school meetings, later letters or forms, additional testing, IEE contract terms).
5. Payment: deposit and schedule, cards, HSA/FSA wording from B6, cancellation policy.
6. Out-of-network and superbill wording from B6, plus a short script of questions to ask the insurer.
7. Good Faith Estimate teaser linking to the full notice.
8. Medicare/Medicaid statement as confirmed (B6).
9. Consultation call to action: an exact written estimate before any commitment.

**"Why private pay" page — structure and tone**
- Lead with what the model makes possible, in concrete terms: time per client, tests chosen by clinical need, depth of the report and recommendations, direct access to the psychologist, scheduling, and privacy (no diagnosis shared with an insurer unless the client chooses to submit a superbill).
- State any speed claims as current facts she can keep true ("currently scheduling within X weeks", updated regularly) — the live site's "Now scheduling December 2026" line is a good pattern.
- Say plainly that insurance-based, hospital and school evaluations are the right choice for many families, and link to them. Do not disparage them.
- Avoid "best", "gold standard", "guaranteed" and outcome promises. State that an evaluation cannot promise a particular diagnosis, school eligibility or accommodation approval.
- Use "investment" sparingly; hours and deliverables justify the fee better than adjectives.
- Close with the consultation button and the email button.

---

# Prioritized build checklist

## Must have at launch

**Compliance**
1. Credentials corrected: "Licensed Psychologist", LPCC, school-psychology credential spelled out as issued; no "state certified"; licence numbers recommended (B1).
2. No client testimonials, no review-request links, no superlatives or outcome guarantees (B1–B2).
3. `/good-faith-estimate/` page with CMS model text; linked from footer, Fees and consultation areas (B3).
4. Notice of Privacy Practices as HTML + PDF, footer link; counsel to confirm it meets February 2026 content rules (B4).
5. Privacy policy that matches the site's actual data handling; accessibility statement (B4–B5).
6. Footer disclaimers: emergencies/988, no psychologist–client relationship, telehealth limited to clients located in Ohio, no clinical details by email or form (B6).
7. Medicare/Medicaid position confirmed and stated accurately (B6).
8. Consultation request and "Email Emily" built on the safe pattern: minimal fields, no free-text clinical box, BAA-covered processor and mailbox or a link to the SimplePractice portal (B4).
9. No GTM, ad pixels, session replay, chat widgets, reCAPTCHA or third-party fonts; maps and video click-to-load (B4).
10. WCAG 2.2 AA build: contrast, focus, 24px targets, reduced-motion support, captions and transcripts on any launch video (B5).
11. No test materials visible in any photo or video (C2).

**SEO and migration**
12. Same host and home URL; home title and H1 keep the "ADHD, Autism & Dyslexia Evaluations in Dublin, OH" theme; all current topics retained (A3).
13. Core pages live: Home, About, Evaluations overview, ADHD, Autism, Dyslexia/Learning, IEE, Diagnostic clarity, Therapy, Consultation & Training, Process, Fees, Why Private Pay, FAQ, Contact (A3).
14. Redirects: `/sign-in` to the portal, old NPP path, old legal pages; optional hash-routing script (A3).
15. Unique titles and descriptions; XML sitemap; robots.txt with sitemap line; canonicals; Search Console verified before cutover (A3, A6).
16. `MedicalBusiness` JSON-LD with corrected address and postcode, `Person`/`ProfilePage` on About, `BreadcrumbList`, `Service` on service pages (A5).
17. Core Web Vitals in the "good" range; AVIF/WebP images with dimensions; self-hosted fonts (A6).
18. NAP identical everywhere including the suite number; GBP, Psychology Today, LinkedIn and Facebook updated on cutover day (A4).
19. Cookieless analytics or Search Console only (A6).

## Soon after launch (first 1–3 months)

20. Welcome video and 2–3 short practice videos, with edited captions, transcripts, watch pages and `VideoObject` markup (C2).
21. Media / workshops / speaking page with catalogue, one-sheet and request form (C3).
22. Insights hub with the first 6–8 articles, weighted to the open gaps: IEE in Ohio, adult and women's autism, cost and superbills, dyslexia screening vs evaluation (A2, C1).
23. Directory work: OCALI, Cap4Kids, CHADD, IEE evaluator and college referral lists (A4).
24. Gifted/2e and accommodations pages, if she offers those services (A3).
25. Video sitemap; quarterly scan for third-party requests (A6, B4).

## Later

26. Podcast (host, RSS, episode pages with transcripts) once 4–6 episodes are recorded; YouTube channel as the video home (C1).
27. Remaining practice videos; clips for LinkedIn (C2).
28. Split adult and child service pages when content justifies it; district-specific IEE content (A3).
29. `Event` markup for in-person workshops; organiser endorsements once the boards' position is confirmed (A5, B2).
30. Quarterly review of fee ranges, scheduling statements and "last reviewed" dates so every public statement stays true (B1).

## Items we could not verify (carry into the brief as open)

- HHS pages (OCR tracking bulletin current text, email FAQ, February 2026 model NPP) — site blocked.
- APA Ethics Code wording against apa.org; NASP ethics; any Ohio Board guidance on websites or reviews.
- Whether CMS revised the GFE model notice in the 2026 renewal.
- "Psychologist" as a GBP category and GBP telehealth attributes.
- BAA positions of Plausible, Fathom, Proton, Hushmail, Paubox and the SimplePractice widget.
- Status of ORC 5162.80; Ohio "4HOPE" crisis text line; Ohio's Medicare contractor details.
- Real search volumes, rank positions and local-pack results (no tools available).
- Her actual licence types, PSYPACT authorisation, Medicare opt-out status and HIPAA covered-entity status.

END OF REPORT (3 parts)
