// Check 3: screenshots. For every page, size and mode the production page and the 0.4.2 view are
// photographed and compared pixel by pixel, section by section (tools/compare.py does the counting).
// The preview's review bar is hidden for the photograph, so that the only expected difference is
// the Motion effects switch in the footer's legal row.
//   motion off / reduced: one full-page picture each; these are still, so they should be identical.
//   motion on: one picture per screen at the same scroll positions. Things are moving (and some of it
//   is random), so these are for looking at side by side, and the numbers are a guide only.
//
//   node tools/shots.mjs <out-dir> [page] [width] [mode]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium, startServers, open, readThrough, PAGES, SIZES, MODES } from './lib.mjs';

const [out, onlyPage, onlyW, onlyMode] = process.argv.slice(2);
if (!out) { console.error('usage: node tools/shots.mjs <out-dir> [page] [width] [mode]'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const stop = await startServers();
const browser = await chromium.launch();
const jobs = [];
for (const pg of PAGES) for (const [w, h] of SIZES) for (const mode of MODES) {
  if ((onlyPage && onlyPage !== pg.name) || (onlyW && +onlyW !== w) || (onlyMode && onlyMode !== mode)) continue;
  const key = `${pg.name}-${w}-${mode}`;
  let sections = null;
  for (const which of ['old', 'new']) {
    const { page, ctx } = await open(browser, which, pg, w, h, mode);
    await page.addStyleTag({ content: '.preview { display: none !important; }' });
    await page.evaluate(() => window.dispatchEvent(new Event('resize')));
    await page.waitForTimeout(400);
    await readThrough(page, h, 0);
    await page.mouse.move(2, 2);
    if (mode === 'on') {
      const total = await page.evaluate(() => document.documentElement.scrollHeight);
      let i = 0;
      for (let y = 0; ; y += Math.round(h * 0.8)) {
        const top = Math.min(y, total - h);
        await page.evaluate((v) => scrollTo(0, v), top); await page.waitForTimeout(1300);
        await page.screenshot({ path: path.join(out, `${key}-${which}-${String(i++).padStart(2, '0')}.png`) });
        if (top >= total - h || i > 70) break;
      }
      sections = i;
    } else {
      await page.screenshot({ path: path.join(out, `${key}-${which}.png`), fullPage: true });
      if (which === 'new') sections = await page.evaluate((view) => {
        const list = [['header', document.querySelector('header.header')], ...[...document.querySelectorAll('#' + view + ' > section, #' + view + ' > :not(section)')].filter((e) => e.getClientRects().length).map((e, i) => [String(i + 1).padStart(2, '0') + ' ' + (e.id || e.className.split(' ')[0]), e]),
          ['footer above the legal row', null], ['footer legal row and below', null]];
        const legal = document.querySelector('.footer__legal').getBoundingClientRect(), f = document.querySelector('footer.footer').getBoundingClientRect();
        return list.map(([n, e]) => { const r = e ? e.getBoundingClientRect() : null; const top = r ? r.top : n.includes('above') ? f.top : legal.top, bottom = r ? r.bottom : n.includes('above') ? legal.top : f.bottom; return [n, Math.round(top + scrollY), Math.round(bottom + scrollY)]; });
      }, pg.view);
    }
    await ctx.close();
  }
  jobs.push({ key, mode, sections });
}
await browser.close(); stop();
fs.writeFileSync(path.join(out, 'jobs.json'), JSON.stringify(jobs));
const here = path.dirname(fileURLToPath(import.meta.url));
execFileSync('python3', [path.join(here, 'compare.py'), out], { stdio: 'inherit' });
