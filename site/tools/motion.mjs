// Check 6: the motion set pieces, with motion on. Each scene is visited the way a reader would
// reach it, given time to play, and read back; the same visit is made to the 0.4.2 preview and the
// two readings must agree. A scene must also show signs of life here (letters split, a line
// drawn, a canvas whose picture changes, digits rolled into place), with no console errors.
//
//   node tools/motion.mjs
import { chromium, startServers, open, PAGES, SIZES } from './lib.mjs';

const stop = await startServers();
const browser = await chromium.launch();
let fails = 0;
const check = (ok, label, detail = '') => { console.log((ok ? '  ok   ' : '  FAIL ') + label + (detail ? (ok ? '  ' : ': ') + detail : '')); if (!ok) fails++; };

// scroll an element through the screen in steps, as reading would
// from: where the element's top starts (fraction of the screen height); to: where its bottom ends up
const through = async (page, sel, { from = 0.9, to = 0.35, steps = 16, pause = 260 } = {}) => {
  const box = await page.evaluate((s) => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); return { top: r.top + scrollY, h: r.height, vh: innerHeight }; }, sel);
  const y0 = box.top - box.vh * from, y1 = Math.max(box.top - box.vh * from, box.top + box.h - box.vh * to);
  for (let k = 0; k <= steps; k++) { await page.evaluate((v) => scrollTo(0, v), Math.max(0, y0 + (y1 - y0) * k / steps)); await page.waitForTimeout(pause); }
};
const rest = async (page, sel, frac = 0.3, ms = 2600) => { await page.evaluate(([s, f]) => { const e = document.querySelector(s); scrollTo(0, e.getBoundingClientRect().top + scrollY - innerHeight * f); }, [sel, frac]); await page.waitForTimeout(ms); };
const moving = (page, sel) => page.evaluate(async (s) => { const c = document.querySelector(s); if (!c || !c.getBoundingClientRect().width) return 'no canvas'; const a = c.toDataURL(); await new Promise((r) => setTimeout(r, 500)); return a !== c.toDataURL(); }, sel);
const count = (page, sel) => page.evaluate((s) => document.querySelectorAll(s).length, sel);
// the phone number as the rolled digits show it once they have stopped
const reel = (page, sel) => page.evaluate((s) => { const a = document.querySelector(s); if (!a) return null; const digits = [...a.querySelectorAll('.fx-d')]; return { digits: digits.length, shows: [...a.childNodes].map(function walk(n) { if (n.nodeType === 3) return n.nodeValue; if (n.classList && n.classList.contains('fx-d')) { const all = n.querySelectorAll('i'); return all[all.length - 1].textContent; } return [...n.childNodes].map(walk).join(''); }).join('').replace(/\s+/g, ''), settled: digits.every((d) => { const col = d.firstElementChild; const m = new DOMMatrixReadOnly(getComputedStyle(col).transform); const last = col.lastElementChild; return Math.abs(col.getBoundingClientRect().bottom - d.getBoundingClientRect().bottom) < 2 || Math.abs(last.getBoundingClientRect().top - d.getBoundingClientRect().top) < 2; }) }; }, sel);

const SCENES = {
  home: async (page) => {
    const r = {};
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(800);
    r['hero: headline split into letters'] = await count(page, '.hero .fxchars .fxc');
    r['hero: page ready, content shown'] = await page.evaluate(() => document.documentElement.classList.contains('fx-ready') && +getComputedStyle(document.querySelector('.hero__body > *')).opacity > 0.9);
    r['hero: line field moving'] = await moving(page, '.hero canvas.fx-field');
    // office tour: pinned, and it moves sideways as the page scrolls
    const xs = [];
    await page.evaluate(() => { const e = document.querySelector('#tour'); scrollTo(0, e.getBoundingClientRect().top + scrollY); }); await page.waitForTimeout(500);
    const span = await page.evaluate(() => document.querySelector('#tour').offsetHeight - innerHeight);
    const top = await page.evaluate(() => scrollY);
    for (let k = 0; k <= 10; k++) { await page.evaluate((v) => scrollTo(0, v), top + span * k / 10); await page.waitForTimeout(300); xs.push(await page.evaluate(() => Math.round(document.querySelector('#tour-track').getBoundingClientRect().left))); }
    r['office tour: frames'] = await count(page, '#tour .tour__f');
    r['office tour: track travels sideways (px)'] = xs[0] - xs[xs.length - 1];
    r['office tour: stays pinned while it travels'] = await page.evaluate(() => { const t = document.querySelector('#tour-track').getBoundingClientRect(); return t.top >= 0 && t.top < innerHeight; });
    await through(page, '#process', { steps: 26, pause: 330, to: 0.3 }); await page.waitForTimeout(2500);
    r['process: steps reached'] = await count(page, '#process .step.is-reached');
    r['process: of steps'] = await count(page, '#process .step');
    r['process: line drawn to the sprig'] = await page.evaluate(() => document.querySelector('#thread').classList.contains('is-done'));
    await rest(page, '#get-started', 0.25, 2200);
    r['get started: fork drawn'] = await count(page, '#get-started .gs__fork path');
    await rest(page, '#contact', 0.6, 600); await rest(page, '#contact .closing__tel', 0.5, 3600);
    r['closing: lines moving'] = await moving(page, '#contact canvas.fx-field');
    r['closing: phone number'] = JSON.stringify(await reel(page, '#contact .closing__tel'));
    return r;
  },
  fees: async (page) => {
    const r = {};
    r['opening: heading split into words'] = await count(page, '.fhero .fxw');
    await through(page, '#evaluation-fees', { steps: 10 });
    r['entries arrived'] = await count(page, '#fees .rv.is-in');
    await rest(page, '#fees-contact', 0.6, 600); await rest(page, '#fees-contact .closing__tel', 0.5, 3600);
    r['closing: lines moving'] = await moving(page, '#fees-contact canvas.fx-field');
    r['closing: phone number'] = JSON.stringify(await reel(page, '#fees-contact .closing__tel'));
    return r;
  },
  about: async (page) => {
    const r = {};
    r['welcome: portrait uncovered'] = await count(page, '.ab-hi__portrait.ab-in');
    r['welcome: drifting sprigs'] = await count(page, '.ab-hi .fx-leaf');
    await through(page, '#ab-roots', { from: 1, to: 0.2, steps: 14, pause: 280 }); await rest(page, '#ab-roots', 0.2, 1200);
    r['deep roots: grown (0 to 1)'] = await page.evaluate(() => document.querySelector('#ab-roots').style.getPropertyValue('--p'));
    r['deep roots: root lines'] = await count(page, '#ab-roots path, .ab-roots path');
    await through(page, '#ab-stem', { from: 1, to: 0.4, steps: 14, pause: 280 }); await rest(page, '#ab-stem', 0.4, 1200);
    r['sprig: stem grown (0 to 1)'] = await page.evaluate(() => document.querySelector('#ab-stem').style.getPropertyValue('--p'));
    r['sprig: watermark drifting'] = await page.evaluate(() => !!document.querySelector('.ab-end__sprig').style.translate);
    await rest(page, '#about-get-started', 0.25, 2200);
    r['get started: fork drawn'] = await count(page, '#about-get-started .gs__fork path');
    return r;
  },
  media: async (page) => {
    const r = {};
    r['opening: heading split into words'] = await count(page, '.md-open .fxw');
    r['pieces waiting off screen at first'] = await count(page, '#media-contributions .md-wait') > 0;
    for (const id of ['#md-media', '#md-speaking', '#md-research', '#md-community']) await through(page, id, { steps: 14, pause: 300, to: 0.2 });
    await page.waitForTimeout(800);
    r['pieces still waiting after reading'] = await count(page, '#media-contributions .md-wait');
    r['speaking: route line drawn (px)'] = await page.evaluate(() => Math.round([...document.querySelectorAll('#md-talks svg path')].reduce((n, p) => n + p.getTotalLength(), 0)));
    r['gallery wall: frames at depth'] = await page.evaluate(() => [...document.querySelectorAll('.md-fr')].filter((f) => f.style.translate || f.style.transform).length);
    await rest(page, '#md-speaking', 0.3, 900);
    r['section index showing'] = await page.evaluate(() => { const i = document.querySelector('#md-index'); return i ? i.classList.contains('is-on') || getComputedStyle(i).display === 'none' : null; });
    await rest(page, '#md-contact', 0.2, 2500);
    r['closing: lines moving'] = await moving(page, '#md-contact canvas.fx-field');
    return r;
  },
};
const ALIVE = {
  home: (r) => r['hero: headline split into letters'] > 20 && r['hero: page ready, content shown'] && r['hero: line field moving'] === true && r['office tour: frames'] === 8 && r['office tour: track travels sideways (px)'] > 800 && r['process: steps reached'] === r['process: of steps'] && r['process: line drawn to the sprig'] && r['closing: lines moving'] === true && /"shows":"614\.285\.7511","settled":true/.test(r['closing: phone number']),
  fees: (r) => r['opening: heading split into words'] > 0 && r['closing: lines moving'] === true && /"shows":"614\.285\.7511","settled":true/.test(r['closing: phone number']),
  about: (r) => r['welcome: portrait uncovered'] === 1 && +r['deep roots: grown (0 to 1)'] > 0.95 && +r['sprig: stem grown (0 to 1)'] > 0.9 && r['sprig: watermark drifting'],
  media: (r) => r['pieces waiting off screen at first'] && r['pieces still waiting after reading'] === 0 && r['speaking: route line drawn (px)'] > 200 && r['closing: lines moving'] === true,
};
for (const pg of PAGES) for (const [w, h] of SIZES) {
  const got = {};
  for (const which of ['old', 'new']) {
    const o = await open(browser, which, pg, w, h, 'on');
    got[which] = await SCENES[pg.name](o.page);
    got[which].errors = o.errors;
    await o.ctx.close();
  }
  const keys = Object.keys(got.new).filter((k) => k !== 'errors');
  const loose = (k) => /travels sideways|grown|entries arrived|route line drawn/.test(k);   // readings taken mid-flight: allow a little
  const diff = keys.filter((k) => loose(k) ? Math.abs(+got.old[k] - +got.new[k]) > Math.max(3, Math.abs(+got.old[k]) * 0.02) : String(got.old[k]) !== String(got.new[k]));
  check(diff.length === 0, `${pg.name} ${w}x${h}: every scene reads the same as 0.4.2`, diff.map((k) => `${k}: ${got.old[k]} -> ${got.new[k]}`).join('; '));
  check(ALIVE[pg.name](got.new), `${pg.name} ${w}x${h}: the scenes run`, keys.map((k) => `${k} = ${got.new[k]}`).join('; '));
  check(got.new.errors.length === 0, `${pg.name} ${w}x${h}: 0 console errors`, got.new.errors.slice(0, 3).join(' | '));
}
await browser.close(); stop();
console.log(fails ? fails + ' check(s) failed' : 'Motion: every set piece runs as in 0.4.2.');
process.exit(fails ? 1 : 0);
