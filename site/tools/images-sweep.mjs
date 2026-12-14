// Photos: check the `sizes` attributes against the real layout. One page per mode is resized
// through 222 window sizes (320 to 2560 wide, short and tall), with motion on and off; at each, for every photo:
//   drawn  = the width the file is scaled to in CSS pixels (object-fit: cover included)
//   sizes  = what the `sizes` attribute tells the browser that width is
// The rule for this site is sizes = 1.3 x drawn: a copy with about a third more pixels than it is
// drawn at renders like the original does; one at almost exactly the drawn size looks a little
// softer (notes/photos.md). So `sizes` must never be smaller than 1.3 x drawn; how far it
// overshoots is printed so it can be kept tight. Run it after changing layout CSS or `sizes`.
//
//   npm run build && node tools/images-sweep.mjs [--json] [--page=contact]
import { chromium, start, openPage, PHOTO_PAGES } from './images-lib.mjs';

const WIDTHS = [320, 360, 375, 390, 414, 430, 480, 540, 600, 639, 640, 680, 703, 704, 720, 767, 768, 800, 820, 900, 959, 960, 1024, 1100, 1180, 1280, 1366, 1440, 1536, 1600, 1728, 1920, 2200, 2560];
const heights = (w) => (w < 600 ? [568, 667, 780, 844, 932] : [600, 720, 800, 900, 1080, 1200, 1440]);
const json = process.argv.includes('--json');
export const HEADROOM = 1.3;
const only = (process.argv.find((a) => a.startsWith('--page=')) || '').split('=')[1];
const { base, stop } = await start(4600 + Math.floor(Math.random() * 60));
const browser = await chromium.launch();
const rows = [];
for (const pg of PHOTO_PAGES) for (const mode of ['on', 'off']) {
  if (only && only !== pg.name) continue;
  const { page, ctx } = await openPage(browser, base, pg, { w: 1440, h: 900, mode });
  for (const w of WIDTHS) for (const h of heights(w)) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(120);
    const found = await page.evaluate(() => [...document.images].filter((i) => /\.jpg$/.test(i.getAttribute('src'))).map((i) => {
      const nw = +i.getAttribute('width'), nh = +i.getAttribute('height');
      const drawn = nw * Math.max(i.offsetWidth / nw, i.offsetHeight / nh);
      return { file: i.getAttribute('src').split('/').pop(), where: i.parentElement.className.split(' ')[0], drawn, sizes: i.getAttribute('sizes') };
    }));
    // the browser's own reading of each `sizes` value at this window size
    for (const f of found) {
      if (f.sizes) f.says = await page.evaluate((s) => { const el = document.createElement('img'); el.sizes = s; el.srcset = '/img/og-image.png 1200w';   /* 1200 px wide, so its natural width reads back as the sizes value */ el.style.cssText = 'position:absolute;visibility:hidden;max-width:none'; document.body.appendChild(el); return el.decode().then(() => { const v = el.offsetWidth; el.remove(); return v; }, () => { el.remove(); return null; }); }, f.sizes);
      rows.push({ page: pg.name, mode, w, h, file: f.file, where: f.where, drawn: Math.round(f.drawn * 10) / 10, says: f.says ?? null });
    }
  }
  await ctx.close();
}
await browser.close(); stop();
if (json) { console.log(JSON.stringify(rows)); process.exit(0); }
const by = new Map();
for (const r of rows) { const k = r.page + ' ' + r.file + ' (' + r.where + ')'; if (!by.has(k)) by.set(k, []); by.get(k).push(r); }
let bad = 0;
for (const [k, list] of by) {
  const drawn = list.map((r) => r.drawn);
  let line = k.padEnd(52) + ' drawn ' + Math.min(...drawn) + ' to ' + Math.max(...drawn) + ' px';
  if (list[0].says !== null) {
    const under = list.filter((r) => r.says < r.drawn * HEADROOM - 1);
    const over = list.map((r) => r.says / (r.drawn * HEADROOM));
    const sorted = over.slice().sort((a, b) => a - b);
    line += `; sizes below 1.3 x drawn at ${under.length} of ${list.length} window sizes; overshoot median ${sorted[sorted.length >> 1].toFixed(2)}x, worst ${Math.max(...over).toFixed(2)}x`;
    bad += under.length;
    for (const r of under.slice(0, 6)) line += `\n      ${r.w}x${r.h} ${r.mode}: drawn ${r.drawn}, sizes says ${r.says}`;
  } else line += '; no sizes attribute';
  console.log(line);
}
console.log(bad ? `\n${bad} cases where sizes is smaller than 1.3 x the width the photo is drawn at` : '\nsizes is at least 1.3 x the drawn width for every photo at every window size');
process.exit(bad ? 1 : 0);
