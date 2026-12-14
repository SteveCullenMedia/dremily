// Check 5: the built site itself (dist/).
//   - links: every internal address and #anchor resolves; nothing is loaded from another site
//   - head: title, description, canonical, Open Graph, Twitter card, robots, JSON-LD on every page
//   - one <h1> per page, heading levels in order
//   - no sideways scrolling at 1440, 1024, 768 and 390
//   - nothing left invisible with motion on, off or reduced after the page has been read through
//   - page weight
//
//   node tools/audit.mjs
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { chromium, startServers, open, readThrough, PAGES, MODES, NEW } from './lib.mjs';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const stop = await startServers();
const browser = await chromium.launch();
let fails = 0;
const check = (ok, label, detail = '') => { console.log((ok ? '  ok   ' : '  FAIL ') + label + (detail ? (ok ? '  ' : ': ') + detail : '')); if (!ok) fails++; };
const ALL = [...PAGES, { name: '404', view: 'not-found', path: '/404.html' }];

// ---- links and anchors, from the built files
console.log('Links');
{
  const ctx = await browser.newContext({ javaScriptEnabled: false }); const page = await ctx.newPage();
  const ids = {}, links = [];
  for (const pg of ALL) {
    await page.goto(NEW + pg.path);
    const got = await page.evaluate(() => ({
      ids: [...document.querySelectorAll('[id]')].map((e) => [e.id, e.getClientRects().length > 0]),
      dup: [...document.querySelectorAll('[id]')].map((e) => e.id).filter((v, i, a) => a.indexOf(v) !== i),
      links: [...document.querySelectorAll('a[href]')].map((a) => ({ href: a.getAttribute('href'), shown: a.getClientRects().length > 0, text: a.textContent.trim().slice(0, 40) })),
      res: [...document.querySelectorAll('img[src], script[src], link[rel=stylesheet], link[rel~=icon], link[rel=apple-touch-icon], source[src], use')].map((e) => e.getAttribute('src') || e.getAttribute('href')),
      labelled: [...document.querySelectorAll('[aria-labelledby], [aria-controls], [aria-describedby], label[for]')].flatMap((e) => ['aria-labelledby', 'aria-controls', 'aria-describedby', 'for'].flatMap((a) => (e.getAttribute(a) || '').split(/\s+/).filter(Boolean))),
    }));
    ids[pg.path] = new Map(got.ids);
    check(got.dup.length === 0, `${pg.path} ids are unique`, got.dup.join(', '));
    const missing = got.labelled.filter((i) => !ids[pg.path].has(i));
    check(missing.length === 0, `${pg.path} aria references resolve`, missing.join(', '));
    for (const l of got.links) links.push({ from: pg.path, ...l });
    for (const r of got.res) {
      if (r.startsWith('#')) { if (!ids[pg.path].has(r.slice(1))) check(false, `${pg.path} symbol ${r}`); continue; }
      const u = new URL(r, NEW + pg.path);
      if (u.origin !== NEW) { check(false, `${pg.path} loads from another site`, r); continue; }
      if (!fs.existsSync(path.join(dist, u.pathname))) check(false, `${pg.path} missing file`, r);
    }
  }
  let internal = 0, external = new Set(), dead = [], hiddenTargets = new Set();
  for (const l of links) {
    if (/^(mailto:|tel:)/.test(l.href)) continue;
    const u = new URL(l.href, NEW + l.from);
    if (u.origin !== NEW) { external.add(u.origin + u.pathname); continue; }
    internal++;
    const target = u.pathname;
    if (!ids[target]) { dead.push(`${l.from}: ${l.href} (no such page)`); continue; }
    if (u.hash) {
      const id = decodeURIComponent(u.hash.slice(1));
      if (!ids[target].has(id)) dead.push(`${l.from}: ${l.href} (no such anchor)`);
      else if (!ids[target].get(id)) { if (l.shown) dead.push(`${l.from}: "${l.text}" -> ${l.href} (the target is hidden)`); else hiddenTargets.add(l.href); }
    }
  }
  check(dead.length === 0, `${internal} internal links and anchors resolve`, dead.join('; '));
  console.log('       hidden links to hidden (to-be-confirmed) sections, as in 0.4.2: ' + [...hiddenTargets].join(', '));
  console.log('       links out: ' + [...external].join(', '));
  await ctx.close();
}

// ---- head
console.log('Head');
for (const pg of ALL) {
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  const requests = []; page.on('request', (r) => requests.push(r.url()));
  await page.goto(NEW + pg.path, { waitUntil: 'load' }); await page.waitForTimeout(pg.name === 'home' ? 4500 : 1200);
  const h = await page.evaluate(() => { const m = (s) => { const e = document.querySelector(s); return e ? e.getAttribute('content') || e.getAttribute('href') : null; };
    let ld = null; try { ld = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent); } catch (e) {}
    return { title: document.title, desc: m('meta[name=description]'), canonical: m('link[rel=canonical]'), robots: m('meta[name=robots]'), ogt: m('meta[property="og:title"]'), ogd: m('meta[property="og:description"]'), ogu: m('meta[property="og:url"]'), ogi: m('meta[property="og:image"]'), tw: m('meta[name="twitter:card"]'), twi: m('meta[name="twitter:image"]'), icon: m('link[rel=icon]'), ld, lang: document.documentElement.lang }; });
  const is404 = pg.name === '404';
  check(h.title && h.desc && h.desc.length <= 220 && h.ogt === h.title && h.ogd === h.desc && h.tw && h.ogi && h.twi && h.icon && h.lang === 'en', `${pg.path} title, description, Open Graph, Twitter, icon`, `"${h.title}" / description ${h.desc.length} characters`);
  if (!is404) {
    check(h.canonical === 'https://www.dremilypsych.com' + pg.path && h.ogu === h.canonical, `${pg.path} canonical`, h.canonical);
    check(h.ld && h.ld['@type'] === 'MedicalBusiness' && h.ld.telephone === '+16142857511', `${pg.path} JSON-LD parses`);
  } else check(h.robots === 'noindex' && !h.canonical, '404 page is noindex with no canonical');
  const outside = requests.filter((u) => !u.startsWith(NEW) && !u.startsWith('data:'));
  check(outside.length === 0, `${pg.path} makes no request to any other site (${requests.length} requests)`, outside.join(', '));
  await ctx.close();
}
{
  const r = await fetch(NEW + '/nothing-here/'); const t = await r.text();
  check(r.status === 404 && /This page/.test(t), 'an unknown address gets the 404 page');
  for (const f of ['robots.txt', 'sitemap.xml', '_headers', '_redirects', 'img/favicon.svg', 'img/og-image.png']) check(fs.existsSync(path.join(dist, f)), 'dist/' + f);
  console.log('       robots.txt: ' + JSON.stringify(fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8')));
  console.log('       robots meta on /: ' + (/<meta name="robots" content="noindex">/.test(fs.readFileSync(path.join(dist, 'index.html'), 'utf8')) ? 'noindex' : 'none (indexable)'));
}

// ---- headings, overflow, invisibility
const UNSEEN = (view) => [...document.querySelectorAll('#' + view + ' :is(h1, h2, h3, p, li, img, a, figure), footer :is(p, a, li)')].filter((e) => {
  if (e.closest('[hidden], .only-tbc, .fx-only, [aria-hidden="true"], .vh, [inert]')) return false; const r = e.getBoundingClientRect(); if (!r.width) return false;
  let n = e; while (n && n !== document.body) { const c = getComputedStyle(n); if (+c.opacity < 0.05 || c.visibility === 'hidden') return true; n = n.parentElement; } return false;
}).map((e) => e.tagName + ' "' + e.textContent.trim().slice(0, 30) + '"');
console.log('Headings, sideways scrolling, nothing left invisible');
for (const pg of ALL) {
  for (const w of [1440, 1024, 768, 390]) for (const mode of MODES) {
    if (mode !== 'on' && w !== 1440 && w !== 390) continue;
    const h = w === 390 ? 800 : w === 768 ? 1024 : w === 1024 ? 768 : 900;
    const o = await open(browser, 'new', pg, w, h, mode);
    await readThrough(o.page, h, 0);
    const widths = [];
    let before = null;
    if (mode === 'on' && pg.name !== '404') { const q = await open(browser, 'old', pg, w, h, mode); await readThrough(q.page, h, 0); await q.page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await q.page.waitForTimeout(900); before = await q.page.evaluate(UNSEEN, pg.view); await q.ctx.close(); }
    const total = await o.page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < total; y += h * 2) { await o.page.evaluate((v) => scrollTo(0, v), y); await o.page.waitForTimeout(60); widths.push(await o.page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth)); }
    await o.page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await o.page.waitForTimeout(900);
    const info = await o.page.evaluate(() => {
      const shown = (e) => e.getClientRects().length > 0;
      const hs = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].filter(shown).map((e) => +e.tagName[1]);
      const jumps = hs.filter((l, i) => i && l > hs[i - 1] + 1).length;
      return { h1: document.querySelectorAll('h1').length, first: hs[0], jumps, order: hs.join('') };
    });
    info.unseen = await o.page.evaluate(UNSEEN, pg.view);
    // with motion on, Home's scroll-driven scenes show one thing at a time: what is hidden at the end must be exactly what 0.4.2 hides
    const expected = before || [];
    const ok = info.h1 === 1 && info.first === 1 && info.jumps === 0 && Math.max(...widths) <= 0 && JSON.stringify(info.unseen) === JSON.stringify(expected) && o.errors.length === 0;
    check(ok, `${pg.path.padEnd(10)} ${String(w).padStart(4)} ${mode.padEnd(7)} one h1, levels in order, no sideways scroll, nothing invisible${expected.length ? ' (bar the ' + expected.length + ' items 0.4.2 also holds back in its scroll scenes)' : ''}, no console errors`, ok ? '' : JSON.stringify({ h1: info.h1, jumps: info.jumps, order: info.order, overflow: Math.max(...widths), unseen: info.unseen.slice(0, 6), expected: expected.length, errors: o.errors.slice(0, 3) }));
    await o.ctx.close();
  }
}

// ---- weight
console.log('Page weight (first visit, everything the page loads; brotli is what Cloudflare sends for text)');
for (const pg of ALL) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }); const page = await ctx.newPage();
  const seen = new Set(); page.on('requestfinished', (r) => seen.add(new URL(r.url()).pathname));
  await page.goto(NEW + pg.path, { waitUntil: 'load' }); await page.waitForTimeout(pg.name === 'home' ? 4500 : 1000);
  await readThrough(page, 900, 0);
  const kinds = {}; let raw = 0, wire = 0;
  for (const p of seen) {
    let f = path.join(dist, p); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!fs.existsSync(f)) f = path.join(dist, '404.html');
    const buf = fs.readFileSync(f), ext = path.extname(f).slice(1);
    const kind = { html: 'HTML', css: 'CSS', js: 'scripts', woff2: 'fonts', jpg: 'photos', png: 'images', svg: 'images' }[ext] || ext;
    const sent = ['html', 'css', 'js', 'svg'].includes(ext) ? zlib.brotliCompressSync(buf).length : buf.length;
    kinds[kind] = kinds[kind] || [0, 0]; kinds[kind][0] += buf.length; kinds[kind][1] += sent; raw += buf.length; wire += sent;
  }
  const kb = (n) => (n / 1024).toFixed(0) + ' KB';
  console.log(`  ${pg.path.padEnd(10)} ${seen.size} files, ${kb(raw)} on disk, about ${kb(wire)} sent: ` + Object.entries(kinds).map(([k, [a, b]]) => `${k} ${kb(b)}`).join(', '));
  await ctx.close();
}
await browser.close(); stop();
console.log(fails ? fails + ' check(s) failed' : 'Audit: all checks passed.');
process.exit(fails ? 1 : 0);
