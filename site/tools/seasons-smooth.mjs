// Seasonal header themes: smoothness with a theme running, and what each theme weighs.
//
//   node tools/seasons-smooth.mjs            every theme at 1440 and 390, at normal speed and with the processor slowed 4x
//   node tools/seasons-smooth.mjs easter     one theme
//
// For five seconds on the Fees page (which has no motion of its own at rest) the page's frames are counted and the
// main thread's working time is read from the browser. "No theme" is measured the same way, for comparison.
// The weights are of the files as built (dist/seasons), raw and compressed the way a server sends them.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { serve } from './serve.mjs';
import { loadRules, root } from './seasons-lib.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const { rules, on } = await loadRules();
if (!on) { console.log('The master switch is off: nothing to measure.'); process.exit(0); }
const only = process.argv[2] ? process.argv[2].split(',') : null;
const THEMES = ['none', ...rules.map((r) => r.id).filter((id) => !only || only.includes(id))];
const dist = path.join(root, 'dist'), PORT = 4414, ORIGIN = 'http://127.0.0.1:' + PORT, SECONDS = 5;
const server = await serve(dist, PORT, { pages: true });
const browser = await chromium.launch();

async function run(id, w, rate) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
  await page.goto(ORIGIN + '/fees/?season=' + (id === 'none' ? 'off' : id), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(3500);   // arrival effects over
  await cdp.send('Performance.enable'); if (rate > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  await page.waitForTimeout(500);
  const metrics = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
  const before = await metrics();
  const frames = await page.evaluate((ms) => new Promise((done) => { const gaps = []; let last = performance.now(); const start = last;
    const tick = (now) => { gaps.push(now - last); last = now; if (now - start < ms) requestAnimationFrame(tick); else done(gaps.slice(1)); }; requestAnimationFrame(tick); }), SECONDS * 1000);
  const after = await metrics();
  const moving = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.target && a.effect.target.closest('.header__bar')).length);
  await ctx.close();
  const total = frames.reduce((a, b) => a + b, 0), sorted = [...frames].sort((a, b) => a - b);
  return { fps: 1000 * frames.length / total, worst: sorted[sorted.length - 1], p95: sorted[Math.floor(sorted.length * .95)], late: frames.filter((g) => g > 25).length, n: frames.length,
    busy: 100 * (after.TaskDuration - before.TaskDuration) / SECONDS, moving };
}
console.log('Smoothness: frames per second | slowest frame (ms) | frames later than 25 ms | main thread busy (%) | things moving');
console.log('theme          width   normal speed                  processor slowed 4x');
const rows = {};
for (const id of THEMES) for (const w of [1440, 390]) {
  const a = await run(id, w, 1), b = await run(id, w, 4);
  rows[id + w] = { a, b };
  const f = (r) => `${r.fps.toFixed(1).padStart(5)} | ${r.worst.toFixed(0).padStart(3)} | ${String(r.late).padStart(3)} | ${r.busy.toFixed(1).padStart(5)}`;
  console.log(`${id.padEnd(14)} ${String(w).padStart(4)}   ${f(a)} | ${String(a.moving).padStart(3)}      ${f(b)}`);
}
await browser.close(); server.close();

const size = (buf) => ({ raw: buf.length, gzip: zlib.gzipSync(buf, { level: 9 }).length, br: zlib.brotliCompressSync(buf).length });
const files = fs.readdirSync(path.join(dist, 'seasons'));
const loader = size(fs.readFileSync(path.join(dist, 'seasons', files.find((f) => f.startsWith('season.')))));
const kb = (n) => (n / 1024).toFixed(1).padStart(5);
console.log('\nWeight as built (KB): raw | gzip | brotli');
console.log(`the script every page loads   ${kb(loader.raw)} | ${kb(loader.gzip)} | ${kb(loader.br)}    (${loader.raw} bytes, ${loader.gzip} gzipped)`);
console.log('theme           stylesheet               layer                    both');
let most = { gzip: 0 };
for (const r of rules) {
  const css = size(fs.readFileSync(path.join(dist, 'seasons', files.find((f) => f.startsWith(r.id + '.') && f.endsWith('.css'))))), js = size(fs.readFileSync(path.join(dist, 'seasons', files.find((f) => f.startsWith(r.id + '.') && f.endsWith('.js')))));
  const both = { raw: css.raw + js.raw, gzip: css.gzip + js.gzip, br: css.br + js.br }; if (both.gzip > most.gzip) most = { ...both, id: r.id };
  console.log(`${r.id.padEnd(14)} ${kb(css.raw)} | ${kb(css.gzip)} | ${kb(css.br)}    ${kb(js.raw)} | ${kb(js.gzip)} | ${kb(js.br)}    ${kb(both.raw)} | ${kb(both.gzip)} | ${kb(both.br)}`);
}
const tag = '<script src="/seasons/season.00000000.js"></script>'.length;
console.log(`\nA page out of season: the script (${loader.gzip} bytes gzipped, ${loader.raw} raw) and ${tag} bytes of tag in the page. Nothing else.`);
console.log(`A page in season: the same, plus that theme's stylesheet and layer (the heaviest, ${most.id}: ${kb(most.gzip).trim()} KB gzipped, ${kb(most.raw).trim()} KB raw). Kept by the browser after the first page.`);
