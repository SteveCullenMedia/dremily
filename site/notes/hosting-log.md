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
