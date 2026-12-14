// Photos: no browser may be handed a file it cannot show. An <img srcset> has no fallback for a
// format a browser cannot decode, so every entry has to be a format every browser reads. This
// checks, on the built site:
//   1. every file in public/img/w/ is a JPEG (by its first bytes, not its name), and no built
//      page mentions a .webp or .avif file;
//   2. with every .webp and .avif request refused, as a browser without those formats would in
//      effect have it, each page read to the end still shows every photo, from image/jpeg
//      responses, and asks for no such file in the first place;
//   3. with srcset and sizes taken off (a browser too old for srcset), every photo still shows,
//      from its original in `src`.
//
//   npm run build && node tools/images-fallback.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, start, openPage, PHOTO_PAGES, isPhoto } from './images-lib.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
let failed = 0;
const say = (ok, text) => { if (!ok) failed++; console.log((ok ? '  ok   ' : '  FAIL ') + text); };

const dir = path.resolve(here, '../public/img/w');
const notJpeg = fs.readdirSync(dir).filter((f) => { const b = fs.readFileSync(path.join(dir, f)); return !(b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) || !/\.jpg$/.test(f); });
say(!notJpeg.length, `${fs.readdirSync(dir).length} files in public/img/w/, all JPEG` + (notJpeg.length ? ': not ' + notJpeg.join(', ') : ''));
const dist = path.resolve(here, '../dist'), mentions = [];
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (/\.(html|css|js)$/.test(f.name) && /\.(webp|avif)\b/.test(fs.readFileSync(p, 'utf8'))) mentions.push(path.relative(dist, p)); } })(dist);
say(!mentions.length, 'no built page, stylesheet or script mentions a .webp or .avif file' + (mentions.length ? ': ' + mentions.join(', ') : ''));

const { base, stop } = await start(4700 + Math.floor(Math.random() * 60));
const browser = await chromium.launch();
for (const pg of PHOTO_PAGES) for (const [w, h, dpr] of [[1440, 900, 1], [390, 844, 3]]) for (const variant of ['modern formats refused', 'no srcset']) {
  const { page, ctx, responses, errors } = await openPage(browser, base, pg, { w, h, dpr, mode: 'off', originals: variant === 'no srcset' });
  const asked = [];
  await ctx.route(/\.(webp|avif)(\?.*)?$/, (route) => { asked.push(route.request().url()); route.abort(); });
  await page.reload({ waitUntil: 'load' });   // Motion effects stays off across the reload, so the photos sit in the page's ordinary flow
  await page.waitForTimeout(1500);
  const n = await page.locator(isPhoto).count();
  for (let k = 0; k < n; k++) {
    await page.evaluate(([sel, i]) => document.querySelectorAll(sel)[i].scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }), [isPhoto, k]);
    await page.waitForFunction(([sel, i]) => document.querySelectorAll(sel)[i].complete, [isPhoto, k], { timeout: 15000 });
  }
  const state = await page.evaluate((sel) => [...document.querySelectorAll(sel)].map((i) => ({ src: i.currentSrc.split('/img/')[1], shown: i.complete && i.naturalWidth > 0 })), isPhoto);
  const types = new Set(); for (const r of responses) if (/\/img\/.*\.(jpe?g|webp|avif)$/.test(new URL(r.url()).pathname)) types.add(r.headers()['content-type']);
  const broken = state.filter((s) => !s.shown), copies = state.filter((s) => s.src.startsWith('w/')).length;
  say(!broken.length && !asked.length && [...types].every((t) => t === 'image/jpeg') && !errors.length && (variant !== 'no srcset' || copies === 0),
    `${pg.path.padEnd(11)} ${w}x${h}@${dpr}x, ${variant}: ${state.length - broken.length} of ${state.length} photos shown (${copies} from copies, ${state.length - copies} from originals), served as ${[...types].join(', ')}, ${asked.length} refused requests, ${errors.length} console errors` + (broken.length ? '; BROKEN: ' + broken.map((s) => s.src).join(', ') : ''));
  await ctx.close();
}
await browser.close(); stop();
console.log(failed ? `${failed} check(s) failed` : 'Every photo is shown from a JPEG in every case.');
process.exit(failed ? 1 : 0);
