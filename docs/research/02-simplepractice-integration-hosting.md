# Research 2 — SimplePractice, integration & hosting

> Research report produced by a specialist session for the lead session on 2026-12-09. Research only; legal and compliance points are to be confirmed with the relevant board or counsel.

All facts checked 2026-12-09 against primary pages unless tagged. Tags: **[Observed]** = my own test of public URLs/DNS; **[Inference]** = reasoned, not documented; **[UNVERIFIED]** = could not confirm on a primary source. "SP" = SimplePractice. SP help articles are cited by ID: `support.simplepractice.com/hc/en-us/articles/<ID>`.

## Headline findings

1. **Moving the website does not by itself unlock a cheaper SP plan.** The Professional Website is bundled at no extra cost, not an add-on. A saving only exists if she is on a higher tier than she needs.
2. **The embeddable booking widget is Plus-only ($99/mo).** On Essential ($79) or Starter ($49) the new site can still link straight to the portal's request page, which works on every plan and is better for privacy.
3. **SP has no public API, SSO, webhooks or iframe support.** "Fully integrated" can only mean branded links and (on Plus) SP's modal widget.
4. **The domain is already at Namecheap** (registrar and BasicDNS), DNSSEC-signed, with Google Workspace email. Namecheap has no static-site/GitHub product; its shared hosting works but is the weaker option.
5. **Order matters at cutover:** turn off the custom domain inside SP before repointing DNS.

---

# Part A — SimplePractice

## A1. Plans and prices

Sources: https://www.simplepractice.com/pricing/ , https://www.simplepractice.com/pricing/compare-plans/ , articles 360034957931 (features by plan, updated 2026-11-02), 115005956266 (pricing FAQ), 207927123 (managing plan).

| Plan | Price | New-customer promo |
|---|---|---|
| Starter | $49/mo | $24.50 for 3 months |
| Essential | $79/mo | $39.50 for 3 months |
| Plus | $99/mo (first clinician) | $49.50 for 3 months |

- **No annual billing exists.** All plans are "billed monthly"; no annual price or discount appears on any page. Yearly cost is simply 12x: $588 / $948 / $1,188.
- Existing customers get no discounts ("we don't offer discounts on existing subscription plans"). No refunds; downgrades give a prorated account credit.
- Card processing is 3.15% + $0.30 on every plan. Claims $0.39 each. Sales tax may apply.
- Legacy/grandfathered plans: **[UNVERIFIED]** — nothing in the help center; only her Plan info page will show it.

| Feature | Starter | Essential | Plus |
|---|---|---|---|
| Professional Website | Yes* | Yes | Yes |
| Custom domain (website only) | Unclear* | Yes | Yes |
| Client Portal (web + app) | Yes | Yes | Yes |
| Online appointment requests (in portal / by link) | Yes | Yes | Yes |
| Embeddable appointment-request widget | No | No | **Yes** |
| Embeddable contact-form widget | No | No | **Yes** |
| Contact form (SP-hosted link) | Yes | Yes | Yes |
| Secure messaging | No | Yes | Yes |
| Telehealth (1:1) | Yes | Yes | Yes |
| Paperless intakes | Yes | Yes | Yes |
| Custom note/assessment templates, Wiley planners | No | Yes | Yes |
| Good Faith Estimates | Yes | Yes | Yes |
| Online payments, AutoPay | Yes | Yes | Yes |
| Directory listing (Monarch, now renamed "Therapy Finder") | Yes | Yes | Yes |
| Analytics dashboard and reports | No | Yes | Yes |
| Advanced analytics (Insights tab) | No | No | Yes |
| Reminders (email/SMS/voice) | Telehealth appts only | Yes | Yes |
| Calendar sync | No | One-way | Two-way (Google) |
| Team members, phone support, client announcements | No | No | Yes |

\*Sources conflict: the compare page, article 360034957931 and the Website FAQ (41902223725453: "available at no additional cost on all subscription plans") include Starter; article 360051935032 says "only available with the Essential and Plus plans". Irrelevant once the site moves.

## A2. Lowest suitable plan and savings

- The website is bundled, so dropping it saves nothing by itself.
- Lowest plan keeping portal + online appointment requests (by link): **Starter**.
- Lowest plan keeping the embeddable widget: **Plus** (article 115004734123: "only available on the Plus plan").

| Current → recommended | Saving | What she loses |
|---|---|---|
| Plus → Essential | $20/mo, $240/yr | Embeddable widgets (use links instead), Insights tab, two-way calendar sync, client announcements, team seats, phone support, payment links by text, included group appointments |
| Plus → Starter | $50/mo, $600/yr | All of the above plus secure messaging, non-telehealth reminders, custom templates, Wiley, analytics, calendar sync |
| Essential → Starter | $30/mo, $360/yr | Secure messaging, non-telehealth reminders, custom templates, Wiley, analytics, calendar sync |
| Essential → Essential | $0 | Nothing |
| Starter → Starter | $0 | Nothing |

- **Recommendation:** Essential is the sensible floor for an evaluation-and-therapy practice (secure messaging, reminders and custom templates matter). If she is on Plus and uses none of the Plus-only items, drop to Essential and save $240/yr. Starter is not recommended.
- If a widget left on a site after a downgrade, "clients will see an error message" (207927123) — so decide the plan before building widget code into the site.
- Check/change at Settings > Practice > Plan info > Change plan (account owner only).

## A3. Pointing the domain away / disabling the website

**What I observed on her live setup today [Observed]**

| URL | Result |
|---|---|
| `emily-wojniak-heselton.clientsecure.me/` | 302 to `www.dremilywh.com/` |
| `…clientsecure.me/sign-in` | 200, served directly |
| `…clientsecure.me/request/service` | 200, served directly |
| `…clientsecure.me/privacy` | 200 |
| `www.dremilywh.com/sign-in`, `/privacy`, `/terms-of-service`, `/license` | 200 |
| `www.dremilywh.com/request` | 307 to `/request/service` |
| `/client-portal-api/practice-website-uploads/454034` (either host) | 302 to an SP CloudFront PDF (`…/upload_454034/Privacy_Policies.pdf`) |

**Answers**
- **Does the `clientsecure.me` portal keep working?** Yes. `/sign-in` and `/request` already answer on that host independently. Only its root redirects to the custom domain, and only while the custom domain is connected (article 34697364111629).
- **Do bookmarks to `www.dremilywh.com/sign-in` break?** Yes, unless the new host redirects them. (Update, 11 December 2026: the new site launches on `www.dremilypsych.com`, so the whole of `www.dremilywh.com` needs a 301 redirect to it, path for path where one exists.) After DNS moves, every path on the domain is served by the new host **[Inference]**. Add redirects (list in B5).
- **Do uploaded files stay hosted?** **[UNVERIFIED]** by documentation. The PDF resolves via the `clientsecure.me` host today, but nothing says it survives turning the website off. Treat it as at risk: get the original PDF from the client and host a copy on the new site.
- **What to change in SP:** Marketing > Website and domain > "Turn off custom domain" > "Yes, Stop Connection". Optionally also turn the Professional Website off, which "will revert the Client Portal back to its original landing page" (41902223725453); otherwise the old one-page site stays live at `clientsecure.me` as duplicate content.
- **Order:** (1) build and stage the new site with links to `clientsecure.me`; (2) turn off the custom domain in SP; (3) repoint DNS; (4) verify redirects; (5) turn off the Professional Website; (6) tell clients the portal address. SP documents only steps 2–3.
- **Rollback caveat:** reconnecting a custom domain takes "24–72 hours" (41896660390413), so rollback of the SP site is not instant. The portal on `clientsecure.me` is unaffected throughout.
- Therapy Finder listing has its own toggle (Marketing > Directory) and does not depend on the website (37170656954765).
- Whether SP system emails link to the custom domain or `clientsecure.me` is **[UNVERIFIED]**; the redirects cover either case.

## A4. Integration options for an external site

**Links (work on every plan, any host)**
- Portal sign-in: `https://emily-wojniak-heselton.clientsecure.me/sign-in` [Observed].
- Appointment request: `…clientsecure.me/request` [Observed]. Documented copyable links live at Settings > Scheduling and inquiries (41706815165453, described as a Plus group feature; the plain URL resolves regardless).
- Contact form (prospective-client inquiry): Settings > Scheduling and inquiries > Contact form > Copy link, all plans (33457058133901). Fixed fields: name, DOB, email, phone, state, free text; not editable.

**Widget (Plus only)**
- Get the code at Settings > Scheduling and inquiries > Widgets > Copy code (115004734123). A toggle switches between appointment-request and contact-form versions.
- Form of the snippet [Secondary + Observed; the help article does not print it]: an `<a class="spwidget-button" data-spwidget-scope-id data-spwidget-scope-uri data-spwidget-application-id data-spwidget-autobind>` plus `<script src="https://widget-cdn.simplepractice.com/assets/integration-1.0.js">`. Always use her real copied code.
- Rendering [Observed in script]: the button opens a full-screen modal with a centred iframe (up to 1001px wide). Not inline, not a new tab. The `href` is the no-JS fallback.
- Styling: the button is our own element, so fully styleable (keep the `data-spwidget-*` attributes). The modal contents are a cross-origin iframe and cannot be styled.
- The script must load after the button; on client-side-routed pages call `window.spWidgetAutoBind()` again [Observed in script, undocumented].
- SP support "can't assist with adding or customizing the widget for another website".

**Free 15-minute consultation for new clients** (41919706207757, 207624876)
- Create service "Initial Consultation – No Charge" ($0, 15 min); tick "Allow online appointment requests" and "Allow requests from new clients"; add it to an availability block.
- "Only services that are available to new clients will appear in the widget." To restrict new clients to the consult, leave "Allow requests from new clients" unticked on every other service.
- There is no "new clients only" flag; existing clients with request permission may also see it **[Inference]**.
- All requests need her accept/decline; no instant booking.
- No documented per-service deep link. Undocumented attributes (`data-spwidget-cpt-code-id`, `-client-type`) exist in the script but are untested.

**Inside the authenticated portal only:** secure messaging, intake forms/documents, billing and payments (per-client emailed links, DOB check), telehealth links (sent in reminders). None can be embedded.

**API / SSO / webhooks / iframe**
- "SimplePractice doesn't currently offer a public-facing API" (360034957931). No developer program, webhooks, OAuth or official Zapier app found.
- Portal pages send `X-Frame-Options: SAMEORIGIN` [Observed], so they cannot be iframed.

**What "fully integrated" can realistically mean later**
- Branded "Client Portal", "Request a free consultation" and "Send a message" buttons throughout the site, plus short own-domain URLs (`/portal`, `/book`) that redirect to SP.
- On Plus: the request and contact modals opening over our pages without leaving the site.
- A consult-first flow via the service settings above; a link to the Therapy Finder profile.
- **Not possible:** the portal inside our pages, single sign-on, live availability on our pages, our own forms writing into SP, on-site payments, restyling SP screens, reliable conversion tracking.

## A5. Known issues

- **Trackers [Observed]:** the widget's hidden iframe loads on every page view that carries a button, before any click, and requests Google Tag Manager (`GTM-5WDWM2VH`, SP's own container — the same one on her current site), Segment, Stripe, DataGrail and Bugsnag. No cookies are set on the host page. A plain link avoids all of this on the marketing site.
- SP states "There are no pixels in the SimplePractice platform or client-facing websites" (46374158732941); the requests above are what I saw, and I did not inspect what the GTM container fires.
- **Platform problems** documented for Wix, GoDaddy, Squarespace, Weebly and WordPress (script stripping). A hand-built static site avoids these.
- **Accessibility:** no WCAG/VPAT statement found; the script has no host-side focus trap or Escape handler [Observed]. Always keep a plain-link fallback.
- **HIPAA/BAA:** SP's BAA is part of its Terms and accepted at sign-up (https://www.simplepractice.com/baa/). It covers data SP handles, not the new web host, form tools or analytics.

---

# Part B — Hosting and deployment

## B1. Current DNS [Observed, dns.google + Verisign RDAP]

| Item | Value |
|---|---|
| Registrar | NameCheap, Inc. (IANA 1068); created 2025-05-14, expires 2027-05-14; clientTransferProhibited |
| Nameservers | `dns1/dns2.registrar-servers.com` (Namecheap BasicDNS) |
| DNSSEC | **Signed** (DS key tag 23492, alg 13) |
| Apex A | `99.83.227.95` (SP), TTL 1800; 301 to `https://www.` |
| www | CNAME `website.simplepractice.com`, TTL 1800 |
| AAAA, CAA | None |
| MX | `1 smtp.google.com` (Google Workspace) |
| SPF | `v=spf1 include:_spf.google.com include:spf.simplepractice.com ~all` |
| DKIM | `google._domainkey` present; 12 other common selectors absent |
| DMARC | `v=DMARC1; p=none; rua=mailto` on her own domain |
| Other TXT | `google-site-verification=…` |

**Must be preserved:** MX, SPF (including the SP include), Google DKIM, DMARC, the Google verification TXT. DKIM selectors cannot be enumerated from outside, so export the full host-record list from Namecheap before any nameserver change.

## B2. Hosting options

**Namecheap** (https://www.namecheap.com/hosting/ ; knowledgebase articles; the detailed shared-hosting page was bot-blocked)

| | Stellar | Stellar Plus | EasyWP Starter |
|---|---|---|---|
| First year (yearly billing) | ≈$27.36 | ≈$35.76 | ≈$38.88 |
| Renewal per year | $55.88 | $85.44 | ≈$68.88 |
| Sites / storage | 3 / 20 GB | Unlimited / unmetered | 1 WordPress / 10 GB |
| SSH / Git | SSH port 21098 (enable in cPanel), cPanel Git | Same | SFTP only, no Git |
| Backups | Internal only | AutoBackup | — |

- **SSL:** free certificate for 1 year only, then a paid renewal; whether free AutoSSL is available afterwards is **[UNVERIFIED]**.
- **Email risk:** the standard setup switches to Namecheap hosting nameservers, and "all the custom DNS records for your domain will be overwritten" — that would break Google Workspace mail. Safe route: stay on BasicDNS and point only A records at the server; set cPanel Email Routing to Remote.
- **No static-site or GitHub-connected product** found at Namecheap [absence, not a statement]. The Namecheap API needs IPv4 whitelisting, so it is impractical from GitHub Actions.
- **GitHub Actions patterns that work on Stellar:** (a) rsync over SSH port 21098 with a deploy key (best); (b) `SamKirkland/FTP-Deploy-Action` with `protocol: ftps` (default is plaintext FTP); (c) cPanel Git + `.cpanel.yml`. Caveats: the SSH key has full account access; 20 failed logins blocks the IP.

**Static hosts**

| | Cloudflare Pages/Workers (Free) | Netlify (Free) | GitHub Pages |
|---|---|---|---|
| Cost | $0 | $0; Personal $9/mo | $0 public repo; private needs paid plan |
| Limits | 500 builds/mo; static requests unlimited | 300 credits/mo hard cap; 15 credits per production deploy (~20 deploys/mo), site paused when exhausted | 1 GB site, 100 GB/mo soft |
| Deploy from GitHub | Native | Native | Native |
| Apex with DNS left at Namecheap | **No** — zone must use Cloudflare nameservers | Yes (ALIAS) | Yes (ALIAS or A records) |
| Redirects | `_redirects` file | Yes | None server-side |
| Forms | None built in (Function + Turnstile) | Built in, free | None |
| Commercial use | No restriction found | Allowed | Not for running "your online business" |
| BAA on this tier | No (Enterprise only) | No (Enterprise only) | No **[UNVERIFIED]** |

- Cloudflare now steers new static sites to Workers static assets (also free, same `_redirects` support); either works.
- Namecheap BasicDNS supports apex ALIAS records and 1-minute TTLs, so Netlify or GitHub Pages can run with DNS left untouched at Namecheap.

**Host recommendation**
- **Recommended: Cloudflare (Pages or Workers static assets), domain stays registered at Namecheap, DNS moves to Cloudflare.** Free, fastest, simplest GitHub deploy, real redirects for the old SP paths, free permanent SSL, free cookieless analytics.
- **Runner-up: Namecheap Stellar** with GitHub Actions rsync, DNS left on BasicDNS. Honours the client's preference and keeps one vendor; costs about $56/yr at renewal plus a possible SSL fee, and has more moving parts.
- Netlify Free is workable with no DNS move, but the deploy-credit cap is tight for a regularly updated blog.

## B3. Site architecture

| | Astro + git CMS | Eleventy + git CMS | WordPress on Namecheap |
|---|---|---|---|
| Hosting cost | $0 | $0 | $56–139/yr |
| Plugins/licences | $0 | $0 | ≈$430–490/yr for a typical forms/SEO/security/backup stack |
| Security upkeep | Almost none (no server, no database) | Same | Continuous: 11,334 new WordPress-ecosystem vulnerabilities in 2025, 91% in plugins (Patchstack 2026) |
| Performance | Static HTML, built-in image optimisation, view transitions | Static HTML | Depends on caching and plugins |
| Editing | Form-based CMS writing to GitHub | Same | Best-known editor |

- **Recommendation: Astro 7** (current 7.4.x; MIT-licensed, part of Cloudflare since Jan 2026) with Markdown content collections for blog, vlog, podcast episodes and "in the media"; `@astrojs/rss` for feeds; view transitions and light scroll animation for the premium feel.
- **Editing:** Pages CMS (hosted free tier; editors invited by email, every save is a commit) as first choice; Sveltia CMS as the alternative. Add this in a later phase; content is plain Markdown either way.
- **Runner-up: Eleventy 3.1** with the same CMS. Note Eleventy is being rebranded "Build Awesome" for v4, so its direction is less settled.
- **WordPress is not recommended:** highest cost and ongoing security work, and it does not deploy cleanly from GitHub (EasyWP has no Git or SSH).
- **Video:** YouTube via `youtube-nocookie.com` behind a click-to-load facade (lite-youtube-embed), so nothing reaches Google until a visitor clicks. Astro has no native video hosting.
- **Podcast:** use a podcast host rather than self-hosting audio (Apple requires byte-range support, GUIDs, 1400–3000px square artwork). Entry prices: RSS.com free, Podbean $12/mo, Buzzsprout $15/mo, Captivate $17/mo, Transistor $19/mo. Build episode pages on the site from the feed.
- **Analytics:** Cloudflare Web Analytics (free, cookieless). No ad pixels.

## B4. Contact and email

| Option | PHI exposure on our host | Cost | Verdict |
|---|---|---|---|
| Link to SP request / contact form | None; data goes straight to SP under her BAA | $0 | **Recommended for consultation requests** |
| `mailto:` "Email Emily" + disclaimer | None on the host; email lands in Google Workspace | $0 | **Recommended for general contact** |
| SP widget (Plus) | None on the host, but loads third-party scripts per page | Needs Plus | Optional later |
| Generic form service (Formspree, Web3Forms, Netlify Forms) | Stores submissions with a vendor offering no BAA | $0–15/mo | Avoid |
| HIPAA form with BAA | Covered | Hushmail $14.99/mo (3 forms); Jotform Gold $99–129/mo | Only if she insists on an on-site form |

- Google Workspace offers a BAA, accepted by the admin in the Admin console; she should confirm it is accepted, since prospective clients email her there. Which editions qualify is **[UNVERIFIED]** from Google.
- **Spam:** with no form there is nothing to spam; obfuscate the mailto address lightly. If a form is ever added, Cloudflare Turnstile is free.
- **Standard disclaimer elements** (wording to be approved by the client): email is not secure and confidentiality cannot be guaranteed; do not include sensitive clinical details; contacting does not create a psychologist-client relationship; not monitored for emergencies — call 911, call or text 988, or go to the nearest ER; expected response time; use the client portal for clinical matters.
- **Tracking context:** HHS's 2022/2024 tracking bulletin was partly vacated in AHA v. Becerra (June 2024; HHS dropped its appeal), so page-view analytics on public pages are not in themselves a HIPAA disclosure. This rests on secondary sources (AHA, Holland & Knight); hhs.gov blocked every fetch **[UNVERIFIED primary]**. Ad pixels still carry FTC and state-law risk.

## B5. Cutover plan (recommended host; adapt the DNS step for the runner-up)

**Stage 0 — prepare (any time)**
1. Export all Namecheap host records (screenshot or copy), including any DKIM records not visible publicly.
2. Get the original Notice of Privacy Practices PDF; host it on the new site.
3. Build and review on the staging URL (`*.pages.dev`) with `noindex`.

**Stage 1 — move DNS only, site unchanged (about a week before launch)**
1. Turn DNSSEC off at Namecheap and wait a day for the DS record to clear. Skipping this breaks the whole domain, email included.
2. Create the Cloudflare zone with identical records: MX, SPF, DKIM, DMARC, verification TXT, and web records still pointing at SP as DNS-only (not proxied).
3. Switch nameservers at Namecheap to Cloudflare. Verify site, portal and a test email in both directions.
4. Re-enable DNSSEC through Cloudflare (add its DS record at Namecheap).

**Stage 2 — launch (low-traffic time, client available)**
1. In SP: turn off the custom domain.
2. In Cloudflare: attach `www` and apex to the new site; apex redirects to `www`.
3. Redirects on the new host:
   - `/sign-in` → `https://emily-wojniak-heselton.clientsecure.me/sign-in`
   - `/request` and `/request/*` → same path on `clientsecure.me`
   - `/client-portal-api/*` → same path on `clientsecure.me` (302), and the privacy PDF link → our hosted copy
   - `/privacy`, `/terms-of-service`, `/license` → the new site's own privacy/terms pages (these were SP's platform pages)
   - Any other portal-style path found in SP emails → `clientsecure.me`
4. Post-launch checks: HTTPS on apex and www, every redirect, portal sign-in end to end, a consultation request arriving in SP, email send/receive, SPF/DKIM/DMARC pass on a test message, `noindex` removed, sitemap submitted to Search Console, Google Business Profile and directory links updated.
5. In SP: turn off the Professional Website; tell clients the portal address.

**Rollback**
- Stage 1: switch nameservers back to BasicDNS (records are still there).
- Stage 2: restore the `www` CNAME and apex A record and reconnect the custom domain in SP — allow 24–72 hours. Meanwhile the portal still works on `clientsecure.me`, and the new site can stay up with a banner.

**If using Namecheap Stellar instead:** skip Stage 1; stay on BasicDNS, lower TTLs to 1 minute a day ahead, then swap only the apex A and `www` records to the hosting IP at launch. Do not switch to Namecheap hosting nameservers.

## B6. Access needed from the client

| Need | Safest way to provide |
|---|---|
| GitHub repository | Client (or lead) owns the repo; collaborators invited by GitHub username |
| Cloudflare | Client creates the account and invites the deployer as a member; deploys use a scoped API token stored as a GitHub Actions secret |
| Namecheap DNS / nameserver change | Client makes the changes on a screen-share, or uses Namecheap's share-access feature for the domain **[UNVERIFIED that it covers DNS]**; no password sharing |
| Namecheap Stellar (runner-up only) | Client enables SSH and authorises a deploy public key in cPanel; private key lives only in GitHub Actions secrets |
| SP links and widget code | Client copies them from Settings > Scheduling and inquiries; they are not secrets. No SP login should be shared |
| SP plan | Screenshot of Settings > Practice > Plan info |
| Privacy notice PDF, logo, photos | Ordinary file share |

Never send passwords, keys or tokens by email or chat; use invitations, a password manager share, or direct entry into GitHub/Cloudflare secrets. The client should have 2FA on Namecheap, Google, GitHub, Cloudflare and SP.

---

# Recommendations

**SimplePractice plan**
- Confirm the current plan first. If Plus and no Plus-only feature is in real use: move to **Essential**, saving $240/yr, and use portal links instead of the widget.
- If already on Essential: no change. Do not go to Starter.
- If she specifically wants the in-page booking modal in the later phase, that requires staying on (or returning to) Plus.

**Host and stack**
- **Astro + Markdown content, deployed from GitHub to Cloudflare** (DNS on Cloudflare, domain registration stays at Namecheap), Pages CMS for later editing, YouTube facade embeds, a podcast host, mailto plus SP links for contact.
- Runner-up: same Astro site on **Namecheap Stellar** via GitHub Actions rsync, DNS left on BasicDNS.

**Estimated yearly cost**

| Item | Before | After (recommended) |
|---|---|---|
| SimplePractice | $1,188 (Plus) or $948 (Essential) | $948 (Essential) |
| Web hosting | $0 (bundled in SP) | $0 Cloudflare (runner-up: ≈$27 first year, $56 after) |
| Domain renewal | Unchanged (≈$15–20 **[UNVERIFIED]**) | Unchanged |
| Google Workspace | Unchanged (price **[UNVERIFIED]**) | Unchanged |
| Podcast host (when launched) | — | $0–228 |
| HIPAA form (only if wanted) | — | $0, or ≈$180 for Hushmail |
| **Total excluding domain/email** | **$948–1,188** | **$948** (plus podcast host later) |

Net: $240/yr saved if she is on Plus today; $0 change if on Essential. The move is justified by the site itself, not by SP savings.

**Open questions only the client can answer**
1. Which SP plan is she on, and is the price a legacy one?
2. Which Plus/Essential features does she actually use (secure messaging, reminders, Insights, two-way calendar sync, text payment links)?
3. Is the Google Workspace BAA accepted in her Admin console?
4. Is she comfortable with DNS moving to Cloudflare while the domain stays at Namecheap, or does she want everything at Namecheap?
5. Should new clients be able to request only the free consultation online, or evaluations/intakes too?
6. Does she want any on-site form, or are "Email Emily" plus SP links acceptable?
7. Who will edit content later, and do they have (or accept creating) a GitHub login?
8. Podcast and video: existing channels/hosts, or starting fresh?
9. Can she supply the original privacy-notice PDF, and should `/privacy` become her own website privacy policy?
10. Are there other DNS records (extra DKIM, verification records) in the Namecheap panel that public lookups cannot see?

**Could not verify**
- Whether SP uploaded files survive turning the website off; which domain SP emails link to; her exact widget snippet; behaviour of undocumented widget attributes.
- SP legacy plans; whether Starter truly includes the website/custom domain.
- Namecheap: SSL cost after year one, CDN limits, datacentre surcharge, whether checkout auto-switches nameservers, share-access scope, .com renewal price.
- HHS bulletin primary text; Google Workspace BAA-eligible editions and prices; BAA positions of GitHub and Namecheap.

Assumptions: solo clinician (no team seats); US audience; low traffic; no client data is ever to be stored on the marketing host.
