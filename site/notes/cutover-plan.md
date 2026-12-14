# Switching `dremilywh.com` over to the new site: plan

Prepared by the site operations session on 14 December 2026, from outside only. Nothing has been changed on Cloudflare, Namecheap or SimplePractice, and nothing has been deployed. Every step below waits for Steve's go-ahead.

Contents

0. Where things stand
1. What the old site is today
2. Proposed redirects
3. The Cloudflare changes, exactly
4. Mail: the baseline, and what cannot be seen from outside
5. Order of steps, with a rollback for each
6. Decisions for Steve
7. What was not checked

## Where things stand (updated 14 December 2026, 2:45 pm Eastern)

| Step (section 5) | State |
|---|---|
| 0. Record and compare the DNS | **Done.** The hosting session saved a full-page screenshot of Namecheap's Advanced DNS page on Steve's Mac mini before any change: seven records and no others. Cloudflare's copy of the zone holds the same seven, all DNS only, and this session compared each one with public DNS character for character, the DKIM key included: all match. No redirect rules exist on the zone yet. |
| 1. Launch build | Not started. Dr. Emily has approved the live site, so content no longer holds it up. Waits for Steve's go-ahead. |
| 2. DNSSEC off at Namecheap | **Done at about 2:30 pm Eastern (19:30 UTC) on 14 December,** by the hosting session with Steve's OK. Public resolvers already answer "no DS record". The wait runs until **2:40 pm Eastern (19:40 UTC) on Tuesday 15 December** (see below). |
| 3. Nameservers | Not started. The pair for this zone is `piper.ns.cloudflare.com` and `yoxall.ns.cloudflare.com`, read from the zone itself (the same pair as `dremilypsych.com`). The zone shows "pending". |
| 4 to 8 | Not started. |

**Access.** The Cloudflare key was widened the same afternoon (same value). It now covers Pages and D1 on the account and, for the two zones only: Zone Read, DNS Edit, Zone Settings Edit, Single Redirect Edit, SSL and Certificates Read, Zone WAF Edit. Sections 3 and 5 can therefore be done from this session by API; only Namecheap and SimplePractice need a browser and Steve.

**How long to wait after switching DNSSEC off: 24 hours is enough.** The first version of this plan said 48. The `.com` registry hands out the DS record with a lifetime of 24 hours, so no resolver can still be holding it more than 24 hours after the registry dropped it. The extra day was allowance for the registry being slow to drop it, and it was not slow: two independent public resolvers showed it gone by 19:40 UTC. So the nameservers may be changed from 19:40 UTC on 15 December, after one more check that several resolvers still show no DS record. This session cannot ask the `.com` servers directly (its network does not pass raw DNS queries), so that check is made through public resolvers.

## The short version

- The old site is **one page**. Only the home page of `www.dremilywh.com` is a marketing page. Every other address that answers there is the SimplePractice client portal, and every one of those answers identically, today, at `emily-wojniak-heselton.clientsecure.me`.
- So two rules are enough: the home page goes to the new site; everything else goes to the same path on `clientsecure.me`.
- **`dremilywh.com` has DNSSEC switched on at Namecheap.** If the nameservers are changed while it is on, the domain stops resolving for many people, and that includes Dr. Emily's email. It has to be switched off first, with a wait of a day before the nameserver change. (Switched off on 14 December; see "Where things stand".)
- The new site is still `noindex`. Pointing the old, indexed home page at it would take the practice out of search results. The launch build has to go live before the home page redirect does. That makes this cut-over the public launch, which today is still waiting on Dr. Emily's content answers.
- The steps are arranged so that no step both moves the nameservers and changes what visitors see. Each can be undone on its own.

## 1. What the old site is today

Checked on 14 December 2026 with an ordinary browser's request headers.

The site is a SimplePractice "practice website": a single page built into the client portal application. It has no sitemap (`/sitemap.xml` answers 404) and its `robots.txt` allows everything. Its menu links are sections of the one page (`#home`, `#about`, `#services`, `#locations`). Its footer links go to the portal.

The files under `content/pages/` in this repository are **not** copies of the old site. They are draft wording for the new site, with proposed new addresses. They add nothing to this inventory.

**Hosts.** Only two names exist: `dremilywh.com` and `www.dremilywh.com`. There is no wildcard and none of the usual other names (`mail`, `calendar`, `portal` and so on) resolve.

| Request | Answer today |
|---|---|
| `http://dremilywh.com/…` | 301 to `https://dremilywh.com/…` |
| `https://dremilywh.com/…` | 301 to `https://www.dremilywh.com/…`, path kept |
| `http://www.dremilywh.com/…` | 301 to `https://www.dremilywh.com/…` |

The site sends `Strict-Transport-Security: max-age=63072000` (two years, this host only). Browsers that have visited will insist on a valid HTTPS certificate for `www.dremilywh.com` from the first moment after the switch. Step 4 in section 5 exists because of this.

**Addresses on `https://www.dremilywh.com`, and the same path on `https://emily-wojniak-heselton.clientsecure.me`**

| Path | Old domain | `clientsecure.me` | What it is |
|---|---|---|---|
| `/` | 200 | 302 to `https://www.dremilywh.com/` | **Marketing.** The one-page site. Title "ADHD, Autism & Dyslexia Evaluations in Dublin, OH \| Dr. Emily"; canonical address `https://www.dremilywh.com/`. |
| `/home`, `/home/` | 301 to `/` | 301 to `/` | Marketing (an alias of the home page) |
| `/sign-in` | 200 | 200 | Portal: client sign-in |
| `/request` | 307 to `/request/service` | the same | Portal: appointment request |
| `/request/service` | 200 | 200 | Portal: appointment request, first step |
| `/request/clinician`, `/request/location`, `/request/information` | 307 to `/request/service` | the same | Portal: later steps, which restart when opened cold |
| `/widget` | 307 to `/widget/service` | the same | Portal: the booking widget |
| `/widget/service` | 200 | 200 | Portal |
| `/messaging` | 200 | 200 | Portal: secure messages |
| `/documents`, `/appointments`, `/billing`, `/messages` | 307 to `/` (not signed in) | 307 to `/` | Portal: signed-in areas |
| `/privacy`, `/terms-of-service`, `/license` | 200 | 200 | SimplePractice's own legal pages |
| `/client-portal-api/practice-website-uploads/454034` | 302 to a PDF named `Privacy_Policies.pdf` on SimplePractice's file store | the same | The practice's privacy document, linked from the old page's footer |
| `/favicon.ico`, `/robots.txt` | 200 | 200 | |
| `/sitemap.xml` | 404 | 404 | |
| `/about`, `/services`, `/contact`, `/fees`, `/faq`, `/blog`, `/locations`, `/insurance`, `/login`, anything made up | 404 | 404 | Nothing there |

Two things follow from the table.

1. Apart from `/`, the two hosts behave the same on every path tried. Sending a portal address to the same path on `clientsecure.me` gives the visitor exactly what they get now.
2. `clientsecure.me/` itself points back at `www.dremilywh.com/` for as long as the custom domain is switched on in SimplePractice. After the cut-over that chain ends at the new site (`clientsecure.me/` to `www.dremilywh.com/` to `www.dremilypsych.com/`). It does not loop.

The new site never links to `dremilywh.com`. Its portal buttons already go straight to `clientsecure.me` (`/request/service`, `/sign-in`, `/privacy`).

## 2. Proposed redirects

| Old address (either host, HTTP or HTTPS) | Goes to | Why |
|---|---|---|
| `/` | `https://www.dremilypsych.com/` | The home page is the whole old site. A link to one of its sections (`/#about`, `/#services`) keeps its `#…` part in the browser; Home on the new site has `#services`, and the others simply open Home at the top. |
| `/home`, `/home/` | `https://www.dremilypsych.com/` | Alias of the home page |
| Everything else, path and query kept | `https://emily-wojniak-heselton.clientsecure.me/<same path>` | Portal |

**The catch-all: I agree with the coordinator's lean, and the evidence supports it.** Unknown paths should go to `clientsecure.me` with the path kept, and only the home page to the new site. There are no other marketing pages to lose (everything else that is not the portal already answers 404), while links in SimplePractice's emails and text messages, saved bookmarks to `/sign-in`, and the booking widget must keep working. A path that exists nowhere ends on SimplePractice's 404 page, as it does today.

One optional addition: send `/client-portal-api/practice-website-uploads/454034` (the old footer's privacy PDF) to `https://www.dremilypsych.com/privacy-practices/`. Without it the catch-all keeps the PDF link working, so this is a nicety. I have not opened the PDF to confirm it is the same notice.

**Status codes.** 302 for the first days, as the coordinator suggests. After that:

- Home page rule: change to **301** once everything is confirmed. This is the one that matters for search engines.
- Catch-all rule: I recommend it **stays 302**. Portal addresses have no search value, and browsers remember a 301 for a long time, which would make it hard to hand the domain back to SimplePractice if that were ever wanted.

## 3. The Cloudflare changes, exactly

All on the `dremilywh.com` zone in the "Dr. Emily Psychology" account. Nothing here touches MX or TXT records.

### 3.1 DNS records

| Name | Type | Value | Now (Cloudflare's copy) | Change |
|---|---|---|---|---|
| `dremilywh.com` | A | `99.83.227.95` | DNS only | Set to **Proxied** (step 5) |
| `www` | CNAME | `website.simplepractice.com` | DNS only | Set to **Proxied** (step 5) |
| MX, SPF, DKIM, DMARC, site verification | | | | **No change, ever, in this plan** |

The values stay as they are. Once the two records are proxied and the rules below are on, every request is answered by Cloudflare and never reaches SimplePractice, so the values only matter as the way back: set both to DNS only and SimplePractice serves the old site again.

### 3.2 Redirect rules (Rules, Redirect Rules), in this order

**Rule 1, "Old home page to new site"**

- When: custom expression
  `(http.host in {"dremilywh.com" "www.dremilywh.com"} and http.request.uri.path in {"/" "/home" "/home/"})`
- Then: URL redirect, type Static, URL `https://www.dremilypsych.com/`, status 302, preserve query string on.

**Rule 2, "Everything else to the client portal"**

- When: custom expression
  `(http.host in {"dremilywh.com" "www.dremilywh.com"})`
- Then: URL redirect, type Dynamic, expression
  `concat("https://emily-wojniak-heselton.clientsecure.me", http.request.uri.path)`, status 302, preserve query string on.

Rule 1 must be above rule 2. A redirect ends rule processing, so the first match wins. Both rules match plain HTTP as well, so an `http://` request is sent straight to its destination in one hop.

The same thing for the API, as the body of
`PUT /client/v4/zones/<zone id>/rulesets/phases/http_request_dynamic_redirect/entrypoint`:

```json
{
  "rules": [
    {
      "description": "Old home page to new site",
      "expression": "(http.host in {\"dremilywh.com\" \"www.dremilywh.com\"} and http.request.uri.path in {\"/\" \"/home\" \"/home/\"})",
      "action": "redirect",
      "action_parameters": {
        "from_value": {
          "target_url": { "value": "https://www.dremilypsych.com/" },
          "status_code": 302,
          "preserve_query_string": true
        }
      }
    },
    {
      "description": "Everything else to the client portal",
      "expression": "(http.host in {\"dremilywh.com\" \"www.dremilywh.com\"})",
      "action": "redirect",
      "action_parameters": {
        "from_value": {
          "target_url": { "expression": "concat(\"https://emily-wojniak-heselton.clientsecure.me\", http.request.uri.path)" },
          "status_code": 302,
          "preserve_query_string": true
        }
      }
    }
  ]
}
```

This `PUT` replaces every redirect rule on the zone, so the zone's existing rules are read first (expected: none). The records are switched with `PATCH /client/v4/zones/<zone id>/dns_records/<record id>` and the body `{"proxied": true}`.

Why rules on the zone and not `public/_redirects`: that file belongs to the Pages project and only acts on requests to the new site's own addresses. Attaching `dremilywh.com` to the Pages project would also make every page of the new site answer on the old domain, which is not wanted.

### 3.3 Zone settings

- "Always Use HTTPS": on (harmless alongside the rules).
- Edge certificate (SSL/TLS, Edge Certificates): the Universal certificate must show **Active** and cover both `dremilywh.com` and `www.dremilywh.com` before the records are proxied.
- Rocket Loader, Email Obfuscation, Web Analytics, Zaraz: irrelevant here, since this zone serves no pages, but leave them off for tidiness.

### 3.4 Token permissions to do this by API

The current key covers Pages and D1 only and cannot see either zone. For this cut-over a token needs, limited to the zone `dremilywh.com` (and `dremilypsych.com` too if DNS and rules there should also be manageable from here):

| Permission (Zone level) | For |
|---|---|
| Zone: Read | Finding the zone, its status and its nameservers |
| DNS: Edit | Reading every record (the mail comparison) and switching the two records to Proxied |
| Single Redirect: Edit | The two redirect rules |
| SSL and Certificates: Read | Seeing that the edge certificate is Active |
| Zone Settings: Edit | "Always Use HTTPS" and the other settings |

Optional: Zone WAF: Edit, for the rate-limiting rule on `/api/m` recommended in `analytics.md` (that one is for `dremilypsych.com`).

The permission names are as I know them; the token screen is the authority, and the first read-only call after the token is entered will show at once if one is missing. Cloudflare allows one secret per host in an environment, so this either replaces the present deploy key with one token that has Pages, D1 and the zone permissions, or goes in the separate environment. That choice is Steve's.

Everything in this section can equally be done by hand in the dashboard. The only things that cannot be done by API from here at all are the Namecheap and SimplePractice steps.

## 4. Mail: the baseline, and what cannot be seen from outside

Dr. Emily's live email (Google Workspace) runs on this domain. These are the public answers on 14 December 2026, from Namecheap's nameservers by way of a public resolver. After every step the same lookups must give the same answers.

| Name | Type | Value | TTL |
|---|---|---|---|
| `dremilywh.com` | MX | `1 smtp.google.com.` | 30 min |
| `dremilywh.com` | TXT | `v=spf1 include:_spf.google.com include:spf.simplepractice.com ~all` | 30 min |
| `dremilywh.com` | TXT | `google-site-verification=aw7TnY28…` (one record) | 30 min |
| `_dmarc.dremilywh.com` | TXT | `v=DMARC1; p=none; rua=…` (reports go to a mailbox on this domain; the address is not copied here) | 30 min |
| `google._domainkey.dremilywh.com` | TXT | `v=DKIM1; k=rsa; p=MIGfMA0GCSqGSIb3DQEB…` (1024-bit key, one record) | 30 min |
| `dremilywh.com` | A | `99.83.227.95` | 30 min |
| `www.dremilywh.com` | CNAME | `website.simplepractice.com.` | 30 min |
| `dremilywh.com` | CAA | none | |
| `dremilywh.com` | AAAA | none | |
| `dremilywh.com` | NS | `dns1.registrar-servers.com.`, `dns2.registrar-servers.com.` | |
| `dremilywh.com` | DS | **present**: key tag 23492, algorithm 13, digest type 2 (DNSSEC is on) | |

The Google site verification record matters after launch as well: it is what proves ownership in Google Search Console, where the move to the new address can be announced.

**What cannot be confirmed from outside.** A public lookup only answers for names you already know to ask for. Before the nameservers move, someone must put Namecheap's Advanced DNS page next to Cloudflare's DNS page for this zone and compare them line by line. In particular:

1. **Other DKIM selectors.** The SPF record names SimplePractice as a sender. If SimplePractice was given its own DKIM records, they sit under names I cannot guess. Any record whose name contains `_domainkey` must exist on Cloudflare with the same value.
2. **Any other host record:** extra CNAMEs (Google's older verification or service addresses, for example), extra TXT records on sub-names, SRV records.
3. **Namecheap's "Mail Settings" choice** on that page (it should read Custom MX), and any URL-redirect or parking records, which are Namecheap features and do not exist on Cloudflare.
4. **Long TXT values in full.** The DKIM key must match to the last character. Compare the whole value, not the start of it.
5. **Proxy status on Cloudflare.** Every record apart from the two website records must be DNS only. MX and TXT cannot be proxied in any case, but a stray proxied CNAME for a mail-related name would break it.
6. **Whether Cloudflare's import missed or invented anything.** The hand-back says the mail records "came across intact"; this session has not seen the zone, because the present key cannot read it.

## 5. Order of steps, with a rollback for each

Who: **S** is Steve (or Dr. Emily where said), **O** is this session, once given the access in 3.4 or working through someone at the dashboard.

| # | Step | Who | How to tell it worked | Rollback |
|---|---|---|---|---|
| 0 | **Record the present state.** Save a full-page screenshot or export of Namecheap's Advanced DNS page for `dremilywh.com`, including the DNSSEC and Mail Settings parts. Do the line-by-line comparison from section 4 and fix Cloudflare's copy where it differs. | S, with O checking | The two lists match, and O's mail baseline matches both | Nothing to undo |
| 1 | **Launch build of the new site.** Build with `SITE_NOINDEX=false`, deploy to production, independent check. This needs Steve's explicit OK and depends on the content decisions still open with Dr. Emily. | O | No robots tag on the pages; `robots.txt` allows crawling and names the sitemap; `/stats/` still locked; the 404 page still `noindex` | Redeploy the present build (`42662f5`), which is `noindex` |
| 2 | **Switch DNSSEC off at Namecheap** (Domain List, Manage, Advanced DNS, DNSSEC toggle). Then **wait 24 hours** from the moment public resolvers show the DS record gone. | S | A public lookup for the DS record of `dremilywh.com` comes back empty on several resolvers, and has done for 24 hours | Switch the toggle back on. Mail and the site are unaffected either way while the nameservers are still Namecheap's. |
| 3 | **Change the nameservers at Namecheap** to the two Cloudflare gives for this zone (Domain List, Manage, Nameservers, Custom DNS). They are `piper.ns.cloudflare.com` and `yoxall.ns.cloudflare.com`, read from the zone. All records on Cloudflare are still DNS only at this point, so **nothing a visitor or a mail server sees changes**. | S | Cloudflare shows the zone as Active. Every lookup in section 4 gives the same answer as before, now from Cloudflare. The old site still loads, served by SimplePractice. A test email in each direction arrives. | Set Nameservers back to "Namecheap BasicDNS". Namecheap normally keeps its host records while Custom DNS is selected; the screenshot from step 0 is the safeguard if it does not. |
| 4 | **Wait for the edge certificate.** Cloudflare issues it after the zone becomes active, usually within minutes, sometimes hours. | O or S | SSL/TLS, Edge Certificates shows Active for both names | Nothing to undo |
| 5 | **Add the two redirect rules (3.2), then set the two website records to Proxied (3.1).** Rules first, so there is never a moment when Cloudflare tries to fetch the old site itself. This is the moment visitors see the change. | O | `/` on both hosts, HTTP and HTTPS, lands on the new home page. `/sign-in`, `/request`, `/request/service`, `/widget/service`, `/messaging`, `/privacy` land on the same path at `clientsecure.me` and load. A made-up path lands on SimplePractice's 404. A query string survives. Mail lookups unchanged. Independent check by a second agent. | Set both records back to DNS only. Within a few minutes SimplePractice serves the old site again, as long as step 6 has not been done. |
| 6 | **Turn off the custom domain in SimplePractice** (the hosting session reports the setting is under Marketing, Website and domain). Only after step 5 has been confirmed, and best after a few quiet days. Until then SimplePractice goes on working as it does now, and step 5 stays fully reversible. | S or Dr. Emily | `clientsecure.me/` no longer points at `www.dremilywh.com`. See decision 3 in section 6 for what it shows instead. | Switch the custom domain back on in SimplePractice, and set the two records back to DNS only so SimplePractice can verify the domain and issue its certificate. This is slower and less certain than the rollback for step 5. |
| 7 | **After some days of clean running:** change rule 1 to 301. Optionally switch DNSSEC back on, this time through Cloudflare (DNS, Settings, DNSSEC), entering the DS record it gives at Namecheap. | O, then S for the DS record | Lookups validate; mail unchanged | Rule 1 back to 302. For DNSSEC: remove the DS record at Namecheap first, wait, then disable in Cloudflare. |
| 8 | **After launch:** announce the move in Google Search Console (Change of Address), and update the website address on the Google Business Profile and Psychology Today. | S | | |

**Why the custom domain is turned off after the switch, not before.** If it were turned off first, `www.dremilywh.com` would still point at SimplePractice, which would no longer recognise the name, and the old site and every portal link on that domain would show an error until the rest was done. Done last, there is no gap.

**Why DNSSEC comes so early.** With DNSSEC on, the `.com` registry publishes a fingerprint of Namecheap's signing key. Cloudflare's nameservers would answer without that signature, and every validating resolver (Google's, Cloudflare's, most large providers') would refuse the answers. The website and incoming mail would fail for those users until it was fixed, and the registry's copy is cached for up to a day. Switching it off and waiting removes the risk completely. `dremilypsych.com` has no DS record, which is why its move today was uneventful.

Steps 0 and 2 can start today without affecting anything. Steps 3 and 4 change nothing visible. Only steps 1, 5 and 6 are visible to the public or to SimplePractice.

## 6. Decisions for Steve

1. **Launch timing.** The home page redirect (step 5) should not go live before the launch build (step 1), or the practice drops out of search. Is the site ready to be indexed, given the open content items? If not, steps 0, 2, 3 and 4 can still be done now and the rest held.
2. **Access.** A wider token (3.4) so this session can make the Cloudflare changes and read the zone for the mail comparison, or someone at the dashboard.
3. **What should `clientsecure.me/` show once the custom domain is off?** Probably SimplePractice's own copy of the old one-page site, at a new address, where search engines could find it as a duplicate. SimplePractice may have a setting to switch the practice website off while keeping the portal and the booking widget. This cannot be seen from outside; it needs a look inside SimplePractice.
4. **The catch-all stays 302** for good (section 2), unless there is a reason to make it permanent.
5. **The old footer's privacy PDF:** leave it to the catch-all, or point it at the new Notice of Privacy Practices page.
6. **DNSSEC afterwards:** switch it back on through Cloudflare (recommended, step 7) or leave it off.

## 7. What was not checked

- The Cloudflare copy of the `dremilywh.com` zone, and Namecheap's Advanced DNS page. Both need a sign-in this session does not have.
- Which addresses SimplePractice puts in its emails and text messages to clients (`www.dremilywh.com/…` or `clientsecure.me/…`). The catch-all covers both cases.
- Which old addresses search engines hold. With a one-page site there is little beyond `/` and possibly `/sign-in` (its canonical address is on the old domain).
- The signed-in parts of the portal. Only the public responses were looked at; no one signed in and nothing was submitted.
- Whether Namecheap keeps its host records while Custom DNS is selected. It normally does; step 0 is there in case it does not.
- Cloudflare's exact permission names and how long the certificate takes for this zone.
- Clients' saved passwords: a browser that saved the sign-in under `www.dremilywh.com` may not offer it at `clientsecure.me`. The password itself is unchanged.
