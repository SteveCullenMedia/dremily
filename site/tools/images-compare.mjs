// Photos: is the page with the lighter copies the same picture as the page with the originals?
// For each page that holds a photo, at five screen sizes, at 1x and 2x pixel density (and 3x on the
// phone), with motion on and with motion off, every photo is photographed twice in place on the
// page: once with the originals (srcset and sizes taken off), once as built. The two pictures are
// compared in device pixels: structural similarity (1 = identical), the worst 1% of 8x8 windows,
// and the mean colour difference per channel (0-255 scale). Each photo is first nudged onto whole
// device pixels (see still() below), and the two pictures are lined up to an eighth of a device
// pixel before they are compared (see register() in images-lib.mjs); any offset found is printed. With --control the originals are
// photographed twice instead, which shows how much of any difference is the page itself moving.
// The pictures are saved in <out-dir> as ...-a.png (originals) and ...-b.png (copies) to look at.
//
//   npm run build && node tools/images-compare.mjs <out-dir> [--page=home] [--mode=off] [--screen=1440x900] [--dpr=2] [--control]
import fs from 'node:fs';
import path from 'node:path';
import { chromium, start, openPage, PHOTO_PAGES, SCREENS, isPhoto, similarity, register, pool } from './images-lib.mjs';

const args = process.argv.slice(2), out = args.find((a) => !a.startsWith('--'));
const opt = (k) => (args.find((a) => a.startsWith('--' + k + '=')) || '').split('=')[1];
if (!out) { console.error('usage: node tools/images-compare.mjs <out-dir> [--page=] [--mode=] [--screen=] [--dpr=] [--control]'); process.exit(1); }
const control = args.includes('--control');
fs.mkdirSync(out, { recursive: true });

const QUIET = 'header.header, aside.cbar, .fx-rail, .fx-leaf, .fx-leaves, .fx-motes, .fx-cur { visibility: hidden !important; }';
const loaded = (page, n) => page.waitForFunction(([sel, k]) => { const i = document.querySelectorAll(sel)[k]; return i.complete && i.naturalWidth > 0; }, [isPhoto, n], { timeout: 15000 });
const info = (page) => page.evaluate((sel) => [...document.querySelectorAll(sel)].map((i, n) => {
  const r = i.getBoundingClientRect(), p = i.parentElement.getBoundingClientRect(), track = i.closest('.tour__track');
  const x0 = Math.ceil(Math.max(r.left, p.left, 0)), y0 = Math.ceil(Math.max(r.top, p.top, 0)), x1 = Math.floor(Math.min(r.right, p.right, innerWidth)), y1 = Math.floor(Math.min(r.bottom, p.bottom, innerHeight));
  const nw = +i.getAttribute('width'), nh = +i.getAttribute('height');
  return { n, file: i.getAttribute('src').split('/').pop(), inTour: !!i.closest('.tour'), loaded: i.complete && i.naturalWidth > 0, current: i.currentSrc.split('/img/')[1], drawn: nw * Math.max(i.offsetWidth / nw, i.offsetHeight / nh),
    rect: [r.left, r.top, r.width, r.height], y: scrollY, left: track ? track.scrollLeft : 0,
    clip: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 }, seen: Math.max(0, x1 - x0) * Math.max(0, y1 - y0) / Math.max(1, Math.min(r.width, p.width) * Math.min(r.height, p.height)) };
}), isPhoto);
const apart = (p, q) => Math.max(...p.map((v, k) => Math.abs(v - q[k])));
/** Wait until photo n has stopped moving (entry effects slide things into place); returns its state. */
async function still(page, n, least) {
  await loaded(page, n); await page.waitForTimeout(least);
  let last = (await info(page))[n];
  for (let k = 0; k < 40; k++) { await page.waitForTimeout(200); const now = (await info(page))[n]; if (apart(now.rect, last.rect) < 0.01) break; last = now; }
  // Put the photo on whole device pixels (its frame is nudged by less than one). At a fractional
  // position Chromium draws a file of one size up to half a device pixel away from a file of
  // another size, which no one can see but which a pixel-by-pixel measure counts as a difference.
  await page.evaluate(([sel, k]) => { const i = document.querySelectorAll(sel)[k], f = i.parentElement, d = devicePixelRatio; f.style.translate = ''; const r = i.getBoundingClientRect(), fr = (v) => v * d - Math.round(v * d); f.style.translate = `${-fr(r.left) / d}px ${-fr(r.top) / d}px`; }, [isPhoto, n]);
  await page.waitForTimeout(150);
  return (await info(page))[n];
}
const place = (page, s) => page.evaluate(([sel, n, y, left]) => { const t = document.querySelectorAll(sel)[n].closest('.tour__track'); if (t && getComputedStyle(t).overflowX !== 'visible') t.scrollLeft = left; scrollTo({ top: y, behavior: 'instant' }); }, [isPhoto, s.n, s.y, s.left]);

/** Photograph every photo of one page. With a plan (from an earlier run) the same scroll positions and rectangles are used. */
async function photograph(browser, base, pg, cfg, originals, plan) {
  const { page, ctx, errors } = await openPage(browser, base, pg, { ...cfg, originals });
  await page.addStyleTag({ content: QUIET });
  const shots = [], least = cfg.mode === 'on' ? 1800 : 300;
  const take = async (item, extra) => { const png = await page.screenshot({ clip: item.clip }); shots.push({ ...item, ...extra, png }); };
  if (plan) {
    for (const s of plan) {
      let now;
      for (let k = 0; k < 6; k++) { await place(page, s); now = await still(page, s.n, k ? 500 : least); if (apart(now.rect, s.rect) < 0.01) break; }
      await take({ ...now, clip: s.clip }, { off: apart(now.rect, s.rect) });
    }
  } else {
    const all = await info(page);
    const pinned = cfg.mode === 'on' && all.some((i) => i.inTour);
    for (const i of all) {
      if (pinned && i.inTour) continue;
      await page.evaluate(([sel, n]) => document.querySelectorAll(sel)[n].scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }), [isPhoto, i.n]);
      await take(await still(page, i.n, least + 400));
    }
    if (pinned) {   // the office tour: the page scrolls down, the photos pass sideways; each is taken when it is whole
      const span = await page.evaluate(() => { const t = document.querySelector('.tour'), r = t.getBoundingClientRect(); return [r.top + scrollY, r.height - innerHeight]; });
      const done = new Set(), want = all.filter((i) => i.inTour).length;
      for (let k = 0; k <= 80 && done.size < want; k++) {
        await page.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), Math.round(span[0] + span[1] * k / 80)); await page.waitForTimeout(350);
        for (const i of await info(page)) if (i.inTour && !done.has(i.n) && i.seen > 0.985) { done.add(i.n); await take(await still(page, i.n, 900)); }
      }
    }
  }
  await ctx.close();
  return { shots, errors };
}

const jobs = [];
for (const pg of PHOTO_PAGES) for (const [w, h] of SCREENS) for (const dpr of w < 600 ? [1, 2, 3] : [1, 2]) for (const mode of opt('mode') ? [opt('mode')] : ['off', 'on']) {   // --mode=reduced for prefers-reduced-motion
  if ((opt('page') && opt('page') !== pg.name) || (opt('screen') && opt('screen') !== w + 'x' + h) || (opt('dpr') && +opt('dpr') !== dpr)) continue;
  jobs.push({ pg, cfg: { w, h, dpr, mode } });
}
const { base, stop } = await start(4420 + Math.floor(Math.random() * 60));
const browser = await chromium.launch();
const rows = [];
await pool(jobs, 3, async ({ pg, cfg }) => {
  const tag = `${pg.name}-${cfg.w}x${cfg.h}-${cfg.dpr}x-${cfg.mode}`;
  const a = await photograph(browser, base, pg, cfg, true, null);
  const b = await photograph(browser, base, pg, cfg, control, a.shots.map(({ n, y, left, clip, rect }) => ({ n, y, left, clip, rect })));
  for (let k = 0; k < a.shots.length; k++) {
    const x = a.shots[k], y = b.shots[k], reg = await register(x.png, y.png);
    const s = reg ? similarity(reg.a, reg.b, reg.w, reg.h) : { mean: 0, worst: 0, shift: [0, 0, 0] };
    const name = `${tag}-${String(x.n).padStart(2, '0')}-${x.file.replace('.jpg', '')}`;
    fs.writeFileSync(path.join(out, name + '-a.png'), x.png); fs.writeFileSync(path.join(out, name + '-b.png'), y.png);
    rows.push({ page: pg.name, ...cfg, n: x.n, file: x.file, drawn: Math.round(x.drawn), needs: Math.round(x.drawn * cfg.dpr), used: y.current, area: reg ? reg.w + 'x' + reg.h : 'sizes differ', offset: reg ? [reg.dx, reg.dy] : null, mean: +s.mean.toFixed(4), worst: +s.worst.toFixed(3), shift: s.shift.map((v) => +v.toFixed(2)), off: +y.off.toFixed(2), name });
  }
  const errs = [...a.errors, ...b.errors];
  console.error(`${tag}: ${a.shots.length} photos` + (errs.length ? '  CONSOLE ERRORS: ' + errs.slice(0, 3).join(' | ') : ''));
});
await browser.close(); stop();
rows.sort((p, q) => p.name.localeCompare(q.name));
fs.writeFileSync(path.join(out, control ? 'control.json' : 'compare.json'), JSON.stringify(rows, null, 1));
for (const r of rows) console.log([r.page.padEnd(5), (r.w + 'x' + r.h).padEnd(9), r.dpr + 'x', r.mode.padEnd(3), r.file.padEnd(26), ('needs ' + r.needs + 'px').padEnd(13), ('got ' + r.used).padEnd(38), 'similarity ' + r.mean.toFixed(4), 'worst 1% ' + r.worst.toFixed(3), 'colour ' + r.shift.join(' '), r.offset && (r.offset[0] || r.offset[1]) ? 'drawn ' + r.offset.join(', ') + ' px apart' : '', r.off >= 0.01 ? 'NOT ALIGNED: ' + r.off + 'px' : ''].join('  '));
const worst = rows.reduce((m, r) => Math.min(m, r.mean), 1);
console.log(`\n${rows.length} comparisons; lowest similarity ${worst.toFixed(4)}; largest colour difference ${Math.max(...rows.flatMap((r) => r.shift.map(Math.abs))).toFixed(2)} of 255`);
