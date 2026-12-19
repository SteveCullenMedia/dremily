# Hosting log

Kept by the site operations session. Every change to Cloudflare, Namecheap or what is published for `dremilypsych.com` and `dremilywh.com` is recorded here: what, when (Eastern time), the old value and the new value. Newest entries are at the bottom. No passwords, tokens or email logins are ever written here.

The background is in `NOTES.md`, section 9. Content and design are not this session's business; it publishes what it is handed.

## Starting state (14 December 2026, 12:55 pm Eastern)

Taken from the hosting session's hand-back, as confirmed from outside by the coordinator.

| Item | State |
|---|---|
| Live address | `https://www.dremilypsych.com/` |
| Live build | Commit `42662f5`, deployed from `site/` with `functions/`. Commit `86ef1de` differs only in `wrangler.toml` and notes, so no redeploy is owed. |
| Cloudflare account | "Dr. Emily Psychology", id `addfd13650281d2f728d690ddf4f252e` |
| Pages project | `dremilypsych` (`dremilypsych.pages.dev`) |
| Custom domains | `www.dremilypsych.com` and `dremilypsych.com`, both proxied CNAMEs to `dremilypsych.pages.dev` |
| Redirect rule | `https://dremilypsych.com/*` to `https://www.dremilypsych.com/${1}`, 301, query kept |
| Nameservers, `dremilypsych.com` | `piper.ns.cloudflare.com`, `yoxall.ns.cloudflare.com` |
| Mail, `dremilypsych.com` | Namecheap email forwarding: MX `eforward1` to `eforward5.registrar-servers.com`, SPF `v=spf1 include:spf.efwd.registrar-servers.com ~all`. Untouched. |
| Zone settings | Rocket Loader off, Email Obfuscation off, Web Analytics not set up, Zaraz with no tools, Always Use HTTPS on |
| Statistics database | D1 `dremily-stats`, id `980b393a-085d-4bb0-a54c-2510acdb8843`, migration 0001 applied, bound as `DB`, empty |
| Stats password | `STATS_PASSWORD` set as a production secret. Steve holds it. |
| Search engines | Shut out: `noindex` on every page, `robots.txt` says `Disallow: /` |
| `dremilywh.com` | Added to the same Cloudflare account, but the nameservers are still Namecheap's (`dns1` and `dns2.registrar-servers.com`), so nothing on Cloudflare is in effect. The current site and Dr. Emily's email run from Namecheap's DNS. |
| `dremilywh.com` records copied to Cloudflare (not in effect) | `@` A `99.83.227.95` and `www` CNAME `website.simplepractice.com`, both DNS only; Google Workspace mail records (MX `smtp.google.com`, SPF, DKIM, DMARC) |
| API token | "Claude deploys: Dr. Emily site (Pages + D1)": Pages Edit and D1 Edit, that account only. Its value is held only by the earlier hosting session. |

Watch item: 3 of about 600 requests under `/img/w/` answered 500 once and 200 on every retry. If it happens again, look at the Pages logs.

## Mail records to protect

Read from public DNS on 14 December 2026. These are the values every later check compares against. They must not change unless Steve asks.

`dremilywh.com` (Dr. Emily's live email, Google Workspace):

| Record | Value |
|---|---|
| MX | `1 smtp.google.com.` |
| TXT (SPF) | `v=spf1 include:_spf.google.com include:spf.simplepractice.com ~all` |
| TXT | a `google-site-verification=…` record (present) |
| TXT `_dmarc` | `v=DMARC1; p=none; rua=…` (present; the report address is not copied here) |
| TXT `google._domainkey` | `v=DKIM1; k=rsa; p=MIGfMA0GCSqGSIb3DQEB…` (present) |

`dremilypsych.com` (Namecheap email forwarding):

| Record | Value |
|---|---|
| MX | `10 eforward1`, `10 eforward2`, `10 eforward3`, `15 eforward4`, `20 eforward5`, all `.registrar-servers.com.` |
| TXT (SPF) | `v=spf1 include:spf.efwd.registrar-servers.com ~all` |

## Log

### 14 December 2026, 1:04 pm: operations session started. Nothing changed.

Read-only check of the live site from outside:

- 200: `/`, `/services/`, `/fees/`, `/about/`, `/media/`, `/contact/`, `/privacy-practices/`, `/privacy/`, `/accessibility/`, `/robots.txt`, `/sitemap.xml`.
- 404 for a made-up address.
- 401 without a password: `/stats/`, `/api/stats`, `/stats/data`.
- `https://dremilypsych.com/fees/?a=1` answers 301 to `https://www.dremilypsych.com/fees/?a=1` (path and query kept). `http://www.dremilypsych.com/` answers 301 to HTTPS.
- Noindex as expected: `<meta name="robots" content="noindex">` on Home, `robots.txt` says `Disallow: /`.
- `Content-Security-Policy` and `Strict-Transport-Security` headers present.
- No Cloudflare-added script on Home (no Web Analytics beacon, Rocket Loader, `/cdn-cgi/` script, email obfuscation or Zaraz).
- "How Evaluations Work" is on the page.
- Public DNS matches the starting state for both domains, including every mail record above.

What this session can and cannot reach at the start:

- Can: the repository (branch `claude/site-operations`), the live site and public DNS from outside, building the site.
- Cannot yet: deploy, or read or change anything in the "Dr. Emily Psychology" Cloudflare account. The only Cloudflare credential in this session's environment belongs to a different account and is not used.
- Cannot yet: the Cloudflare or Namecheap dashboards. This session has no browser on Steve's Mac mini. The Mac mini is online, but none of the folders it shares is for this project.

### 14 December 2026, 1:13 pm: deploy key now reaches the right account. Nothing changed.

Steve entered the Dr. Emily deploy key in this session's environment (the "Default" one), where it replaced the other account's Cloudflare credential. The coordinator checked it first; this is this session's own read-only check, and it agrees.

- The token is active.
- Pages project `dremilypsych`: production branch `main`; domains `dremilypsych.pages.dev`, `dremilypsych.com`, `www.dremilypsych.com`; D1 binding `DB` to `980b393a-085d-4bb0-a54c-2510acdb8843`; a secret named `STATS_PASSWORD` is present (the value cannot be read, and was not asked for).
- Latest production deployment: `649a08ba`, 14 December 12:44 pm Eastern (17:44 UTC), success, commit `42662f5`. The one before it: `7656614f`, 11:31 am Eastern.
- D1: one database, `dremily-stats`, same id.
- The other account is no longer reachable from here.

Limits of this token: Pages and D1 only. The zone list comes back empty, so it cannot read or change DNS records, zone settings, redirect rules or rate-limiting rules for either domain, and it cannot list accounts. Those still need a wider token or the dashboard. Namecheap is not reachable from here at all.

So from now on this session can deploy and can read and write the statistics database, when handed a task. It has done neither.

### 14 December 2026, 1:35 pm: cut-over plan for `dremilywh.com` written. Nothing changed.

At the coordinator's request, prepared `notes/cutover-plan.md` from outside only: the old site's addresses, proposed redirects, the Cloudflare changes and token permissions they need, the mail baseline, and the order of steps with rollbacks. No step has been approved or taken.

New facts recorded there, read from public DNS and the old site today:

- `dremilywh.com` has DNSSEC on at Namecheap (DS record: key tag 23492, algorithm 13, digest type 2). `dremilypsych.com` has none.
- The old site is one marketing page (`/`); every other address on it is the SimplePractice portal and answers identically at `emily-wojniak-heselton.clientsecure.me`.
- `clientsecure.me/` answers 302 to `https://www.dremilywh.com/` while the custom domain is on.
- Only `dremilywh.com` and `www.dremilywh.com` resolve; no wildcard. TTLs are 30 minutes.

### 14 December 2026, 2:19 pm: waiting on two things. Nothing changed.

The coordinator reports that Dr. Emily has approved the live site, that Steve is having the Cloudflare key widened to cover both zones, and that he is being asked to switch DNSSEC off for `dremilywh.com` at Namecheap. This session now checks for both, read-only: first at about 5:20 pm today, then once a day.

State at 2:19 pm:

- The key still lists no zones (Pages and D1 only, as before).
- The DS record for `dremilywh.com` is still published (key tag 23492), seen through two public resolvers. DNSSEC is still on.

### 14 December 2026, 2:45 pm: key widened, DNSSEC off for `dremilywh.com`. This session changed nothing.

Both changes were made by the hosting session in Steve's Chrome, with his OK, and reported through the coordinator. This session then checked each one read-only.

| What | Old | New | When |
|---|---|---|---|
| Cloudflare key (same value) | Pages Edit and D1 Edit on the account | The same, plus, for `dremilypsych.com` and `dremilywh.com` only: Zone Read, DNS Edit, Zone Settings Edit, Single Redirect Edit, SSL and Certificates Read, Zone WAF Edit | 14 December, early afternoon |
| DNSSEC for `dremilywh.com` at Namecheap | On (DS record: key tag 23492, algorithm 13) | Off | About 2:30 pm Eastern (19:30 UTC) |

Checked from here at 2:40 pm:

- The key lists both zones. `dremilypsych.com`: active, id `526825c0859189d7c4b5c89a9e2350a4`. `dremilywh.com`: pending, id `15dae5569ae7503d2c816f7fb1fa586d`. Both on `piper.ns.cloudflare.com` and `yoxall.ns.cloudflare.com`, both on the free plan.
- Cloudflare's copy of `dremilywh.com` holds seven records, all DNS only: A `@`, CNAME `www`, MX `@`, TXT `@` (SPF), TXT `@` (site verification), TXT `_dmarc`, TXT `google._domainkey`. Each was compared with public DNS character for character, including the DKIM key (232 characters): **all seven match.** The hosting session's screenshot of Namecheap's Advanced DNS page, taken before any change, shows the same seven and no others.
- No redirect rules on the `dremilywh.com` zone. DNSSEC on the Cloudflare side: disabled.
- The DS record is gone on Google's and Cloudflare's public resolvers. First seen gone at 19:40 UTC by the coordinator, confirmed here minutes later.

**Earliest time for the nameserver change: 2:40 pm Eastern (19:40 UTC) on Tuesday 15 December**, 24 hours after the DS record was first seen gone. The registry's DS record lives 24 hours in caches, so that is the whole wait (reasoning in `cutover-plan.md`, "Where things stand"). The check scheduled for 5:20 pm today now only watches the DS record.

### 14 December 2026, 2:50 pm: coordinator hand-off; one more DNSSEC measurement. Nothing changed.

- The coordinator role moved to a new session, "Dr. Emily website coordinator" (`session_01QN8A2dfw96EijedEFCkMF2`). Reports from this session go there from now on. Its hand-off notes are `site/notes/coordinator-handoff.md` on `claude/compassionate-einstein-cmyg6i` (`06229ec`).
- Measured by the outgoing coordinator at about 19:50 UTC, not by this session: Namecheap's servers already answer for `dremilywh.com` without signatures (no DNSKEY, no RRSIG); the registry no longer publishes the DS record; some of Google's public resolver nodes still held the old DS record with under six hours left, while answering lookups normally.
- Agreed: the catch-all redirect to the client portal stays 302 for good.
- Open with Steve: whether to change the nameservers today or keep to 2:40 pm Eastern on 15 December. This session's position is unchanged: the later time is the one with no risk to mail. Resolvers that fetched the DS record shortly before it was removed may hold it until then, and once the nameservers move, those resolvers would reject every answer for the domain, mail lookups included, until their copy expires.

### 14 December 2026, 2:45 pm: Steve's decision: change the nameservers today. This session changed nothing.

Relayed by the outgoing coordinator in Steve's words, "Change nameservers today", after he was given both views on the DNSSEC timing. His browser session on the Mac mini makes the change at Namecheap: confirm DNSSEC is still off, then Custom DNS with `piper.ns.cloudflare.com` and `yoxall.ns.cloudflare.com`, nothing else. The rollback, if mail lookups fail, is setting Nameservers back to "Namecheap BasicDNS"; that is Steve's to do.

This session watches, read-only, every three minutes: the zone's status at Cloudflare, public NS and DS answers, every record in the zone against two public resolvers, and whether the old site still loads.

Baseline just before the change (19:44 UTC): zone pending; public NS still `dns1` and `dns2.registrar-servers.com`; DS gone on both resolvers; all seven records match; `https://www.dremilywh.com/` and `/sign-in` answer 200; no edge certificate issued yet.

### 14 December 2026, 2:45 pm: nameservers for `dremilywh.com` changed at Namecheap (by Steve's browser session)

| What | Old | New | When |
|---|---|---|---|
| Nameservers for `dremilywh.com` at Namecheap | Namecheap BasicDNS (`dns1` and `dns2.registrar-servers.com`) | Custom DNS: `piper.ns.cloudflare.com`, `yoxall.ns.cloudflare.com` | About 2:45 pm Eastern (19:45 UTC), as reported by Steve through the outgoing coordinator |

The outgoing coordinator's check at 19:46 UTC: public resolvers still answer with the two Namecheap servers (expected so soon), no DS record, zone still pending; MX, SPF, site verification, DMARC, DKIM, A and `www` CNAME unchanged on both resolvers; the old site's home page and `/sign-in` answer 200, and the bare domain still redirects to `www`. This session's watch continues.

### 14 December 2026, 2:50 pm: `dremilywh.com` is Active on Cloudflare. This session changed nothing.

- 19:47 UTC: Cloudflare's public resolver answers with `piper` and `yoxall`; Google's still with Namecheap's servers. One of eight samples of Google's resolver still held the old DS record, with about 4.5 hours left (until about 00:21 UTC, 7:21 pm Eastern). Mail lookups answered correctly on every sample.
- 19:50 UTC: the zone's status at Cloudflare changed from pending to **active**. Some of Google's resolver nodes now answer with the Cloudflare nameservers. MX lookups: 0 failures in 6 samples. All seven records match on both resolvers. The old site's home page and `/sign-in` answer 200, still served by SimplePractice (records are DNS only).
- A launch go-ahead ("Launch when ready") was relayed at 19:49 UTC by the outgoing coordinator session. The new coordinator is confirming it with Steve directly. Until it does, the launch build, the redirect rules and the proxying are held. The launch build has been made and checked locally only: it differs from the live build solely in the search switch.

### 14 December 2026, 2:55 pm: all three launch conditions hold; launch not yet started. Nothing changed.

- Steve's "Launch when ready" was confirmed to the new coordinator directly at about 19:50 UTC. Scope: the launch build with search on, the two redirect rules on `dremilywh.com`, the two website records proxied, an independent check. Not the rate-limit rule, SimplePractice, Namecheap or any mail record.
- 19:53 UTC: the Universal edge certificate for `dremilywh.com` and `*.dremilywh.com` is **active** (a backup certificate is also issued). Zone active. Mail lookups unchanged: MX correct on 6 of 6 samples, all seven records match on both resolvers, the old DS record no longer seen in 6 samples.
- The production deploy of the launch build was attempted and stopped by this session's permission system before anything was sent. It waits for Steve to allow it in the operations session. No rule and no record has been changed.

### 14 December 2026, 2:58 pm: launch deploy attempted and failed before upload. Live site unchanged.

Steve allowed the deploy command in this session. `wrangler pages deploy` (launch build of `06229ec`, project `dremilypsych`, branch `main`) stopped with "Authorization failed [code: 8000013]" at its first upload step (`/pages/assets/check-missing`). Nothing was uploaded and no deployment was created: the latest production deployment is still `649a08ba` (commit `42662f5`), and the live site is still `noindex` with `Disallow: /`.

Cause, as far as it can be read from the tool's log: uploading files to Pages happens in two stages. The tool first fetches a short-lived upload pass using the account key (that step worked), then must present that pass, not the key, on the upload requests. In this environment every request to `api.cloudflare.com` has its authorisation replaced with the stored key, so the upload pass never arrives and Cloudflare refuses. The key itself is fine: reading zones, DNS, Pages and D1 all work, and zone changes (rules, records) are single-stage and should work. Only Pages file uploads are affected, and they cannot be done from this environment as it is set up.

No redirect rule was added and no record was proxied: those wait for the launch build, so the old domain is never pointed at a site that search engines are told to ignore.

### 14 December 2026, 3:02 pm: the Cloudflare key in this environment stopped working. This session changed nothing.

Between 19:59 and 20:02 UTC the stored key began to be refused ("Invalid API Token"). The cause is not known from here; it is consistent with the token having been rolled, deleted or replaced somewhere else. Until a working key is entered, this session cannot read or change anything in the Cloudflare account. Checks from outside continue and are clean: mail lookups correct, records unchanged on two resolvers, the old site loading, the new site unchanged and still `noindex`.

### 14 December 2026, 3:04 pm: cause of the key failure: Steve rolled the token

Reported by the outgoing coordinator: Steve rolled the Cloudflare token (same name and permissions, new value), so the value stored in this environment is invalid until he saves the new one under Network secrets for `api.cloudflare.com`. API failures since 20:02 UTC are this, not a fault in the zone. No launch step starts until the key verifies again and the three conditions have been re-confirmed. Note: a new value stored the same way will not fix Pages file uploads from this environment (entry at 2:58 pm); it restores everything else.

### 14 December 2026, 3:16 pm: launch handed to a new operations session. This session stands down from changes.

Steve put the rolled Cloudflare key in the "dremily" cloud environment as an ordinary variable, and the coordinator started "Dr. Emily site operations (launch)" (`session_01QN8A2dKYJRikSwgDGGJv4e`) there to carry out the launch (step D of `cutover-plan.md`). That session logs its own changes.

State handed over, all from this log:

- This session changed nothing on Cloudflare, Namecheap or SimplePractice at any point. Its one deploy attempt failed before upload.
- `dremilywh.com`: nameservers changed at Namecheap at about 19:45 UTC; zone active 19:50 UTC; edge certificate active 19:53 UTC; seven records, all DNS only, matching public DNS when last read (19:53 UTC); no redirect rules; DNSSEC off.
- `dremilypsych.com`: live deployment `649a08ba` (commit `42662f5`), still `noindex`.
- Launch build: `npm run build:launch` on `06229ec`; it differs from the live build only in the search switch (nine pages lose the robots tag; `robots.txt` allows crawling and names the sitemap; the 404 page and `/stats/` keep `noindex`).
- This session's two scheduled check-ins were cancelled (their purpose, the DNSSEC wait, is over). Its outside watch on mail lookups and the old site runs until about 3:45 pm Eastern and is clean so far.

### 14 December 2026, 3:20 pm: operations session restarted in an environment with a plain token; step 0 checks clean. Nothing changed on Cloudflare.

- The Cloudflare key (now a plain environment variable here) verifies as active, checked without printing it.
- `dremilywh.com`: zone **active** on `piper` and `yoxall`; Universal edge certificate **active** for `dremilywh.com` and `*.dremilywh.com`. No redirect rules on the zone yet. The two website records (A `@`, CNAME `www`) are still DNS only.
- All seven records match Cloudflare's copy on both `dns.google` and `cloudflare-dns.com` (MX, SPF, site verification, DMARC, DKIM, A, CNAME); no DS record on either resolver.
- The old site's home page and `/sign-in` answer 200.
- Launch build of `06229ec` made locally (`npm ci`, `npm run build:launch`): `robots.txt` allows crawling and lists the sitemap, no robots tag on pages, `404.html` is `noindex`. The production deploy command was then refused by this session's permission check before anything was sent. No deployment was created; production is still `649a08ba` (`42662f5`), `noindex`. Redirect rules and proxying wait for the deploy.

### 14 December 2026, 3:20 to 3:25 pm: launch build deployed, redirect rules added, website records proxied

All by the operations session, with Steve's allowance for the deploy command. Times Eastern (UTC in brackets).

| # | What | Old | New | When |
|---|---|---|---|---|
| 1 | Pages production deployment, project `dremilypsych`, branch `main` | `649a08ba`, commit `42662f5`, `noindex` build | `09477c2a`, commit `06229ec`, launch build (search on) | about 3:17 pm (20:17 UTC) |
| 2 | Redirect rules on `dremilywh.com` (phase `http_request_dynamic_redirect`) | none | Rule 1: hosts `dremilywh.com` and `www.dremilywh.com`, paths `/`, `/home`, `/home/` to `https://www.dremilypsych.com/`, 302, query kept. Rule 2: same hosts, everything else to `https://emily-wojniak-heselton.clientsecure.me` plus the same path, 302, query kept. Exactly as in `cutover-plan.md` 3.2. | 3:18 pm (20:18 UTC) |
| 3 | A `dremilywh.com` (`99.83.227.95`) | DNS only | **Proxied** | 3:18 pm (20:18 UTC) |
| 3 | CNAME `www` (`website.simplepractice.com`) | DNS only | **Proxied** | 3:18 pm (20:18 UTC) |

No MX, SPF, DKIM, DMARC, site-verification or other TXT record was touched.

Checks after the deploy: home 200; `robots.txt` allows crawling and lists the sitemap; no robots meta on the eight indexable pages; 404 page still `noindex`; `/stats/` 401; `POST /api/m` 204 (one test post, which counts as one anonymous daily total); security headers present; `sitemap.xml` 200.

Checks after the rules and proxying: `/` and `/home` on both hosts, HTTP and HTTPS, go to the new home page. `/sign-in`, `/request/service`, `/widget/service`, `/messaging`, `/privacy` and a made-up path go to the same path on `clientsecure.me`, query kept; the made-up path ends on SimplePractice's 404. Public resolvers (Google, Cloudflare) answer for both website names with Cloudflare addresses only. MX and all TXT records unchanged on both resolvers; no DS record.

One thing seen: from this session's network, roughly 1 request in 10 to `https://www.dremilywh.com/` still reached the old origin and got 200 (the answer carries SimplePractice's two-year HSTS header). That is this environment's egress resolvers still holding the old DNS-only address (the records had a 30 minute lifetime), not the rules failing; Cloudflare's own resolvers show no old address. To re-check after about 3:50 pm (20:50 UTC).

Rollback if needed: set both records back to DNS only (rules can stay). Old build rollback: redeploy `649a08ba`.

### 14 December 2026, 3:35 pm: rate-limit rule added on `dremilypsych.com`; `/stats/` password checked (read-only)

Approved by Steve through the coordinator; `analytics.md` step 6.

| What | Old | New | When |
|---|---|---|---|
| Rate limiting rule, zone `dremilypsych.com`, phase `http_ratelimit` | none | "Rate limit /api/m (stats counter)": when the path equals `/api/m`, count per IP address (and Cloudflare data centre), more than 30 requests in 10 seconds, block that IP for 10 seconds (answers 429) | 3:34 pm (20:34 UTC) |

Verified: it took about 40 seconds to apply; then a burst of 100 posts returned 97 x 204 and 3 x 429, and a single post after the 10 second pause returned 204 again. `/stats/` still 401, home 200. The test used empty messages, which the counter drops without storing, so no numbers were added.

Statistics password, read-only: deployment `09477c2a` is production with `STATS_PASSWORD` present as an encrypted production secret (name only; value not read), the `DB` D1 binding present, and Functions in use (`uses_functions` true). So `wrangler.toml` and `functions/` were in the bundle. `/stats/`, `/api/stats` and `/stats/data` answer 401 with a Basic challenge without credentials and with a wrong one, as designed. The secret's value cannot be compared from here; if the right password is refused, the stored value differs from the one Steve holds and it should be set again with `wrangler pages secret put STATS_PASSWORD` (a new value, shared privately). A changed Pages secret takes effect on the next deployment, so one redeploy follows.

DNSSEC for `dremilywh.com`: not changed. Plan sent to the coordinator as text.

### 14 December 2026, 3:45 pm: launch build redeployed so the new statistics password takes effect

Steve set a new `STATS_PASSWORD` (Production) in the Pages dashboard; this session did not see or handle the value. Same build, no other change; Steve allowed the deploy command again.

| What | Old | New | When |
|---|---|---|---|
| Pages production deployment, project `dremilypsych`, branch `main` | `09477c2a` (commit `06229ec`) | `f9adbd27` (commit `06229ec`, the same launch build) | about 3:43 pm (20:43 UTC) |

Rollback: `09477c2a` (same build, previous secret value) or `649a08ba` (`42662f5`, `noindex`).

Verified: home 200; `robots.txt` allows crawling; no robots meta on Home; `/stats/` and `/api/stats` 401 without credentials, `/stats/` 401 with a wrong password; `POST /api/m` 204; missing page 404; `STATS_PASSWORD` present as a production secret (name only). A correct-password login was not tested from here, because this session does not hold the password; Steve should try it.

### 14 December 2026, 3:46 pm: this session's outside watch ended. Seen from outside only; nothing changed by this session.

- About 20:19 UTC: the launch session's changes became visible. The new site's home page has no robots tag and `robots.txt` allows crawling and names the sitemap. `www.dremilywh.com/` and `/home` answer 302 to `https://www.dremilypsych.com/`; `/sign-in`, `/request` (query kept) and a made-up path answer 302 to the same path on `emily-wojniak-heselton.clientsecure.me`; the portal's own home address ends at the new site in two hops, with no loop. The launch session's own log is the record of what it changed.
- Mail lookups were correct on every sample from the nameserver change to the end of the watch (six samples of Google's resolver every three to five minutes, plus Cloudflare's resolver): MX, SPF, site verification, DMARC and DKIM unchanged. No SERVFAIL was seen at any point. At 20:44 UTC one of six samples of Google's resolver still held the old DS record, while all six answered the MX lookup correctly; that cached copy expires by about 00:21 UTC (7:21 pm Eastern).
- The watch is not re-armed. The launch session and the coordinator have the site from here.

### 14 December 2026, 3:50 pm: today's test counts cleared from the statistics database

Approved by Steve (through the coordinator, then directly in this session).

| What | Old | New | When |
|---|---|---|---|
| Rows in `counts`, database `dremily-stats` (D1) | 45 rows for day `2026-12-14` (Eastern), counts adding up to 82 (pageview 43, visit 19, getstarted 8, email 3, consult 2, phone 1, outbound 1, estimator events 5); no rows for any other day | 0 rows | about 3:50 pm (20:50 UTC) |

Statement run once through the Cloudflare D1 interface: `DELETE FROM counts WHERE day = '2026-12-14'` (45 rows changed). No table dropped; schema, migrations table and other tables untouched. A backup of the 45 rows was saved first in this session's scratchpad (not in the repository, not committed). Real visitors counted since the launch (about 20:19 UTC) were included, as accepted.

Checked afterwards: `/stats/` 401 without credentials; an empty `POST /api/m` 204 (dropped, nothing stored); `counts` still 0 rows.

### 14 December 2026: pointer update deployed (small leaf sprig with a trail)

Approved by Steve (through the coordinator, then directly in the operations session).

| What | Old | New | When |
|---|---|---|---|
| Pages production deployment, project `dremilypsych`, branch `main` | `f9adbd27` (commit `06229ec`) | `a67c646c` (commit `451bff3`, launch build) | December 14, 2026 |

Only `site/src/scripts/fx.js` and `site/src/styles/fx.css` differ from the previous build.

Rollback: `f9adbd27` (commit `06229ec`); redeploy the build of that commit if needed.

Verified live: home 200; `robots.txt` "Allow: /" with the sitemap line; no robots meta on Home (the 404 page and the private `/stats/` page keep theirs, as designed); `/stats/` and `/api/stats` 401 without credentials; a made-up path 404 with noindex; empty `POST /api/m` 204; `www.dremilywh.com/` ends at `https://www.dremilypsych.com/` (200); the live `_astro/fx.CReiFMi0.css` is byte-identical to the build (24302 bytes) and contains `fx-breeze`. Cloudflare reports `a67c646c` as the current production deployment.

### 14 December 2026, 8:40 pm Eastern (15 December, 01:40 UTC): third redirect rule on `dremilywh.com`

Approved by Steve through the coordinator. The seven pages that exist on the new site were falling into the catch-all and landing on `clientsecure.me`, where they 404.

Redirect ruleset of the zone (phase `http_request_dynamic_redirect`), read in full before and after. The first and last rules are unchanged, character for character; DNS records, proxying and mail were not touched.

| # | Rule | Before | After |
|---|---|---|---|
| 1 | Old home page to new site | `/`, `/home`, `/home/` on both hosts to `https://www.dremilypsych.com/`, 302, query kept | unchanged |
| 2 | Seven new-site pages to new site | did not exist | **new.** Hosts `dremilywh.com` and `www.dremilywh.com`; paths `/about`, `/services`, `/fees`, `/contact`, `/media`, `/privacy-practices`, `/accessibility`, each with and without a trailing slash; to `https://www.dremilypsych.com` + the path + `/` (target `concat("https://www.dremilypsych.com", wildcard_replace(http.request.uri.path, "*/", "${1}"), "/")`, so exactly one trailing slash), 302, query kept |
| 3 | Everything else to the client portal | both hosts, any path, to `https://emily-wojniak-heselton.clientsecure.me` + path, 302, query kept (was rule 2) | unchanged, now third |

Saved at about 01:37 UTC; the rule took effect within seconds. The ruleset went from version 1 to version 2.

Verified with curl from this session: all 56 combinations (2 hosts x http and https x 7 paths x with and without trailing slash, with `?x=1`) answer 302 straight to `https://www.dremilypsych.com/<path>/?x=1` and end on 200 after one hop, no loop; the full set run twice, clean (one single request on the first pass reached the catch-all, repeated eight-for-eight clean immediately after, put down to a moment of propagation). Unchanged as before: `/` and `/home` to the new home page; `/sign-in`, `/request/service?x=1`, `/privacy`, a made-up path, `/about/team` and `/privacy-practices-x` to `clientsecure.me` with the same path. MX and all four TXT records unchanged on both public resolvers; A and CNAME still Proxied; no DS record.

Rollback: delete rule 2 (put the two-rule body of 14 December, 3:18 pm, back with `PUT`).

### 15 December 2026: seasonal header themes deployed

Approved by Steve ("Go ahead and publish it when you're ready to"). Built from commit `d10aabf` (the final themes build) with `SITE_NOINDEX=false`.

| What | Old | New | When |
|---|---|---|---|
| Pages production deployment, project `dremilypsych`, branch `main` | `a67c646c` (commit `451bff3`, launch build) | `7c88ba01-4011-416b-aba1-380e11eea6ce` (commit `d10aabf`) | December 15, 2026 |

The build adds a `/seasons/` folder: `season.7e1f0272.js` and eleven themes (a stylesheet and a script each). Nothing else on the site was changed on purpose.

Rollback: `a67c646c` (commit `451bff3`); redeploy the build of that commit if needed.

Verified live: home 200; `robots.txt` "Allow: /" with the sitemap line; no noindex on Home; `/stats/` 401; empty `POST /api/m` 204; a made-up path 404; `www.dremilywh.com/` ends at `https://www.dremilypsych.com/` (200, one hop); `/seasons/season.7e1f0272.js` 200 with a one-year immutable cache header, and the Home page head references it; `christmas.17a5a994.css` 200. In headless Chromium at 1440 and 390 wide the Christmas theme loaded (`data-season="christmas"`); with `?season=off` no theme loaded. The only console error on either page is Cloudflare's analytics beacon (`static.cloudflareinsights.com`) being blocked by the site's own content security policy; the beacon is not in the site's files, so Cloudflare adds it itself. Nothing from the themes errored.

### 15 December 2026: Cloudflare Web Analytics beacon turned off

Approved by Steve. The site's own security policy (script-src 'self') blocked Cloudflare's analytics beacon, `static.cloudflareinsights.com`, on every page, leaving one harmless error in the browser console. The beacon is not in the site's files; Cloudflare added it.

This session's token cannot reach Web Analytics (account and zone calls returned authentication errors), so Steve changed the setting in the dashboard: the `dremilypsych.com` zone, Speed, Real user monitoring, "Disable completely". The Pages project's own Web Analytics was already disabled, and the account's Web Analytics list was empty. Nothing else was touched. The site was not redeployed.

Verified: the beacon error was still present for a few minutes after the change, then stopped. Two checks in headless Chromium afterwards showed no console errors on the home page, and home returned 200.

Rollback: Speed, Real user monitoring, Enable Globally (not recommended; it brings the console error back).

### 15 December 2026: hero headline fix deployed

Approved by Steve (through the coordinator, then directly in the operations session). One-line CSS change in `site/src/styles/fx.css`: the hero headline's word mask is wider, so the italic "f" in "forward" is not clipped on iPad and Safari.

| What | Old | New | When |
|---|---|---|---|
| Pages production deployment, project `dremilypsych`, branch `main` | `7c88ba01` (commit `d10aabf`) | `06069bdf-a5f4-4fe2-967f-1b7e6bc43b82` (commit `fa37be0`) | December 15, 2026 |

Rollback: `7c88ba01` (commit `d10aabf`).

Verified live: home 200; `robots.txt` "Allow: /"; `/stats/` 401; empty `POST /api/m` 204; a made-up path 404; the live `fx.DUTbP2_1.css` contains `inset(-.4em -.3em -.3em -.3em)`; the Christmas theme shows (`data-season="christmas"`) with no console errors at 1440 and 1024 wide; the hero looks right at both widths. The fix itself was only checked in Chromium; it was reported on iPad and Safari, which this session cannot test, so Steve should look on the iPad.

Status of the Cloudflare Web Analytics beacon, for anyone who asks: it is off and finished. See the entry "Cloudflare Web Analytics beacon turned off" above. Nothing more is needed.

### 15 December 2026: hero headline letter padding deployed (second iPad fix)

Approved by Steve ("does not look fixed" on iPad; he asked for it to be fixed). One-rule CSS change in `site/src/styles/fx.css` (commit `4e46b60`, branch `claude/compassionate-einstein-cmyg6i`): each headline letter (`.fxc`) no longer keeps a permanent `will-change: transform` layer, and gains padding `.22em .14em .3em` with matching negative margins, so the italic "f" in "forward" has room and iPad Safari cannot trim it.

| What | Old | New | When |
|---|---|---|---|
| Pages production deployment, project `dremilypsych`, branch `main` | `06069bdf-a5f4-4fe2-967f-1b7e6bc43b82` (commit `fa37be0`) | `3867b1c4-b80c-422e-ace4-478aee3e90a6` (commit `4e46b60`) | December 15, 2026 |

Built with `npm ci` and `npm run build:launch` (`SITE_NOINDEX=false`); the built `fx.M1ANHBts.css` has the new `.fxc` rule with no `will-change`, and `dist/seasons/` was present.

Rollback: redeploy `06069bdf` (commit `fa37be0`).

Verified live: home 200; `robots.txt` "Allow: /"; `/stats/` 401; empty `POST /api/m` 204; a made-up path 404; the live `fx.M1ANHBts.css` has the new `.fxc` rule and no `will-change` on it; the Christmas theme shows (`data-season="christmas"`). In headless Chromium the second headline line (`.hero__l2`) measured the same before and after: 715 px wide at 1180, 878 at 1440, 613 at 1024. No console errors at any of the three widths. Screenshots at 1440 and 1024 show the italic "f" whole once the headline animation settles. As before, this was checked only in Chromium; Steve should look on the iPad.

### 15 December 2026: hero headline letter padding widened (third iPad fix)

Steve reported the italic "f" still showed a small clip on his iPad while the letters land. One-rule CSS change in `site/src/styles/fx.css` (commit `4b1ecd5`, branch `claude/compassionate-einstein-cmyg6i`): `.fxc` side padding widened from `.14em` to `.32em`, with matching negative margins, so the headline box does not move.

| What | Old | New | When |
|---|---|---|---|
| Pages production deployment, project `dremilypsych`, branch `main` | `3867b1c4-b80c-422e-ace4-478aee3e90a6` (commit `4e46b60`) | `393fbf61-8edc-479a-9fee-3a757815f953` (commit `4b1ecd5`) | December 15, 2026 |

Built with `npm ci` and `npm run build:launch` (`SITE_NOINDEX=false`); the built `fx.DKuIX2OE.css` has `padding: .22em .32em .3em`, and `dist/seasons/` was present.

Rollback: redeploy `3867b1c4` (commit `4e46b60`).

Verified live: home 200; `robots.txt` "Allow: /"; `/stats/` 401; empty `POST /api/m` 204; a made-up path 404; the live `fx.DKuIX2OE.css` has the new rule; the Christmas theme shows (`data-season="christmas"`). In headless Chromium `.hero__l2` measured 715 px wide at 1180, 878 at 1440, 613 at 1024 (unchanged). No console errors at any of the three widths. Checked only in Chromium; Steve should look on the iPad.

### 16 December 2026: redeploy so the changed `STATS_PASSWORD` takes effect

Steve changed the `STATS_PASSWORD` secret on the `dremilypsych` Pages project in the Cloudflare dashboard and approved a redeploy so it applies. No code change: the same commit as before (`4b1ecd5`, branch `claude/compassionate-einstein-cmyg6i`) was rebuilt and deployed.

| What | Old | New | When |
|---|---|---|---|
| Pages production deployment, project `dremilypsych`, branch `main` | `393fbf61-8edc-479a-9fee-3a757815f953` (commit `4b1ecd5`) | `08cdf028` (commit `4b1ecd5`; short id as printed by wrangler) | December 16, 2026 |

Built with `npm ci` and `npm run build:launch` (`SITE_NOINDEX=false`); `dist/seasons/` was present. The first deploy attempt was blocked by the session's permission check and ran only after Steve approved it.

Rollback: redeploy `393fbf61` (commit `4b1ecd5`).

Verified live: home 200; `robots.txt` "Allow: /"; `/stats/` 401 with a Basic `WWW-Authenticate` header (not 503, so the secret is present); `/api/stats` 401; a wrong password (`user:wrong`) refused with 401; empty `POST /api/m` 204; a made-up path 404; the Christmas theme shows (`data-season="christmas"`, set by script). The new password itself was not tested, because this session does not have it; Steve should log in to `/stats/` once to confirm.

### 16 December 2026: visitor counting script update

Deployed commit `a5e94d1` (branch `claude/compassionate-einstein-cmyg6i`): `site/src/scripts/measure.js` no longer counts pages loaded in the background, counts each load once, and has a per-device opt-out (`?nostats=1` to opt out, `?nostats=0` to opt back in). See `site/notes/analytics.md`.

| What | Old | New |
|---|---|---|
| Pages production deployment, project `dremilypsych`, branch `main` | `08cdf028` (commit `4b1ecd5`) | `0d07c9dd` (commit `a5e94d1`; short id as printed by wrangler) |

Built with `npm ci` and `npm run build:launch` (`SITE_NOINDEX=false`); `dist/seasons/` was present. Deployed with the standing permission in `.claude/settings.json`.

Rollback: redeploy `08cdf028` (commit `4b1ecd5`).

Verified live: home 200; `robots.txt` "Allow: /"; `/stats/` 401 with a Basic `WWW-Authenticate` header (not 503); `/api/stats` 401; a wrong password refused with 401; one empty `POST /api/m` 204 (the only POST sent); a made-up path 404; the live `measure.XwrjgQIo.js` contains `nostats` and `visibilityState`. No browser loaded the live site, so no counts were added.

### 17 December 2026: cleared 16 December test counts from the statistics database

Cleared at Steve's request ("Yes, clear today's test counts"), the same kind of clear as 14 December.

- Database: D1 `dremily-stats`, table `counts`. Statement: `DELETE FROM counts WHERE day = '2026-12-16'`. The `day` column is Eastern time (`easternDay()` in `site/functions/_lib/shared.js`).
- Removed: 20 rows, 41 counted events (24 page views, 15 visits, 1 email, 1 get started).
- Looked like test traffic: all US, mostly Ohio, plus data-centre cities (Council Bluffs, Ashburn, Boydton); one outside referrer (google.com).
- Not touched: 14 December (106 events, 24 rows) and 15 December (112 events, 39 rows) are unchanged; nothing was dated 17 December.
- A backup of the removed rows was kept in the operations session's scratchpad (not in the repository).

### 17 December 2026: cleared 14 and 15 December test counts from the statistics database

Cleared at Steve's request ("Yes, clear December 14 and 15 too"), the same kind of clear as 16 December.

- Database: D1 `dremily-stats`, table `counts`. Statement: `DELETE FROM counts WHERE day IN ('2026-12-14','2026-12-15')`.
- Removed: 63 rows, 218 counted events (14 December: 24 rows, 106 events; 15 December: 39 rows, 112 events).
- Not touched: 16 December still has 6 rows, 9 events; no other day in 13 to 17 December had rows.
- Backup of the removed rows: `site/notes/backups/counts_2026-12-14_15_backup.json` on `claude/site-operations`.

### 17 December 2026: deployed the scheduling-line hold (January 2027 until 31 December)

Published at Steve's request so "Now scheduling" shows January 2027 until the end of 31 December 2026, then February 2027 from 1 January.

- Source: branch `claude/compassionate-einstein-cmyg6i` at ec4eec1, built with `npm run build:launch` (SITE_NOINDEX=false).
- Deployed to Cloudflare Pages project `dremilypsych`, branch `main`. Deployment id: 5b2232ea (previous production deployment: 0d07c9dd, kept as the rollback target).
- Checks on https://www.dremilypsych.com/ after deploy: home 200 and says "Now scheduling" January 2027; /fees/ 200 and contact bar says January 2027; robots.txt has `Allow: /`; /stats/ 401; /api/stats 401; one empty POST to /api/m 204; made-up path 404. All passed, no rollback needed.

### 18 December 2026: deployed the Home "Get started" wording change

Published at Steve's request so the Get started section on Home reads "Getting started with an evaluation or therapy is simple." with no second sentence.

- Source: branch `claude/compassionate-einstein-cmyg6i` at bf5c4ca (a first build at 34ce9a4 had the older two-sentence wording and was never deployed), built with `npm run build:launch` (SITE_NOINDEX=false).
- Deployed to Cloudflare Pages project `dremilypsych`, branch `main`. Deployment id: 5e3edaf5 (previous production deployment: 5b2232ea, kept as the rollback target).
- Checks on https://www.dremilypsych.com/ after deploy: home 200 and contains the new sentence, and no longer contains "Choose whichever fits where you are today"; /fees/ 200; robots.txt has `Allow: /`; /stats/ 401; /api/stats 401; one empty POST to /api/m 204; made-up path 404. All passed, no rollback needed.
- The first deploy attempt was held back by the automatic permission check; it was run after Steve approved it.

### 18 December 2026: put back the second sentence in the Home "Get started" line

Published at Steve's request so the Get started section on Home reads "Getting started with an evaluation or therapy is simple. Choose whichever fits where you are today." (both sentences). This supersedes the one-sentence version deployed a few minutes earlier.

- Source: branch `claude/compassionate-einstein-cmyg6i` at b83e78e, built with `npm run build:launch` (SITE_NOINDEX=false). `dist/index.html` contained both sentences and `dist/seasons/` existed.
- Deployed to Cloudflare Pages project `dremilypsych`, branch `main`. Deployment id: 3226685a (shown in the deploy output as 3226685a.dremilypsych.pages.dev). Previous production deployment: 5e3edaf5 (the one-sentence version); the earlier known-good rollback target remains 5b2232ea.
- Checks on https://www.dremilypsych.com/ after deploy: home 200 and contains both sentences; /fees/ 200; robots.txt has `Allow: /`; /stats/ 401; /api/stats 401; one empty POST to /api/m 204; made-up path 404. All passed, no rollback needed.
- The first deploy attempt was blocked by the automatic permission check; it was run after Steve approved that exact command.

### 19 December 2026: add a "Today" period to the private statistics page

Published at Steve's request. The statistics page now has a "Today" option (today so far, compared with yesterday).

- Source: branch `claude/compassionate-einstein-cmyg6i` at cd8859e, built with `npm run build:launch` (SITE_NOINDEX=false). `dist/stats/index.html` contained `value="1"` with the label Today, and `dist/seasons/` existed.
- Changed files: `site/functions/api/stats.js` (range 1 allowed), `site/src/pages/stats.astro`, `site/src/scripts/stats.js`, `site/tools/stats-e2e.mjs`.
- Deployed to Cloudflare Pages project `dremilypsych`, branch `main`. Deployment id: 6619377d. Rollback target: 3226685a.
- Checks on https://www.dremilypsych.com/ after deploy: home 200; /fees/ 200; robots.txt has `Allow: /`; /stats/ 401 without a password; /api/stats 401 and /api/stats?range=1 401 without a password; a wrong password was refused with 401; one empty POST to /api/m 204; made-up path 404. All passed, no rollback needed.
- Not tested: the real password, so the Today view itself was not seen working while signed in.

### 19 December 2026: add "All time" and a custom date range to the private statistics page

Published at Steve's request. The statistics page now has an "All time" period and a "Custom range" form (From / To boxes on their own row underneath the period buttons).

- Source: branch `claude/compassionate-einstein-cmyg6i` at eed3a4e, built with `npm run build:launch` (SITE_NOINDEX=false). `dist/stats/index.html` contained "All time" and "Custom range", and `dist/seasons/` existed.
- Changed files: `site/functions/api/stats.js`, `site/src/pages/stats.astro`, `site/src/scripts/stats.js`, `site/src/styles/stats.css`, `site/tools/stats-e2e.mjs`.
- Deployed to Cloudflare Pages project `dremilypsych`, branch `main`. Deployment id: 373e6966 (shown in the deploy output as 373e6966.dremilypsych.pages.dev). Rollback target: 6619377d.
- Checks on https://www.dremilypsych.com/ after deploy: home 200; /fees/ 200; robots.txt has `Allow: /`; /stats/ 401 without a password (not 503); /api/stats 401, /api/stats?range=all 401 and /api/stats?from=2026-12-01&to=2026-12-02 401 without a password; a wrong password refused with 401; one empty POST to /api/m 204; made-up path 404. All passed, no rollback needed.
- Not tested: the real password, so the new views were not seen working while signed in.
- The first deploy attempt was blocked by the automatic permission check; it was run after Steve approved that exact command.
