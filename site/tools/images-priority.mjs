// Photos: does fetchpriority="high" on a page's first-screen photo help? The page is loaded on a
// throttled connection (about 1.6 Mbit/s down, 150 ms latency, nothing cached) as built, and again
// with fetchpriority="high" added to (or removed from) the first photo, three times each. Printed:
// when that photo finished arriving, and when the largest thing on the first screen was painted.
// The test server speaks HTTP/1.1; Cloudflare speaks HTTP/2 and 3, where priorities are honoured
// on one connection, so treat this as an indication only.
//
//   npm run build && node tools/images-priority.mjs
import { chromium, start, PHOTO_PAGES, isPhoto } from './images-lib.mjs';
const { base, stop } = await start(4560 + Math.floor(Math.random() * 30));
const browser = await chromium.launch();
const median = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
for (const pg of PHOTO_PAGES) for (const [w, h, dpr] of [[390, 844, 3], [1440, 900, 1]]) for (const high of [false, true]) {
  const photo = [], lcp = [], what = new Set();
  for (let run = 0; run < 3; run++) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: w < 600, hasTouch: w < 600 });
    const page = await ctx.newPage();
    await page.route((u) => u.pathname === pg.path, async (route) => {
      const response = await route.fetch(); let n = 0;
      const body = (await response.text()).replace(/<img\b[^>]*src="\/img\/[^"]+\.jpg"[^>]*>/g, (tag) => (n++ ? tag : tag.replace(/\sfetchpriority="[^"]*"/, '').replace('<img ', high ? '<img fetchpriority="high" ' : '<img ')));
      await route.fulfill({ response, body });
    });
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
    await page.addInitScript(() => { window.__lcp = null; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = { t: e.startTime, el: e.element ? e.element.tagName + '.' + (e.element.className || e.element.parentElement.className) : '?' }; }).observe({ type: 'largest-contentful-paint', buffered: true }); });
    await page.goto(base + pg.path, { waitUntil: 'load', timeout: 90000 });
    await page.waitForTimeout(6000);
    const r = await page.evaluate((sel) => { const i = document.querySelector(sel), e = performance.getEntriesByName(i.currentSrc)[0]; return { photo: e ? e.responseEnd : null, lcp: window.__lcp }; }, isPhoto);
    photo.push(r.photo); if (r.lcp) { lcp.push(r.lcp.t); what.add(r.lcp.el); }
    await ctx.close();
  }
  console.log(`${pg.path.padEnd(8)} ${w}x${h}@${dpr}x  fetchpriority ${high ? 'high' : 'none'}:  first photo arrived ${Math.round(median(photo))} ms (${photo.map(Math.round).join(', ')});  largest paint ${Math.round(median(lcp))} ms  [${[...what].join(' | ')}]`);
}
await browser.close(); stop();
