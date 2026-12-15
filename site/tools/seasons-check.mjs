// Seasonal header themes: the browser check. Build first (npm run build), switch on.
//
//   node tools/seasons-check.mjs                 every theme x 8 widths x Home, Fees, Services (about 10 minutes)
//   node tools/seasons-check.mjs christmas       one theme (or several, separated by commas)
//   node tools/seasons-check.mjs --shots DIR     also save pictures of the header (top, scrolled, menu open) into DIR
//
// For each theme, forced with ?season=<id>, against the same page with ?season=off:
//   - no console errors, no Content-Security-Policy violations, nothing requested from another host,
//     and only that theme's own two files besides the loader
//   - no sideways scrolling
//   - the logo, menu, buttons and every menu link sit exactly where they do without a theme (to 0.01 px),
//     at the top of the page and after scrolling (the compact header)
//   - each of them still receives a click (nothing of the theme lies on top)
//   - the layer is the first thing in .header__bar, aria-hidden, takes no clicks, and sits behind (z-index -1)
//   - with motion on, something moves; under reduced motion and with "Motion effects" off, nothing does
//   - at widths with a Menu button, the menu opens and closes, and open it looks exactly as it does without a theme
//   - the browser understood every rule and every value of the theme's stylesheet
// Then, once: today's date picks what the rules say, an out-of-season date loads only the loader,
// nothing shows with scripts off, and the layer is in place before the header is first painted
// (also on a slowed connection), with no layout shift added.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { serve } from './serve.mjs';
import { loadRules, engine, root } from './seasons-lib.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const shotsAt = args.indexOf('--shots'); const shots = shotsAt >= 0 ? args.splice(shotsAt, 2)[1] : null;
const { rules, on } = await loadRules();
if (!on) { console.log('The master switch is off: there is nothing to check here. (tools/seasons-off.mjs checks the switched-off build.)'); process.exit(0); }
const only = args[0] ? args[0].split(',') : null;
const THEMES = rules.map((r) => r.id).filter((id) => !only || only.includes(id));
const WIDTHS = [1440, 1280, 1100, 1000, 800, 600, 390, 320];
const PAGES = [['home', '/'], ['fees', '/fees/'], ['services', '/services/']];
const PORT = 4412, ORIGIN = 'http://127.0.0.1:' + PORT;
const dist = path.join(root, 'dist');
if (!fs.existsSync(path.join(dist, 'seasons'))) { console.error('dist/seasons is missing: run `npm run build` first (with the switch on).'); process.exit(1); }
if (shots) fs.mkdirSync(shots, { recursive: true });

const server = await serve(dist, PORT, { pages: true });
const browser = await chromium.launch();
const failures = []; const tally = {};
const check = (ok, what, where, detail = '') => { tally[what] = tally[what] || { pass: 0, fail: 0 }; tally[what][ok ? 'pass' : 'fail']++; if (!ok) failures.push(`${what} | ${where}${detail ? ' | ' + detail : ''}`); };

/* ---- what is measured inside the page ---- */
const inPage = {
  geometry: () => {
    const pick = ['.header', '.header__bar', '.header__in', '.header__logo', '.header__logo img', '.header__cta', '#menu-btn', '#nav', '.nav__list', '.nav__util', '.nav__portal', '.nav__cta', '.nav__extras'];
    const els = pick.map((s) => [s, document.querySelector(s)]).concat([...document.querySelectorAll('.nav__list a')].map((a, i) => ['.nav__list a#' + i, a]));
    return els.map(([k, e]) => { if (!e) return k + ':none'; const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return [k, r.x.toFixed(2), r.y.toFixed(2), r.width.toFixed(2), r.height.toFixed(2), cs.display, cs.visibility, cs.fontSize, cs.color].join(' '); });
  },
  scroll: () => ({ doc: document.documentElement.scrollWidth, body: document.body.scrollWidth, inner: window.innerWidth, x: (window.scrollTo(50, window.scrollY), window.scrollX) }),
  clickable: () => {
    const out = [];
    for (const e of document.querySelectorAll('.header__logo, .header__cta, #menu-btn, .nav__list a, .nav__portal, .nav__cta, .nav__extras a')) {
      const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      if (!r.width || !r.height || cs.visibility !== 'visible' || r.bottom <= 0 || r.right <= 0 || r.left >= innerWidth || r.top >= innerHeight) continue;
      const x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), y = r.top + r.height / 2, hit = document.elementFromPoint(x, y);
      out.push({ what: (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 24) || e.className, ok: !!hit && (hit === e || e.contains(hit)), hit: hit ? hit.className || hit.tagName : 'nothing' });
    }
    return out;
  },
  menuLook: () => [...document.querySelectorAll('#nav a, #nav p')].map((e) => { const cs = getComputedStyle(e), r = e.getBoundingClientRect(); return [e.textContent.trim().slice(0, 16), r.x.toFixed(2), r.y.toFixed(2), r.width.toFixed(2), r.height.toFixed(2), cs.backgroundImage, cs.backgroundSize, cs.textDecorationLine, cs.color].join(' '); }),
  layer: () => {
    const bar = document.querySelector('.header__bar'), kids = [...bar.children], at = kids.findIndex((k) => k.classList.contains('header__in')), roots = kids.slice(0, at);
    const br = bar.getBoundingClientRect();
    return {
      season: document.documentElement.getAttribute('data-season'), day: document.documentElement.getAttribute('data-season-day'),
      roots: roots.map((e) => { const cs = getComputedStyle(e), r = e.getBoundingClientRect(); return { cls: e.className, hidden: e.getAttribute('aria-hidden'), pe: cs.pointerEvents, z: cs.zIndex, pos: cs.position, display: cs.display, vis: cs.visibility, op: cs.opacity, inside: r.left >= br.left - .01 && r.right <= br.right + .01 && r.top >= br.top - .01 && r.bottom <= br.bottom + .01, n: e.querySelectorAll('*').length }; }),
      after: kids.length - at - 1, isolation: getComputedStyle(bar).isolation,
      focusable: roots.reduce((n, e) => n + e.querySelectorAll('a, button, input, [tabindex]').length, 0),
      links: [...document.querySelectorAll('link[rel=stylesheet][href^="/seasons/"]')].map((l) => !!l.sheet),
    };
  },
  moving: () => {
    const bar = document.querySelector('.header__bar'), kids = [...bar.children], roots = kids.slice(0, kids.findIndex((k) => k.classList.contains('header__in')));
    return document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.target && roots.some((r) => r.contains(a.effect.target))).length;
  },
};

async function open(w, pagePath, query, { reduced = false, js = true } = {}) {
  const mobile = w < 600;
  const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, reducedMotion: reduced ? 'reduce' : 'no-preference', javaScriptEnabled: js });
  const page = await ctx.newPage(); const errors = [], outside = [], seasonal = [];
  await page.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI)); });
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('requestfailed', (r) => errors.push('request failed: ' + r.url()));
  page.on('response', (r) => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  page.on('request', (r) => { const u = r.url(); if (u.startsWith('data:')) return; if (!u.startsWith(ORIGIN + '/')) outside.push(u); else if (new URL(u).pathname.startsWith('/seasons/')) seasonal.push(new URL(u).pathname); });
  await page.goto(ORIGIN + pagePath + query, { waitUntil: 'load' });
  if (js) {
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => !document.querySelector('.fxi') && !document.documentElement.classList.contains('fx-lock') && !document.documentElement.classList.contains('fx-intro'), null, { timeout: 15000 });
    await page.waitForTimeout(reduced ? 400 : 1300);
    await page.mouse.move(2, 400);
  }
  return { page, ctx, errors, outside, seasonal };
}
const settleAt = async (page, y) => { await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(650); };

/* ---- the no-theme baseline for one width and page: geometry at the top and scrolled, motion on and reduced ---- */
const baselines = new Map();
async function baseline(w, pg) {
  const key = w + pg[0];
  if (!baselines.has(key)) baselines.set(key, (async () => {
    const out = {};
    for (const reduced of [false, true]) {
      const o = await open(w, pg[1], '?season=off', { reduced });
      const top = await o.page.evaluate(inPage.geometry), scroll = await o.page.evaluate(inPage.scroll), clicks = await o.page.evaluate(inPage.clickable);
      let menu = null;
      if (await o.page.evaluate(() => getComputedStyle(document.querySelector('#menu-btn')).display !== 'none')) { await o.page.click('#menu-btn'); await o.page.waitForTimeout(350); menu = await o.page.evaluate(inPage.menuLook); await o.page.click('#menu-btn'); await o.page.waitForTimeout(350); await o.page.evaluate(() => document.activeElement && document.activeElement.blur()); }
      await settleAt(o.page, 400); const scrolled = await o.page.evaluate(inPage.geometry);
      const layer = await o.page.evaluate(() => ({ season: document.documentElement.getAttribute('data-season'), first: document.querySelector('.header__bar').firstElementChild.className }));
      check(layer.season === null && layer.first === 'wrap header__in' && o.seasonal.length === 1, '?season=off shows nothing and loads only the loader', `${pg[0]} ${w}`, JSON.stringify(layer) + ' ' + o.seasonal.join(','));
      check(o.errors.length === 0, 'no console errors (no theme)', `${pg[0]} ${w}`, o.errors.join('; '));
      out[reduced ? 'reduced' : 'on'] = { top, scrolled, scroll, clicks, menu };
      await o.ctx.close();
    }
    return out;
  })());
  return baselines.get(key);
}

async function one(id, w, pg) {
  const where = `${id} ${pg[0]} ${w}`, base = await baseline(w, pg);
  // ---- motion on
  const o = await open(w, pg[1], '?season=' + id); const { page } = o;
  const layer = await page.evaluate(inPage.layer);
  check(layer.season === id, 'data-season is set', where, String(layer.season));
  const want = id === 'valentine' ? 2 : 1;
  check(layer.roots.length === want && layer.roots.every((r) => r.hidden === 'true' && r.pe === 'none' && r.z === '-1' && r.pos === 'absolute' && r.display !== 'none' && r.vis === 'visible' && r.op === '1' && r.inside) && layer.focusable === 0 && layer.isolation === 'isolate' && layer.links.length === 1 && layer.links[0],
    'the layer is first in .header__bar, aria-hidden, behind, inside the bar, takes no clicks', where, JSON.stringify(layer));
  const files = o.seasonal.map((p) => p.replace(/\.[0-9a-f]{8}\./, '.')).sort().join(' ');
  check(files === [`/seasons/${id}.css`, `/seasons/${id}.js`, '/seasons/season.js'].sort().join(' '), 'only the loader and this theme\'s two files are loaded', where, files);
  const top = await page.evaluate(inPage.geometry);
  check(JSON.stringify(top) === JSON.stringify(base.on.top), 'header geometry identical, at the top', where, diff(base.on.top, top));
  const scroll = await page.evaluate(inPage.scroll);
  check(scroll.x === 0 && scroll.doc === base.on.scroll.doc && scroll.body === base.on.scroll.body, 'no sideways scrolling', where, JSON.stringify(scroll) + ' base ' + JSON.stringify(base.on.scroll));
  const clicks = await page.evaluate(inPage.clickable);
  check(clicks.length === base.on.clicks.length && clicks.every((c) => c.ok), 'links and buttons receive the click', where, clicks.filter((c) => !c.ok).map((c) => c.what + ' <- ' + c.hit).join('; ') || `${clicks.length} vs ${base.on.clicks.length}`);
  const moving = await page.evaluate(inPage.moving);
  check(moving > 0, 'with motion on, the theme moves', where, moving + ' animations');
  if (shots && pg[0] === 'home') await page.screenshot({ path: path.join(shots, `${id}-${w}-1top.png`), clip: { x: 0, y: 0, width: w, height: 130 } });
  await settleAt(page, 400);
  const scrolled = await page.evaluate(inPage.geometry);
  check(JSON.stringify(scrolled) === JSON.stringify(base.on.scrolled), 'header geometry identical, after scrolling', where, diff(base.on.scrolled, scrolled));
  if (shots && pg[0] === 'home') await page.screenshot({ path: path.join(shots, `${id}-${w}-2scrolled.png`), clip: { x: 0, y: 0, width: w, height: 130 } });
  await settleAt(page, 0);
  if (await page.evaluate(() => getComputedStyle(document.querySelector('#menu-btn')).display !== 'none')) {
    await page.click('#menu-btn'); await page.waitForTimeout(350);
    const opened = await page.evaluate(() => { const n = document.querySelector('#nav'), a = n.querySelector('.nav__list a'), r = a.getBoundingClientRect(), hit = document.elementFromPoint(r.left + 20, r.top + r.height / 2); return { open: n.classList.contains('is-open'), exp: document.querySelector('#menu-btn').getAttribute('aria-expanded'), shown: r.height > 0, hit: hit === a || a.contains(hit) }; });
    const look = await page.evaluate(inPage.menuLook);
    check(JSON.stringify(look) === JSON.stringify(base.on.menu), 'the open menu looks exactly as it does without a theme', where, diff(base.on.menu || [], look));
    if (shots && pg[0] === 'home') await page.screenshot({ path: path.join(shots, `${id}-${w}-3menu.png`), clip: { x: 0, y: 0, width: w, height: 420 } });
    await page.click('#menu-btn'); await page.waitForTimeout(350);
    const closed = await page.evaluate(() => ({ open: document.querySelector('#nav').classList.contains('is-open'), exp: document.querySelector('#menu-btn').getAttribute('aria-expanded') }));
    check(opened.open && opened.exp === 'true' && opened.shown && opened.hit && !closed.open && closed.exp === 'false', 'the phone menu opens and closes', where, JSON.stringify({ opened, closed }));
  }
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  // "Motion effects" off: the switch is in the footer
  await page.click('#fx-toggle'); await page.waitForTimeout(800);
  const afterOff = await page.evaluate(inPage.moving), fx = await page.evaluate(() => document.documentElement.classList.contains('fx'));
  check(!fx && afterOff === 0, 'nothing moves with "Motion effects" off', where, afterOff + ' animations');
  check(o.errors.length === 0, 'no console errors', where, o.errors.join('; '));
  const csp = await page.evaluate(() => window.__csp);
  check(csp.length === 0, 'no Content-Security-Policy violations', where, csp.join('; '));
  check(o.outside.length === 0, 'nothing requested from another host', where, o.outside.join(' '));
  await o.ctx.close();
  // ---- reduced motion
  const r = await open(w, pg[1], '?season=' + id, { reduced: true });
  const still = await r.page.evaluate(inPage.moving), rtop = await r.page.evaluate(inPage.geometry), rl = await r.page.evaluate(inPage.layer);
  check(still === 0 && !(await r.page.evaluate(() => document.documentElement.classList.contains('fx'))), 'nothing moves under reduced motion', where, still + ' animations');
  check(rl.season === id && rl.roots.length === want && rl.roots.every((x) => x.display !== 'none' && x.vis === 'visible'), 'the still version shows under reduced motion', where, JSON.stringify(rl.roots));
  check(JSON.stringify(rtop) === JSON.stringify(base.reduced.top), 'header geometry identical, reduced motion', where, diff(base.reduced.top, rtop));
  await settleAt(r.page, 400);
  check(JSON.stringify(await r.page.evaluate(inPage.geometry)) === JSON.stringify(base.reduced.scrolled), 'header geometry identical, reduced motion, after scrolling', where);
  check(await r.page.evaluate(inPage.moving) === 0, 'nothing moves under reduced motion, after scrolling', where);
  check(r.errors.length === 0, 'no console errors (reduced motion)', where, r.errors.join('; '));
  await r.ctx.close();
}
function diff(a, b) { for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) return `was [${a[i]}] now [${b[i]}]`; return ''; }

/* ---- the matrix, four pages at a time ---- */
const jobs = []; for (const id of THEMES) for (const w of WIDTHS) for (const pg of PAGES) jobs.push([id, w, pg]);
console.log(`${THEMES.length} themes x ${WIDTHS.length} widths x ${PAGES.length} pages = ${jobs.length} combinations, each with motion on and reduced`);
let done = 0; const started = Date.now();
await Promise.all(Array.from({ length: 4 }, async () => {
  for (;;) { const job = jobs.shift(); if (!job) return;
    try { await one(...job); } catch (e) { check(false, 'the check itself ran', `${job[0]} ${job[2][0]} ${job[1]}`, String(e).split('\n')[0]); }
    if (++done % 24 === 0) console.log(`  ${done} done, ${Math.round((Date.now() - started) / 1000)} s, ${failures.length} failures so far`);
  }
}));

/* ---- once: the date itself, scripts off, and first paint ---- */
{ const today = engine.todayEastern(), p = engine.pick(rules, today), want = p ? p.rule.id : null;
  const o = await open(1440, '/fees/', ''); const got = await o.page.evaluate(() => document.documentElement.getAttribute('data-season'));
  check(got === want, 'with no ?season=, today\'s date decides', `today, ${engine.say(today)}`, `rules: ${want}, page: ${got}`); console.log(`Today (${engine.say(today)} in Ohio) the page shows: ${got || 'no theme'}`); await o.ctx.close();
  // a date with no theme: June 1 unless someone has since put a theme there
  let quiet = engine.dayNumber(2027, 6, 1); while (engine.pick(rules, quiet)) quiet++; const q = engine.fromDayNumber(quiet), iso = `${q.y}-${String(q.m).padStart(2, '0')}-${String(q.d).padStart(2, '0')}`;
  const n = await open(1440, '/fees/', '?season=' + iso);
  check(n.seasonal.length === 1 && /^\/seasons\/season\.[0-9a-f]{8}\.js$/.test(n.seasonal[0]) && await n.page.evaluate(() => !document.documentElement.hasAttribute('data-season') && document.querySelector('.header__bar').firstElementChild.className === 'wrap header__in'), 'out of season, only the loader is downloaded and nothing is added', iso, n.seasonal.join(' ')); await n.ctx.close();
  if (rules.some((r) => r.id === 'halloween')) { const h = await open(1440, '/fees/', '?season=2026-10-27'); const a = await h.page.evaluate(() => [document.documentElement.getAttribute('data-season'), document.documentElement.getAttribute('data-season-day'), getComputedStyle(document.querySelector('.hwseason')).getPropertyValue('--hw-day').trim()]); check(a.join() === 'halloween,4,4', 'Halloween is told which night it is', '27 October', a.join()); await h.ctx.close(); }
  const s = await open(1440, '/fees/', '?season=christmas', { js: false });
  check(await s.page.evaluate(() => !document.documentElement.hasAttribute('data-season') && document.querySelector('.header__bar').firstElementChild.className === 'wrap header__in'), 'with scripts off no theme shows', 'fees 1440'); check(s.errors.length === 0, 'with scripts off nothing breaks', 'fees 1440', s.errors.join('; ')); await s.ctx.close();
}
/* ---- once per theme: the browser understood the whole stylesheet (a half-comment or a bad value makes it drop rules silently) ---- */
for (const id of THEMES) {
  const file = fs.readdirSync(path.join(dist, 'seasons')).find((f) => f.startsWith(id + '.') && f.endsWith('.css'));
  const text = fs.readFileSync(path.join(dist, 'seasons', file), 'utf8');
  const o = await open(1440, '/fees/', '?season=' + id);
  const got = await o.page.evaluate((text) => {
    const sheet = [...document.styleSheets].find((s) => s.href && s.href.includes('/seasons/'));
    let rules = 0; (function walk(list) { for (const r of list) { rules++; if (r.cssRules) walk(r.cssRules); } })(sheet.cssRules);
    // every block written in the file, and every declaration, read by a small tokenizer that respects quotes and brackets
    let blocks = 0, buf = '', paren = 0, quote = ''; const bad = []; let decls = 0;
    const flush = () => { const i = buf.indexOf(':'); if (i > 0) { const prop = buf.slice(0, i).trim(), value = buf.slice(i + 1).replace(/!important\s*$/, '').trim(); if (!prop.startsWith('--')) { decls++; if (!CSS.supports(prop, value)) bad.push(prop + ': ' + value.slice(0, 80)); } } buf = ''; };
    for (const c of text) {
      if (quote) { buf += c; if (c === quote) quote = ''; continue; }
      if (c === '"' || c === "'") { quote = c; buf += c; continue; }
      if (c === '(') paren++; if (c === ')') paren--;
      if (paren === 0 && c === '{') { blocks++; buf = ''; continue; }
      if (paren === 0 && (c === ';' || c === '}')) { flush(); continue; }
      buf += c;
    }
    return { rules, blocks, decls, bad, stray: /\/\*|\*\//.test(text) };
  }, text);
  check(got.rules === got.blocks && got.bad.length === 0 && !got.stray, 'the browser understood every rule and value of the stylesheet', id, `${got.rules} rules read of ${got.blocks} written; ${got.bad.join(' | ')}`);
  console.log(`  ${id.padEnd(13)} stylesheet: ${got.blocks} rules written, ${got.rules} read by the browser; ${got.decls} declarations, ${got.bad.length} not understood`);
  await o.ctx.close();
}
console.log('First paint (the layer and its stylesheet must be in place before the header is first painted)');
const INIT = () => {
  window.__t = {}; window.__cls = 0; window.__hdr = 0;
  new MutationObserver(() => { const b = document.querySelector('.header__bar'); if (b && !window.__t.layer && b.firstElementChild && b.firstElementChild.getAttribute('aria-hidden') === 'true') window.__t.layer = performance.now(); }).observe(document, { childList: true, subtree: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) { if (e.hadRecentInput) continue; window.__cls += e.value; if ((e.sources || []).some((s) => s.node && s.node.nodeType === 1 && s.node.closest('.header'))) window.__hdr += e.value; } }).observe({ type: 'layout-shift', buffered: true });
};
async function paintRun(w, slow) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 800 } }); const page = await ctx.newPage();
  await page.addInitScript(INIT);
  if (slow) { const cdp = await ctx.newCDPSession(page); await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 300, downloadThroughput: 60 * 1024, uploadThroughput: 30 * 1024 }); }
  const measure = async (query) => {
    await page.goto(ORIGIN + '/fees/' + query, { waitUntil: 'load' }); await page.waitForTimeout(1500);
    return page.evaluate(() => ({ fp: (performance.getEntriesByType('paint').find((e) => e.name === 'first-paint') || {}).startTime, t: window.__t, cls: window.__cls, hdr: window.__hdr, css: (performance.getEntriesByType('resource').find((e) => /\/seasons\/.*\.css$/.test(e.name)) || {}).responseEnd, js: (performance.getEntriesByType('resource').find((e) => /\/seasons\/(?!season\.).*\.js$/.test(e.name)) || {}).responseEnd }));
  };
  return { measure, close: () => ctx.close() };
}
// On a slow connection each page is measured cold, in its own fresh browser profile, so the theme's files really are
// late. The fonts arriving shifts text on any first visit, theme or no theme, which is why the no-theme page is measured
// the same way and the two are compared. Otherwise the fonts are loaded once first and the shift should be nothing at all.
const slowPlain = await (async () => { const r = await paintRun(1440, true); const m = await r.measure('?season=off'); await r.close(); return m; })();
for (const id of THEMES) for (const [w, slow] of [[1440, false], [390, false], [1440, true]]) {
  const r = await paintRun(w, slow);
  if (!slow) await r.measure('?season=off');
  const themed = await r.measure('?season=' + id), plain = slow ? slowPlain : await r.measure('?season=off');
  await r.close();
  const ok = themed.t.layer !== undefined && themed.fp !== undefined && themed.t.layer <= themed.fp && themed.css <= themed.fp && themed.js <= themed.fp;
  check(ok, 'the layer and its stylesheet are in place before first paint' + (slow ? ' (slow connection, nothing cached)' : ''), `${id} ${w}`, JSON.stringify(themed));
  check(themed.hdr <= plain.hdr + 0.0005, 'no layout shift added in the header', `${id} ${w}${slow ? ' slow' : ''}`, `themed ${themed.hdr.toFixed(4)} plain ${plain.hdr.toFixed(4)}`);
  if (!slow) check(Math.abs(themed.cls - plain.cls) < 0.0005, 'no layout shift added on the page', `${id} ${w}`, `themed ${themed.cls.toFixed(4)} plain ${plain.cls.toFixed(4)}`);
  console.log(`  ${id.padEnd(13)} ${String(w).padStart(4)}${slow ? ' slow' : '     '}  stylesheet ${Math.round(themed.css)} ms, layer in ${Math.round(themed.t.layer)} ms, first paint ${Math.round(themed.fp)} ms (no theme: ${Math.round(plain.fp)} ms); layout shift from the header ${themed.hdr.toFixed(4)} (no theme: ${plain.hdr.toFixed(4)}), on the page ${themed.cls.toFixed(4)} (no theme: ${plain.cls.toFixed(4)})`);
}

await browser.close(); server.close();
console.log('\nResults');
for (const [what, t] of Object.entries(tally)) console.log(`  ${t.fail ? 'FAIL' : 'ok  '} ${what}: ${t.pass} passed${t.fail ? ', ' + t.fail + ' failed' : ''}`);
if (failures.length) { console.log(`\n${failures.length} failures`); for (const f of failures.slice(0, 60)) console.log('  ' + f); if (failures.length > 60) console.log(`  ... and ${failures.length - 60} more`); }
console.log(`\n${failures.length ? 'FAILED' : 'All passed'} in ${Math.round((Date.now() - started) / 1000)} s.`);
process.exit(failures.length ? 1 : 0);
