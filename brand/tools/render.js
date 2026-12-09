// Render an SVG or HTML file to PNG with Chromium.
// usage: node render.js <in.svg|in.html> <out.png> <width> <height> [deviceScaleFactor=1] [--transparent] [--full]
const path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/node-tools/node_modules/playwright'); }
(async () => {
  const [src, out, w, h, scale] = process.argv.slice(2).filter(a => !a.startsWith('--'));
  const flags = process.argv.filter(a => a.startsWith('--'));
  const browser = await pw.chromium.launch();
  const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(scale || 1) });
  const url = 'file://' + path.resolve(src);
  if (src.endsWith('.svg')) {
    const data = require('fs').readFileSync(src).toString('base64');
    await page.setContent(`<body style="margin:0;background:transparent"><img src="data:image/svg+xml;base64,${data}" style="display:block;width:${w}px;height:${h}px"></body>`);
  } else { await page.goto(url); }
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: out, fullPage: flags.includes('--full'), omitBackground: flags.includes('--transparent') });
  await browser.close();
})();
