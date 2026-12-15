// Seasonal header themes: contrast of the menu's lettering against whatever a theme puts behind it.
//
//   node tools/seasons-contrast.mjs                 every theme (about 15 minutes)
//   node tools/seasons-contrast.mjs christmas       one theme, or several separated by commas
//   node tools/seasons-contrast.mjs --json FILE     also write the numbers to FILE
//   node tools/seasons-contrast.mjs --quick         a first look: every fourth width and a third of the steps (about 3 minutes)
//
// The lettering is hidden and the header's own strip photographed, so each pixel is exactly what would lie
// behind a letter. Every animation in the theme is stopped and stepped through its whole cycle in 60 steps,
// so each drifting item is seen at every point of its path, strongest moment included. The area measured is
// each piece of lettering's own box and 20 px either side of it, at widths 40 px apart, so an item that
// would line up with a word at some width in between is caught as well. Measured at the top of the page and,
// from 768 wide, in the compact (scrolled) header; and again with motion reduced, where the still versions show. WCAG 2.2 AA asks 4.5:1 for text of this size.
//
// What is measured: the cream menu items, "Client Portal" (a softer green), and the Menu button's word.
// "Get started" sits on its own solid cream button, so nothing behind it shows.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { serve } from './serve.mjs';
import { raw } from './images-lib.mjs';
import { loadRules, root } from './seasons-lib.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const jsonAt = args.indexOf('--json'); const jsonFile = jsonAt >= 0 ? args.splice(jsonAt, 2)[1] : null;
const quickAt = args.indexOf('--quick'); const quick = quickAt >= 0; if (quick) args.splice(quickAt, 1);
const { rules, on } = await loadRules();
if (!on) { console.log('The master switch is off: nothing to measure.'); process.exit(0); }
const only = args[0] ? args[0].split(',') : null;
const THEMES = ['none', ...rules.map((r) => r.id).filter((id) => !only || only.includes(id))];
const WIDTHS = []; for (let w = 320; w <= 2560; w += quick ? 160 : 40) WIDTHS.push(w); WIDTHS.push(390); if (quick) WIDTHS.push(1440); WIDTHS.sort((a, b) => a - b);
const STEPS = quick ? 20 : 60, MARGIN = 20, NEED = 4.5;
const PORT = 4413, ORIGIN = 'http://127.0.0.1:' + PORT;
const server = await serve(path.join(root, 'dist'), PORT, { pages: true });
const browser = await chromium.launch();

const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** One theme at one width and one header state: the lowest contrast found for each kind of lettering. */
async function measure(id, w, compact, still = false) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 700 }, deviceScaleFactor: 1, reducedMotion: still ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  await page.goto(ORIGIN + '/fees/?season=' + (id === 'none' ? 'off' : id), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500);
  if (compact) { await page.evaluate(() => scrollTo(0, 400)); await page.waitForTimeout(700); }
  // the lettering: where it is and what colour it is
  const targets = await page.evaluate(() => {
    const out = [];
    const add = (kind, el) => { const cs = getComputedStyle(el), r0 = el.getBoundingClientRect(); if (!r0.width || cs.visibility !== 'visible' || cs.display === 'none') return;
      const range = document.createRange(); range.selectNodeContents(el); const r = range.getBoundingClientRect(); if (!r.width) return;
      out.push({ kind, text: el.textContent.trim(), color: cs.color.match(/[\d.]+/g).slice(0, 3).map(Number), x: r.left, y: r.top, w: r.width, h: r.height }); };
    document.querySelectorAll('.nav__list a').forEach((a) => add('menu', a));
    const portal = document.querySelector('.nav__portal'); if (portal) add('portal', portal);
    const btn = document.querySelector('#menu-btn'); if (btn) add('button', btn);
    const bar = document.querySelector('.header__bar').getBoundingClientRect();
    return { list: out.filter((t) => t.y >= bar.top && t.y + t.h <= bar.bottom + 1), bar: { top: bar.top, bottom: bar.bottom } };
  });
  if (!targets.list.length) { await ctx.close(); return {}; }
  const top = Math.floor(Math.min(...targets.list.map((t) => t.y))), bottom = Math.ceil(Math.max(...targets.list.map((t) => t.y + t.h)));
  // hide everything in front of the layer; stop every animation of the theme so it can be stepped by hand
  await page.addStyleTag({ content: '.header__in { opacity: 0 !important; } .header__in, .header__in * { visibility: hidden !important; transition: none !important; }' });
  await page.waitForTimeout(60);
  await page.evaluate(() => { window.__anims = document.getAnimations().filter((a) => a.effect && a.effect.target && a.effect.target.closest('.header__bar')); window.__anims.forEach((a) => a.pause()); });
  const worst = {};
  for (let step = 0; step < (id === 'none' || still ? 1 : STEPS); step++) {
    await page.evaluate((p) => { for (const a of window.__anims) { const t = a.effect.getComputedTiming(); if (t.iterations === Infinity) a.currentTime = t.delay + (1 + p) * t.duration; else a.currentTime = t.endTime; } }, step / STEPS);
    const img = await raw(await page.screenshot({ clip: { x: 0, y: top, width: w, height: bottom - top } }));
    for (const t of targets.list) {
      const L = lum(...t.color), x0 = Math.max(0, Math.floor(t.x - MARGIN)), x1 = Math.min(w, Math.ceil(t.x + t.w + MARGIN)), y0 = Math.floor(t.y) - top, y1 = Math.min(img.h, Math.ceil(t.y + t.h) - top);
      let low = Infinity, at = null;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const j = (y * img.w + x) * 3, c = ratio(L, lum(img.data[j], img.data[j + 1], img.data[j + 2])); if (c < low) { low = c; at = [img.data[j], img.data[j + 1], img.data[j + 2]]; } }
      if (!worst[t.kind] || low < worst[t.kind].ratio) worst[t.kind] = { ratio: low, behind: 'rgb(' + at.join(',') + ')', text: t.text, step, width: w, compact, still };
    }
  }
  await ctx.close();
  return worst;
}

const results = {}; const jobs = [];
for (const id of THEMES) { results[id] = { top: {}, compact: {}, still: {} }; for (const w of WIDTHS) { jobs.push([id, w, false, false], [id, w, false, true]); if (w >= 768 && (w % 160 === 0 || w === 1440)) jobs.push([id, w, true, false], [id, w, true, true]); } }
console.log(`${THEMES.length - 1} themes, ${WIDTHS.length} widths (${WIDTHS[0]} to ${WIDTHS[WIDTHS.length - 1]}), ${STEPS} steps through each theme's motion`);
let done = 0; const total = jobs.length, started = Date.now();
await Promise.all(Array.from({ length: 4 }, async () => { for (;;) { const job = jobs.shift(); if (!job) return; const [id, w, compact, still] = job; const got = await measure(id, w, compact, still);
  for (const [kind, v] of Object.entries(got)) { const slot = results[id][still ? 'still' : compact ? 'compact' : 'top']; if (!slot[kind] || v.ratio < slot[kind].ratio) slot[kind] = v; }
  if (++done % 60 === 0) console.log(`  ${done} of ${total}, ${Math.round((Date.now() - started) / 1000)} s`); } }));
await browser.close(); server.close();

const f = (v) => v ? v.ratio.toFixed(2).padStart(5) + (v.ratio < NEED ? '!' : ' ') : '    - ';
console.log('\nLowest contrast found (to 1).  ! marks anything under 4.5');
console.log('               motion on, top of page            | motion on, compact header         | motion off or reduced (still), both');
console.log('theme          menu items  Client Portal  Menu button | menu items  Client Portal  Menu button | menu items  Client Portal  Menu button');
let low = 0;
for (const id of THEMES) { const t = results[id].top, c = results[id].compact, s = results[id].still;
  console.log(`${id.padEnd(14)} ${f(t.menu)}      ${f(t.portal)}         ${f(t.button)}      | ${f(c.menu)}      ${f(c.portal)}         ${f(c.button)}      | ${f(s.menu)}      ${f(s.portal)}         ${f(s.button)}`);
  for (const v of [...Object.values(t), ...Object.values(c), ...Object.values(s)]) if (v.ratio < NEED) { low++; console.log(`   under 4.5: "${v.text}" ${v.ratio.toFixed(2)} at ${v.width} wide${v.compact ? ', compact' : ''}${v.still ? ', still' : ''}, step ${v.step} of ${STEPS}, behind it ${v.behind}`); } }
if (jsonFile) fs.writeFileSync(jsonFile, JSON.stringify(results, null, 1));
console.log(`\n${low ? low + ' below 4.5:1' : 'Everything is at 4.5:1 or better'}. ${Math.round((Date.now() - started) / 1000)} s.`);
process.exit(low ? 1 : 0);
