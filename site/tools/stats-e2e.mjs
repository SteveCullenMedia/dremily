// End-to-end check of the anonymous counting and the statistics page, entirely on this machine.
//
//   npm run build && npm run stats:test
//
// Runs the built site in the local Cloudflare Pages emulation with a fresh local D1 database, drives
// the real pages in Chromium (desktop and phone sizes), and after every step compares the database
// with exactly what should have changed. Nothing is deployed and no Cloudflare account is used.
// External links are never followed: the test cancels the navigation after the press is counted.
import http from 'node:http';
import { createRequire } from 'node:module';
import { tempDir, migrate, sql, startPages, SITE } from './stats-lib.mjs';
import { serve } from './serve.mjs';
import { onRequestPost } from '../functions/api/m.js';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const PORT = 8795, PASSWORD = 'e2e-' + Math.random().toString(36).slice(2);
const DESKTOP_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const PHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const TABLET_UA = 'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

let passed = 0; const failures = [];
function ok(cond, name, detail) { if (cond) { passed++; console.log('  ok    ' + name); } else { failures.push(name); console.log('  FAIL  ' + name + (detail ? '\n        ' + detail : '')); } }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const dir = tempDir('dremily-stats-e2e');
migrate(dir);
let server = await startPages({ dir, port: PORT, password: PASSWORD });
const BASE = server.url;

/* ---- the database as a map "event page placement target ref device" -> n (place is checked separately) ---- */
function snapshot() {
  const map = new Map();
  for (const r of sql(dir, 'SELECT * FROM counts')) {
    const key = [r.event, r.page, r.placement || '-', r.target || '-', r.ref || '-', r.device].join(' ');
    map.set(key, (map.get(key) || 0) + r.n);
  }
  return map;
}
let last = snapshot();
/** Wait for the counts to settle, then require that exactly `expected` changed since the last check. */
async function expectChange(name, expected) {
  let now, diff;
  for (let i = 0; i < 12; i++) {
    await sleep(250);
    now = snapshot(); diff = {};
    for (const [k, n] of now) { const d = n - (last.get(k) || 0); if (d) diff[k] = d; }
    if (JSON.stringify(Object.entries(diff).sort()) === JSON.stringify(Object.entries(expected).sort())) break;
  }
  last = now;
  ok(JSON.stringify(Object.entries(diff).sort()) === JSON.stringify(Object.entries(expected).sort()), name, 'expected ' + JSON.stringify(expected) + '\n        got      ' + JSON.stringify(diff));
}

const browser = await chromium.launch({ args: ['--disable-blink-features=AutomationControlled'] });   // so navigator.webdriver is false, as in a real browser
async function context({ w = 1440, h = 900, ua = DESKTOP_UA, init = null, headers = null } = {}) {
  const phone = w < 600;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, userAgent: ua, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce', extraHTTPHeaders: headers || undefined });
  // never leave the local site: outside pages are not loaded, and email / phone links are not opened
  await ctx.route((url) => !/^http:\/\/127\.0\.0\.1:/.test(String(url)), (route) => route.abort());
  await ctx.addInitScript(() => {
    window.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href]'); if (a && (/^(mailto|tel):/i.test(a.getAttribute('href')) || a.host !== location.host)) e.preventDefault(); });
  });
  if (init) await ctx.addInitScript(init);
  const page = await ctx.newPage();
  const errors = [], beacons = [];
  page.on('console', (m) => { if (m.type() === 'error' && !/no-such-page/.test(m.location().url)) errors.push(m.text() + ' ' + m.location().url); });   // the deliberate 404 below is not an error
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('request', (r) => { if (r.url().includes('/api/m')) beacons.push(r.postData()); });
  return { ctx, page, errors, beacons };
}
const press = (page, selector) => page.locator(selector).first().evaluate((el) => el.click());
async function go(page, path, opts) { await page.goto(BASE + path, Object.assign({ waitUntil: 'load' }, opts)); await page.waitForTimeout(400); }

try {
  /* ================= 1. desktop: views, visits, buttons in every placement ================= */
  console.log('\n1. Desktop, 1440 x 900, arriving from a Google search');
  const d = await context();
  await go(d.page, '/', { referer: 'https://www.google.com/search?q=private+words+someone+searched&client=x' });
  await expectChange('first page: one page view and one visit, source google.com', { 'pageview / - - - computer': 1, 'visit / - - google.com computer': 1 });
  ok((await d.page.evaluate(() => Object.keys(sessionStorage).join(','))).split(',').includes('visit') && await d.page.evaluate(() => document.cookie === '' && localStorage.length === 0),
    'browser keeps only the sessionStorage marker: no cookie, nothing in localStorage');
  ok(d.beacons.length === 1 && !/search|private|\?|q=/.test(d.beacons[0]), 'the post carries the referring domain only: ' + d.beacons[0]);

  await press(d.page, '.header__cta');
  await expectChange('header "Get started"', { 'getstarted / header - - computer': 1 });
  await press(d.page, '.nav__portal');
  await expectChange('header "Client Portal"', { 'portal / header - - computer': 1 });
  await press(d.page, '.nav__extras a[href^="mailto:"]');
  await press(d.page, '.nav__extras a[href^="tel:"]');
  await expectChange('header "Email me" and phone number', { 'email / header - - computer': 1, 'phone / header - - computer': 1 });
  await press(d.page, '.hero a[href*="clientsecure.me/request"]');
  await press(d.page, '.hero a[href^="mailto:"]');
  await press(d.page, '.hero a[href*="cms.gov"]');
  await expectChange('hero: consultation, email, and an outside link (domain only)', { 'consult / hero - - computer': 1, 'email / hero - - computer': 1, 'outbound / hero cms.gov - computer': 1 });
  await press(d.page, '.cbar a[href*="clientsecure.me/request"]');
  await press(d.page, '.cbar a[href^="mailto:"]');
  await expectChange('contact bar: consultation and email', { 'consult / contact-bar - - computer': 1, 'email / contact-bar - - computer': 1 });
  await press(d.page, '#get-started a[href^="mailto:"]');
  await press(d.page, '#get-started a[href^="tel:"]');
  await press(d.page, '#get-started a[href*="clientsecure.me/request"]');
  await expectChange('"Get started" cards: email, call, consultation', { 'email / get-started - - computer': 1, 'phone / get-started - - computer': 1, 'consult / get-started - - computer': 1 });
  await press(d.page, '#tour a[href*="clientsecure.me/request"]');
  await press(d.page, '#process a[href^="mailto:"]');
  await expectChange('buttons in the middle of the page', { 'consult / body - - computer': 1, 'email / body - - computer': 1 });
  await press(d.page, '#contact a[href*="clientsecure.me/request"]');
  await press(d.page, '#contact a[href^="mailto:"]');
  await press(d.page, '#contact a[href^="tel:"]');
  await expectChange('closing band: consultation, email, phone', { 'consult / closing - - computer': 1, 'email / closing - - computer': 1, 'phone / closing - - computer': 1 });
  await press(d.page, '.footer__actions a[href*="clientsecure.me/request"]');
  await press(d.page, '.footer__actions a[href^="mailto:"]');
  await press(d.page, '.footer__addr a[href^="mailto:"]');
  await press(d.page, '.footer__addr a[href^="tel:"]');
  await press(d.page, '.footer__actions a[href*="sign-in"]');
  await press(d.page, '.footer__actions a[href*="linkedin"]');
  await press(d.page, '.footer__legal a[href*="cms.gov"]');
  await expectChange('footer: consultation, two emails, phone, portal, LinkedIn, outside link',
    { 'consult / footer - - computer': 1, 'email / footer - - computer': 2, 'phone / footer - - computer': 1, 'portal / footer - - computer': 1, 'linkedin / footer - - computer': 1, 'outbound / footer cms.gov - computer': 1 });
  await d.page.locator('.cbar a[href*="clientsecure.me/request"]').first().dispatchEvent('auxclick', { button: 1, bubbles: true });
  await expectChange('a middle-click (open in new tab) counts too', { 'consult / contact-bar - - computer': 1 });
  await press(d.page, '.footer__menu a[href="/about/"]');
  await d.page.waitForURL('**/about/'); await d.page.waitForTimeout(400);
  await expectChange('an ordinary link to another page: a page view there, no new visit, no button', { 'pageview /about/ - - - computer': 1 });
  await press(d.page, '#about-get-started a[href*="clientsecure.me/request"]');
  await press(d.page, '.header__cta');
  await expectChange('About: "Get started" cards and header button', { 'consult /about/ get-started - - computer': 1, 'getstarted /about/ header - - computer': 1 });
  await go(d.page, '/media/');
  await press(d.page, '#md-media a[href*="voyageohio.com"]');
  await press(d.page, '#md-speaking a[href*="linkedin.com"]');
  await press(d.page, '#md-contact a[href^="mailto:"]');
  await expectChange('Media: page view, outside link by domain, LinkedIn, closing email',
    { 'pageview /media/ - - - computer': 1, 'outbound /media/ body voyageohio.com - computer': 1, 'linkedin /media/ body - - computer': 1, 'email /media/ closing - - computer': 1 });
  await go(d.page, '/no-such-page/?utm_source=x&email=someone@example.com');
  await expectChange('an address that is not a page is counted as "/404" (its address and query string are not kept)', { 'pageview /404 - - - computer': 1 });
  await d.page.reload({ waitUntil: 'load' });
  await expectChange('reload: a page view, not a visit', { 'pageview /404 - - - computer': 1 });

  /* ================= 2. the fee estimator ================= */
  console.log('\n2. The fee estimator');
  await go(d.page, '/');
  await expectChange('back to Home', { 'pageview / - - - computer': 1 });
  await press(d.page, '#who a.route[data-who="teen"]');
  await d.page.waitForURL('**/fees/**'); await d.page.waitForTimeout(900);
  await expectChange('a "Who is the evaluation for?" card: counted as opened (not which card), then Fees is viewed', { 'est_open / body - - computer': 1, 'pageview /fees/ - - - computer': 1 });
  ok(d.beacons.every((b) => !/teen|child|self|who/.test(b || '')), 'no post mentions which card was pressed');
  await d.page.locator('#est-form input[name="concern"][value="attention"]').check({ force: true });
  await expectChange('first answer: "started" and, with the pre-chosen card, "reached a result"', { 'est_start /fees/ estimator - - computer': 1, 'est_result /fees/ estimator - - computer': 1 });
  await d.page.locator('#est-form input[name="concern"][value="autism"]').check({ force: true });
  await d.page.locator('#est-form input[name="who"][value="self"]').check({ force: true });
  await d.page.locator('#est-reset').evaluate((el) => el.click());
  await d.page.locator('#est-form input[name="concern"][value="mood"]').check({ force: true });
  await d.page.locator('#est-form input[name="who"][value="child"]').check({ force: true });
  await expectChange('more answers, "Start over" and a second result: nothing further is counted on this page view', {});
  await press(d.page, '#estimator a[href*="clientsecure.me/request"]');
  await press(d.page, '#estimator a[href^="mailto:"]');
  await expectChange('the estimator\'s own "Meet with Dr. Emily" and "Email me"', { 'consult /fees/ estimator - - computer': 1, 'email /fees/ estimator - - computer': 1 });
  await go(d.page, '/fees/');
  await d.page.locator('#est-form input[name="concern"][value="learning"]').check({ force: true });
  await expectChange('a fresh page view: a concern with no "who" yet is a start without a result', { 'pageview /fees/ - - - computer': 1, 'est_start /fees/ estimator - - computer': 1 });
  await d.page.locator('#est-form input[name="who"][value="child"]').check({ force: true });
  await expectChange('then "who": the result', { 'est_result /fees/ estimator - - computer': 1 });
  await press(d.page, '.fhero a[href*="clientsecure.me/request"]');
  await press(d.page, '#gfe a[href*="cms.gov"]');
  await press(d.page, '#fees-contact a[href^="tel:"]');
  await expectChange('Fees: hero, body and closing placements', { 'consult /fees/ hero - - computer': 1, 'outbound /fees/ body cms.gov - computer': 1, 'phone /fees/ closing - - computer': 1 });
  const answers = /child|teen|self|attention|autism|learning|mood|school|unsure/;
  ok(d.beacons.every((b) => !answers.test(b || '')), 'none of the ' + d.beacons.length + ' posts from this visit contains an estimator answer');
  ok(d.beacons.every((b) => (b || '').length <= 80), 'every post is tiny (longest: ' + Math.max(...d.beacons.map((b) => (b || '').length)) + ' bytes)');
  ok(d.errors.length === 0, 'no console errors on any page (Content Security Policy applied)', d.errors.join(' | '));
  await d.ctx.close();

  /* ================= 3. phone ================= */
  console.log('\n3. Phone, 390 x 800, no referring site');
  const p = await context({ w: 390, h: 800, ua: PHONE_UA });
  await go(p.page, '/');
  await expectChange('first page: page view and a "direct" visit on a phone', { 'pageview / - - - phone': 1, 'visit / - - direct phone': 1 });
  await p.page.locator('#menu-btn').click(); await p.page.waitForTimeout(500);
  await press(p.page, '.nav__portal');
  await press(p.page, '.nav__extras a[href^="mailto:"]');
  await press(p.page, '.nav__extras a[href^="tel:"]');
  await expectChange('inside the menu: portal, email, phone', { 'portal / menu - - phone': 1, 'email / menu - - phone': 1, 'phone / menu - - phone': 1 });
  await press(p.page, '.nav__cta');
  await expectChange('menu "Get started"', { 'getstarted / menu - - phone': 1 });
  await press(p.page, '.header__cta');
  await press(p.page, '.cbar a[href*="clientsecure.me/request"]');
  await press(p.page, '#get-started a[href^="tel:"]');
  await press(p.page, '.footer__actions a[href^="mailto:"]');
  await expectChange('header button, contact bar, "Get started" card, footer', { 'getstarted / header - - phone': 1, 'consult / contact-bar - - phone': 1, 'phone / get-started - - phone': 1, 'email / footer - - phone': 1 });
  await p.page.evaluate(() => scrollTo(0, 2400)); await p.page.waitForTimeout(700);
  await p.page.locator('.cbar a[href*="clientsecure.me/request"]').first().tap({ timeout: 5000 });
  await expectChange('a real tap on the contact bar', { 'consult / contact-bar - - phone': 1 });
  await go(p.page, '/fees/');
  await p.page.locator('#est-form input[name="concern"][value="unsure"]').check({ force: true });
  await expectChange('estimator on a phone: "I\'m not sure yet" gives a range straight away', { 'pageview /fees/ - - - phone': 1, 'est_start /fees/ estimator - - phone': 1, 'est_result /fees/ estimator - - phone': 1 });
  ok(p.errors.length === 0, 'no console errors on the phone', p.errors.join(' | '));
  await p.ctx.close();

  const t = await context({ w: 820, h: 1180, ua: TABLET_UA });
  await go(t.page, '/about/', { referer: 'https://www.psychologytoday.com/us/therapists/some-profile-123' });
  await expectChange('a tablet arriving from Psychology Today', { 'pageview /about/ - - - tablet': 1, 'visit /about/ - - psychologytoday.com tablet': 1 });
  await t.ctx.close();

  /* ================= 4. browsers that ask not to be tracked ================= */
  console.log('\n4. Global Privacy Control and Do Not Track');
  const g = await context({ init: () => Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', { get: () => true }), headers: { 'Sec-GPC': '1' } });
  await go(g.page, '/'); await press(g.page, '.cbar a[href*="clientsecure.me/request"]'); await go(g.page, '/fees/');
  await g.page.locator('#est-form input[name="concern"][value="unsure"]').check({ force: true });
  await g.page.waitForTimeout(600);
  ok(g.beacons.length === 0, 'Global Privacy Control: the script sends nothing at all');
  ok(await g.page.evaluate(() => sessionStorage.getItem('visit') === null), 'Global Privacy Control: not even the sessionStorage marker is set');
  await g.ctx.close();
  const n = await context({ init: () => Object.defineProperty(Navigator.prototype, 'doNotTrack', { get: () => '1' }), headers: { DNT: '1' } });
  await go(n.page, '/'); await press(n.page, '.cbar a[href^="mailto:"]'); await n.page.waitForTimeout(600);
  ok(n.beacons.length === 0, 'Do Not Track: the script sends nothing at all');
  await n.ctx.close();
  await expectChange('nothing was counted for either browser', {});

  /* ================= 5. the endpoint, attacked directly ================= */
  console.log('\n5. Posts sent straight to /api/m');
  const post = (body, headers = {}, method = 'POST') => fetch(BASE + '/api/m', { method, body: method === 'POST' ? body : undefined, headers: Object.assign({ Origin: BASE, 'User-Agent': DESKTOP_UA, 'Content-Type': 'text/plain' }, headers) });
  const good = JSON.stringify({ e: 'email', p: '/', w: 'footer' });
  let r = await post(good);
  ok(r.status === 204 && (await r.text()) === '', 'a well-formed post is answered 204 with no body');
  await expectChange('...and counted (so the checks below are real)', { 'email / footer - - computer': 1 });
  const junk = [
    ['an unknown event', JSON.stringify({ e: 'purchase', p: '/', w: 'footer' })],
    ['an unknown page', JSON.stringify({ e: 'email', p: '/admin/', w: 'footer' })],
    ['a page with a query string', JSON.stringify({ e: 'view', p: '/fees/?who=child' })],
    ['an unknown placement', JSON.stringify({ e: 'email', p: '/', w: 'sidebar' })],
    ['a placement that is not text', JSON.stringify({ e: 'email', p: '/', w: { $ne: 1 } })],
    ['an outside link whose "domain" is not a domain', JSON.stringify({ e: 'outbound', p: '/', w: 'footer', t: '<script>alert(1)</script>' })],
    ['an outside link with a full address', JSON.stringify({ e: 'outbound', p: '/', w: 'footer', t: 'example.com/path?x=1' })],
    ['not JSON', 'e=email&p=/'],
    ['a JSON array', '[1,2,3]'],
    ['an empty body', ''],
    ['an oversized post (10,000 bytes)', JSON.stringify({ e: 'email', p: '/', w: 'footer', x: 'A'.repeat(10000) })],
    ['a post from another site', good, { Origin: 'https://evil.example' }],
    ['a post with no Origin', good, { Origin: '' }],
    ['a cross-site fetch', good, { 'Sec-Fetch-Site': 'cross-site' }],
    ['Global Privacy Control header', good, { 'Sec-GPC': '1' }],
    ['Do Not Track header', good, { DNT: '1' }],
    ['Googlebot', good, { 'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' }],
    ['a headless browser', good, { 'User-Agent': DESKTOP_UA.replace('Chrome/', 'HeadlessChrome/') }],
    ['curl', good, { 'User-Agent': 'curl/8.5.0' }],
    ['no user-agent', good, { 'User-Agent': '' }],
  ];
  const statuses = [];
  for (const [, body, headers] of junk) { r = await post(body, headers); statuses.push(r.status + ':' + (await r.text()).length); }
  ok(statuses.every((s) => s === '204:0'), 'all ' + junk.length + ' bad posts get the same silent 204: ' + junk.map((j) => j[0]).join('; '), statuses.join(' '));
  await expectChange('...and none of them changed the database', {});
  r = await post(JSON.stringify({ e: 'view', p: '/', v: 1, r: 'https://x.example/secret?token=abc def' }));
  await expectChange('a visit whose "referring site" is not a bare domain is kept as "direct"', { 'pageview / - - - computer': 1, 'visit / - - direct computer': 1 });
  r = await post(JSON.stringify({ e: 'view', p: '/', v: 1, r: 'WWW.Bing.com' }));
  await expectChange('a referring domain is lower-cased and loses "www."', { 'pageview / - - - computer': 1, 'visit / - - bing.com computer': 1 });
  r = await post(JSON.stringify({ e: 'view', p: '/', v: 1, r: '127.0.0.1' }));
  await expectChange('the site itself (or an IP address) is never a source', { 'pageview / - - - computer': 1, 'visit / - - direct computer': 1 });
  r = await post(JSON.stringify({ e: 'email', p: '/', w: 'footer', r: 'google.com', t: 'example.com', id: 'abc123', ua: 'x' }));
  await expectChange('extra fields in a post are ignored (a button press keeps no source and no target)', { 'email / footer - - computer': 1 });
  r = await post(null, {}, 'GET');
  ok(r.status === 405, 'GET /api/m is refused (405)');

  // place and device are worked out on the server: call the function itself with Cloudflare's "cf" object
  const bound = [];
  const fakeDB = { prepare: (q) => ({ bind: (...a) => { const s = { q, a, run: async () => { bound.push(a); } }; return s; } }), batch: async (list) => { list.forEach((s) => bound.push(s.a)); } };
  const fake = new Request('https://www.dremilypsych.com/api/m', { method: 'POST', body: JSON.stringify({ e: 'view', p: '/fees/', v: 1, r: 'www.google.com' }),
    headers: { Origin: 'https://www.dremilypsych.com', 'User-Agent': PHONE_UA, 'CF-Connecting-IP': '203.0.113.77', 'X-Forwarded-For': '203.0.113.77', Cookie: 'session=abc', 'Accept-Language': 'en-US' } });
  Object.defineProperty(fake, 'cf', { value: { country: 'US', region: 'Ohio', regionCode: 'OH', city: 'Dublin', postalCode: '43017', latitude: '40.09', longitude: '-83.11', asn: 7018, asOrganization: 'Some ISP', timezone: 'America/New_York' } });
  await onRequestPost({ request: fake, env: { DB: fakeDB } });
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
  ok(JSON.stringify(bound) === JSON.stringify([[today, 'pageview', '/fees/', '', '', '', 'US', 'Ohio', 'Dublin', 'phone'], [today, 'visit', '/fees/', '', '', 'google.com', 'US', 'Ohio', 'Dublin', 'phone']]),
    'given Cloudflare\'s place data, exactly this is written: ' + JSON.stringify(bound[1]) + ' (no IP, postcode, coordinates, network, language or cookie)', JSON.stringify(bound));

  /* ================= 6. what is in the database ================= */
  console.log('\n6. Everything the database now holds');
  const tables = sql(dir, "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' ORDER BY name").map((x) => x.name);
  ok(JSON.stringify(tables) === JSON.stringify(['counts', 'd1_migrations']), 'tables: ' + tables.join(', ') + ' (d1_migrations is the list of schema files applied)');
  const cols = sql(dir, "SELECT name FROM pragma_table_info('counts')").map((x) => x.name);
  ok(cols.join(',') === 'day,event,page,placement,target,ref,country,region,city,device,n', 'columns of counts: ' + cols.join(', '));
  const rows = sql(dir, 'SELECT * FROM counts ORDER BY event, page, placement');
  const text = rows.map((x) => Object.values(x).join('|')).join('\n');
  const total = rows.reduce((s, x) => s + x.n, 0);
  console.log('        ' + rows.length + ' rows, ' + total + ' counts in all. Distinct values per column:');
  for (const c of cols.slice(0, -1)) console.log('          ' + c.padEnd(10) + [...new Set(rows.map((x) => x[c] === '' ? '(empty)' : x[c]))].join(', '));
  ok(!/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b|[0-9a-f]{4}:[0-9a-f:]{6,}/i.test(text), 'no IP address anywhere');
  ok(!/Mozilla|AppleWebKit|Chrome|Safari|iPhone|Android|Windows/i.test(text), 'no user-agent anywhere (only phone, tablet, computer)');
  ok(!/[?=&%@]|https?:|\/\/|search|private|secret|token|utm_|someone/.test(text), 'no query string, full address, search words or email address anywhere');
  ok(!rows.some((x) => /child|teen|self|attention|autism|learning|mood|school|unsure/.test([x.event, x.placement, x.target, x.ref].join(' '))), 'no estimator answer anywhere');
  ok(!/[0-9a-f]{16,}|[A-Za-z0-9_-]{24,}/.test(text), 'nothing that looks like an identifier (no long random strings)');
  ok(rows.every((x) => /^\d{4}-\d\d-\d\d$/.test(x.day)), 'the only time kept is the day (' + rows[0].day + '), no clock time');
  ok(rows.every((x) => x.event === 'visit' ? x.ref !== '' : x.ref === ''), 'a source is kept on visits only');
  ok(rows.every((x) => x.event === 'outbound' ? x.target !== '' : x.target === ''), 'a target domain is kept on outside links only');

  /* ================= 7. the statistics page and its data are private ================= */
  console.log('\n7. /stats/ and /api/stats');
  const auth = (pw) => ({ Authorization: 'Basic ' + Buffer.from('dremily:' + pw).toString('base64') });
  const get = (path, headers = {}) => fetch(BASE + path, { headers, redirect: 'manual' });
  for (const path of ['/stats/', '/api/stats', '/stats/data', '/api/stats?range=7']) {
    const a = await get(path), b = await get(path, auth('wrong-password')), c = await get(path, auth(PASSWORD)), e = await get(path, { Authorization: 'Bearer ' + PASSWORD });
    ok(a.status === 401 && /^Basic /.test(a.headers.get('www-authenticate') || '') && !/Site statistics|totals/.test(await a.text()), path + ' without a password: 401, asks for one, shows nothing');
    ok(b.status === 401 && e.status === 401, path + ' with a wrong password, or the password sent another way: 401');
    ok(c.status === 200 && c.headers.get('cache-control') === 'no-store' && /noindex/.test(c.headers.get('x-robots-tag') || ''), path + ' with the password: 200, Cache-Control: no-store, X-Robots-Tag: noindex');
    ok(a.headers.get('cache-control') === 'no-store', path + ': the refusal is not cached either');
  }
  for (const path of ['/stats', '/stats/index.html', '/stats/anything']) {
    const a = await get(path);
    ok(a.status === 401, path + ' without a password: ' + a.status);
  }
  const data = await (await get('/api/stats?range=7', auth(PASSWORD))).json();
  ok(data.totals.visit === last.get('visit / - - google.com computer') + [...last].filter(([k]) => /^visit /.test(k) && !/google\.com computer$/.test(k)).reduce((s, [, v]) => s + v, 0), 'the data agrees with the database: ' + data.totals.visit + ' visits, ' + data.totals.pageview + ' page views, ' + data.totals.consult + ' consultation presses');
  ok(JSON.stringify(Object.keys(data).sort()) === JSON.stringify(['buttons', 'countries', 'daily', 'devices', 'firstDay', 'ohioCities', 'outbound', 'pages', 'previous', 'range', 'sources', 'states', 'totals']), 'the data holds totals only: ' + Object.keys(data).join(', '));
  ok((await fetch(BASE + '/api/stats', { method: 'POST', headers: auth(PASSWORD) })).status === 405, 'the data cannot be written to (POST refused)');
  const html = await (await get('/')).text(), map = await (await get('/sitemap.xml')).text(), robots = await (await get('/robots.txt')).text();
  ok(!/\/stats/.test(html) && !/stats/.test(map) && !/stats/.test(robots), '/stats/ is not linked from Home, not in the sitemap, not in robots.txt');
  const statsHtml = await (await get('/stats/', auth(PASSWORD))).text();
  ok(/<meta name="robots" content="noindex">/.test(statsHtml) && !/rel="canonical"/.test(statsHtml), 'the page itself carries noindex and no canonical address');

  // the page in a browser, with the numbers counted above
  const s = await browser.newContext({ viewport: { width: 1440, height: 900 }, userAgent: DESKTOP_UA, httpCredentials: { username: 'dremily', password: PASSWORD } });
  const sp = await s.newPage(); const serr = [], sposts = [];
  sp.on('console', (m) => { if (m.type() === 'error') serr.push(m.text()); }); sp.on('pageerror', (e) => serr.push(String(e)));
  sp.on('request', (q) => { if (q.url().includes('/api/m')) sposts.push(1); });
  await sp.goto(BASE + '/stats/', { waitUntil: 'load' }); await sp.waitForSelector('#st-content:not([hidden])');
  const shown = await sp.locator('.st-tile__value').allTextContents();
  ok(Number(shown[0]) === data.totals.visit && Number(shown[1]) === data.totals.pageview && Number(shown[2]) === data.totals.consult, 'the page shows the same numbers: ' + shown.join(', '));
  await sp.locator('.footer__actions a[href^="mailto:"]').first().evaluate((el) => { el.addEventListener('click', (e) => e.preventDefault()); el.click(); });
  await sp.waitForTimeout(500);
  ok(sposts.length === 0 && serr.length === 0, 'the statistics page does not count itself, and has no console errors', serr.join(' | '));
  // "Today": a one-day period, today only, compared with yesterday
  const day1 = await (await get('/api/stats?range=1', auth(PASSWORD))).json();
  ok(day1.range.days === 1 && day1.range.from === day1.range.to && day1.range.prevFrom === day1.range.prevTo && day1.range.prevTo < day1.range.from, 'range=1 is one day (today), compared with the day before: ' + day1.range.from + ' vs ' + day1.range.prevFrom);
  ok(day1.totals.visit === data.totals.visit && day1.totals.pageview === data.totals.pageview, 'everything counted in this test happened today, so Today shows the same totals: ' + day1.totals.visit + ' visits, ' + day1.totals.pageview + ' page views');
  await sp.getByLabel('Today').check();
  await sp.waitForFunction(() => /Today so far/.test(document.querySelector('#st-period').textContent));
  const shownToday = await sp.locator('.st-tile__value').allTextContents();
  ok(Number(shownToday[0]) === day1.totals.visit && Number(shownToday[1]) === day1.totals.pageview, 'choosing Today on the page shows today\'s numbers: ' + shownToday.join(', '));
  ok(!/to\s+\w+ \d+, \d{4}/.test((await sp.locator('#st-period strong').textContent()) || ''), 'the period reads as a single day: ' + (await sp.locator('#st-period strong').textContent()));
  // "All time" and a custom range
  const all = await (await get('/api/stats?range=all', auth(PASSWORD))).json();
  ok(all.range.kind === 'all' && all.range.from === all.firstDay && all.range.to === all.range.today, 'range=all runs from the first counted day to today: ' + all.range.from + ' to ' + all.range.to + ' (' + all.range.days + ' days)');
  ok(all.totals.visit === data.totals.visit && all.totals.pageview === data.totals.pageview, 'All time shows every count: ' + all.totals.visit + ' visits, ' + all.totals.pageview + ' page views');
  const cust = await (await get('/api/stats?from=' + day1.range.from + '&to=' + day1.range.to, auth(PASSWORD))).json();
  ok(cust.range.kind === 'custom' && cust.range.days === 1 && cust.totals.visit === day1.totals.visit, 'a custom range of one day (today) agrees with Today');
  const tomorrow = new Date(Date.parse(day1.range.today + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10);
  for (const [label, q] of [['the first date after the last', 'from=' + day1.range.today + '&to=2020-01-01'], ['a date in the future', 'from=' + day1.range.today + '&to=' + tomorrow], ['an impossible date', 'from=2026-02-30&to=2026-03-01'], ['a missing date', 'from=' + day1.range.today], ['text instead of dates', 'from=abc&to=def'], ['more than 1,100 days', 'from=2020-01-01&to=' + day1.range.today]]) {
    const bad = await get('/api/stats?' + q, auth(PASSWORD));
    ok(bad.status === 400, 'a custom range with ' + label + ' is refused: ' + bad.status);
  }
  await sp.getByLabel('All time').check();
  await sp.waitForFunction(() => /Every day since counting began/.test(document.querySelector('#st-period').textContent));
  const shownAll = await sp.locator('.st-tile__value').allTextContents();
  ok(Number(shownAll[0]) === all.totals.visit && Number(shownAll[1]) === all.totals.pageview, 'choosing All time on the page shows every count: ' + shownAll.join(', '));
  ok(await sp.locator('.st-tile__delta:visible').count() === 0, 'All time has no "compared with" lines');
  await sp.locator('#st-from').fill(day1.range.from); await sp.locator('#st-to').fill(day1.range.from);
  await sp.getByRole('button', { name: 'Show these days' }).click();
  await sp.waitForFunction(() => /Compared with the day before/.test(document.querySelector('#st-period').textContent));
  const shownCustom = await sp.locator('.st-tile__value').allTextContents();
  ok(Number(shownCustom[0]) === day1.totals.visit && Number(shownCustom[1]) === day1.totals.pageview, 'a custom range on the page shows that range: ' + shownCustom.join(', '));
  ok(await sp.locator('input[name="range"]:checked').count() === 0 && /is-active/.test(await sp.locator('#st-custom').getAttribute('class')), 'while a custom range is shown no preset is selected');
  await sp.locator('#st-from').fill(day1.range.from); await sp.locator('#st-to').fill('2020-01-01');
  await sp.getByRole('button', { name: 'Show these days' }).click();
  ok(await sp.locator('#st-custom-msg').isVisible() && (await sp.locator('#st-from').getAttribute('aria-invalid')) === 'true', 'a first date after the last is explained on the page, not sent: ' + (await sp.locator('#st-custom-msg').textContent()));
  await s.close();
  await expectChange('...so the database is unchanged by looking at it', {});

  // without the secret: refuse everything
  await server.stop();
  server = await startPages({ dir, port: PORT, password: null });
  for (const path of ['/stats/', '/api/stats', '/stats/data']) {
    const a = await get(path), c = await get(path, auth(PASSWORD)), e = await get(path, auth(''));
    ok(a.status === 503 && c.status === 503 && e.status === 503 && !/Site statistics|totals/.test(await c.text()), path + ' when STATS_PASSWORD is not set: refused (503) whatever is sent, even an empty password');
  }
  r = await post(good);
  await expectChange('counting itself does not depend on the password', { 'email / footer - - computer': 1 });

  /* ================= 8. the pages when the endpoint is missing or failing ================= */
  console.log('\n8. The pages with /api/m unavailable');
  await server.stop();
  const plain = await serve(SITE + '/dist', PORT, { pages: true });   // static files only: no Functions at all
  for (const mode of ['missing (404)', 'refusing connections', 'answering 500']) {
    const c = await context();
    if (mode === 'refusing connections') await c.ctx.route('**/api/m', (route) => route.abort());
    if (mode === 'answering 500') await c.ctx.route('**/api/m', (route) => route.fulfill({ status: 500, body: 'error' }));
    const pageErrors = []; c.page.on('pageerror', (e) => pageErrors.push(String(e)));
    await go(c.page, '/');
    await press(c.page, '.cbar a[href*="clientsecure.me/request"]');
    await press(c.page, '#who a.route[data-who="child"]'); await c.page.waitForURL('**/fees/**'); await c.page.waitForTimeout(700);
    await c.page.locator('#est-form input[name="concern"][value="attention"]').check({ force: true });
    const figure = await c.page.locator('#est-out .est__figure').textContent();
    ok(pageErrors.length === 0 && /\$1,500/.test(figure), 'endpoint ' + mode + ': pages load, links work, the estimator answers (' + figure.replace(/\s+/g, ' ').trim() + '), no script errors', pageErrors.join(' | '));
    await c.ctx.close();
  }
  plain.close();
} finally {
  await browser.close().catch(() => {});
  await server.stop().catch(() => {});
}

console.log('\n' + passed + ' checks passed, ' + failures.length + ' failed.' + (failures.length ? '\nFailed:\n  ' + failures.join('\n  ') : ''));
process.exit(failures.length ? 1 : 0);
