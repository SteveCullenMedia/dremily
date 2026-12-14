// Photos: the weight sent on a first visit, before and after. Each page that holds a photo is
// opened with nothing cached and read to the end so that every picture loads (the lazy ones too),
// on a phone (390x844 at 1x, 2x and 3x) and a desktop (1440x900 at 1x and 2x), once with the
// originals (srcset and sizes taken off) and once as built. Bytes are response bodies as the test
// server sends them, uncompressed, so text counts a little more than it will from Cloudflare;
// photographs are not compressed again in transit, so their figures are the real ones.
//
//   npm run build && node tools/images-weight.mjs [--files]
import { chromium, start, openPage, PHOTO_PAGES, isPhoto, pool } from './images-lib.mjs';

const CASES = [['phone', 390, 844, 1], ['phone', 390, 844, 2], ['phone', 390, 844, 3], ['desktop', 1440, 900, 1], ['desktop', 1440, 900, 2]];
const { base, stop } = await start(4500 + Math.floor(Math.random() * 60));
const browser = await chromium.launch();

async function visit(pg, w, h, dpr, originals) {
  const { page, ctx, responses, errors } = await openPage(browser, base, pg, { w, h, dpr, mode: 'on', originals });
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += Math.round(h * 0.4)) { await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(110); }
  const n = await page.locator(isPhoto).count();
  for (let k = 0; k < n; k++) {   // anything still not loaded (a photo far along the tour, say) is brought into view
    if (await page.evaluate(([sel, i]) => { const e = document.querySelectorAll(sel)[i]; return e.complete && e.naturalWidth > 0; }, [isPhoto, k])) continue;
    await page.evaluate(([sel, i]) => document.querySelectorAll(sel)[i].scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }), [isPhoto, k]);
    await page.waitForFunction(([sel, i]) => { const e = document.querySelectorAll(sel)[i]; return e.complete && e.naturalWidth > 0; }, [isPhoto, k], { timeout: 15000 });
  }
  await page.waitForTimeout(500);
  const files = await page.evaluate((sel) => [...document.querySelectorAll(sel)].map((i) => i.currentSrc.split('/img/')[1]), isPhoto);
  let photos = 0, other = 0, requests = 0; const sent = {};
  for (const r of responses) {
    let size = 0; try { size = (await r.body()).length; } catch { continue; }
    requests++;
    const name = new URL(r.url()).pathname;
    if (/\.(jpe?g|webp)$/.test(name)) { photos += size; sent[name.split('/img/')[1]] = size; } else other += size;
  }
  await ctx.close();
  return { photos, other, requests, files, sent, errors };
}

const jobs = [];
for (const pg of PHOTO_PAGES) for (const c of CASES) for (const originals of [true, false]) jobs.push({ pg, c, originals });
const res = await pool(jobs, 3, ({ pg, c, originals }) => visit(pg, c[1], c[2], c[3], originals));
await browser.close(); stop();
const kb = (v) => (v / 1024).toFixed(0).padStart(5) + ' KB';
console.log('| Page | Screen | Photos before | Photos after | Saved | Whole page before | Whole page after |');
console.log('| --- | --- | ---: | ---: | ---: | ---: | ---: |');
let errs = 0;
for (let k = 0; k < jobs.length; k += 2) {
  const { pg, c } = jobs[k], a = res[k], b = res[k + 1];
  errs += a.errors.length + b.errors.length;
  console.log(`| ${pg.path} | ${c[0]} ${c[1]}x${c[2]} at ${c[3]}x | ${kb(a.photos)} | ${kb(b.photos)} | ${kb(a.photos - b.photos)} (${Math.round(100 * (1 - b.photos / a.photos))}%) | ${kb(a.photos + a.other)} | ${kb(b.photos + b.other)} |`);
  if (process.argv.includes('--files')) for (const [f, size] of Object.entries(b.sent)) console.log(`|  |  |  | ${f} ${kb(size)} |  |  |  |`);
}
console.log(errs ? `\n${errs} console errors` : '\n0 console errors');
