// Screenshots and basic checks for one view of the preview build.
//
//   node tools/shots.js <view-id> <width> <height> <out-dir> [reduced|off]
//
// e.g.  node tools/shots.js about-me 1440 900 /tmp/shots
//       node tools/shots.js about-me 390 800 /tmp/shots reduced   (device asks for reduced motion)
//       node tools/shots.js about-me 1440 900 /tmp/shots off      (Motion effects switched off)
//
// Scrolls the view from top to bottom the way a reader would (so entry effects fire), saves one
// JPEG per screen, and prints: console errors, sideways overflow, and anything still invisible
// at the end. Chromium and Playwright are pre-installed in cloud sessions.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [view, w, h, out, mode] = process.argv.slice(2);
  if (!out) { console.error('usage: node tools/shots.js <view-id> <width> <height> <out-dir> [reduced|off]'); process.exit(1); }
  const mobile = +w < 600;
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage();
  const errs = []; p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '#' + view);
  await p.waitForTimeout(view === 'home' ? 5000 : 1500);
  if (mode === 'off') { await p.click('#fx-toggle'); await p.waitForTimeout(600); }
  const total = await p.evaluate(() => document.documentElement.scrollHeight);
  let i = 0;
  for (let y = 0; ; y += Math.round(+h * 0.8)) {
    const top = Math.min(y, total - +h);
    const from = await p.evaluate(() => scrollY);
    for (let k = 1; k <= 6; k++) { await p.evaluate(v => scrollTo(0, v), from + (top - from) * k / 6); await p.waitForTimeout(60); }
    await p.waitForTimeout(1100);
    await p.screenshot({ path: path.join(out, `${view}-${w}${mode ? '-' + mode : ''}-${String(i++).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 80 });
    if (top >= total - +h || i > 60) break;
  }
  const info = await p.evaluate((view) => {
    const v = document.getElementById(view);
    const unseen = [...v.querySelectorAll('h1, h2, h3, p, li, img, a, figure')].filter(e => { if (e.closest('[hidden], .only-tbc, .fx-only, [aria-hidden="true"]')) return false; const r = e.getBoundingClientRect(); if (!r.width) return false; let n = e; while (n && n !== v) { const c = getComputedStyle(n); if (+c.opacity < 0.05 || c.visibility === 'hidden') return true; n = n.parentElement; } return false; });
    return { shown: !v.hidden, title: document.title, scrollWidth: document.documentElement.scrollWidth, innerWidth, height: document.documentElement.scrollHeight, classes: document.documentElement.className, stillInvisible: unseen.slice(0, 8).map(e => e.tagName + '.' + (e.className.baseVal !== undefined ? e.className.baseVal : e.className) + ' "' + e.textContent.trim().slice(0, 30) + '"') };
  }, view);
  console.log(JSON.stringify(info, null, 1)); console.log('screens:', i, 'console errors:', errs.length, errs.slice(0, 5));
  await b.close();
})();
