// Photos: how large is each one really drawn? For every page that holds a photo, at five screen
// sizes, with motion on and switched off, this prints each photo's box and the width its file is
// scaled to inside that box (object-fit: cover can draw the file wider than the box). The widths
// in tools/make-images.mjs and the `sizes` attributes in the pages were written from this table.
//
//   npm run build && node tools/images-measure.mjs [--json]
import { chromium, start, openPage, PHOTO_PAGES, SCREENS } from './images-lib.mjs';

const json = process.argv.includes('--json');
const { base, stop } = await start(4670 + Math.floor(Math.random() * 30));
const browser = await chromium.launch();
const rows = [];
for (const pg of PHOTO_PAGES) for (const [w, h] of SCREENS) for (const mode of ['on', 'off']) {
  const { page, ctx } = await openPage(browser, base, pg, { w, h, mode });
  const found = await page.evaluate(() => [...document.querySelectorAll('img')].filter((i) => /\.jpg$/.test(i.getAttribute('src'))).map((i) => {
    const nw = +i.getAttribute('width'), nh = +i.getAttribute('height');
    const bw = i.offsetWidth, bh = i.offsetHeight;                 // layout box, unaffected by transforms
    const cover = Math.max(bw / nw, bh / nh);                      // every photo here is object-fit: cover
    return { file: i.getAttribute('src').split('/').pop(), where: (i.closest('[class]:not(img)') || i).className.split(' ')[0], box: [bw, bh], drawn: Math.round(nw * cover * 10) / 10, natural: nw, current: i.currentSrc.split('/').slice(-2).join('/') };
  }));
  for (const f of found) rows.push({ page: pg.name, screen: w + 'x' + h, mode, ...f });
  await ctx.close();
}
await browser.close(); stop();
if (json) console.log(JSON.stringify(rows));
else for (const r of rows) console.log([r.page.padEnd(5), r.screen.padEnd(9), r.mode.padEnd(3), r.file.padEnd(26), r.where.padEnd(16), ('box ' + r.box.join('x')).padEnd(13), ('drawn ' + r.drawn).padEnd(13), 'file ' + r.natural, r.current].join('  '));
