// Check 2: computed layout. For every page, at 1440x900 and 390x800, with motion on, switched off
// and under prefers-reduced-motion, every element of the production page is measured against the
// same element of the 0.4.2 preview: position and size of its layout box (unaffected by transforms,
// so it is meaningful while things are moving) and, with motion off or reduced, its painted box too.
// The preview's review bar sits above everything, so its height is taken off the preview's
// vertical positions. The footer's legal row gained the Motion effects switch; that row and
// whatever follows it are reported separately.
//
//   node tools/layout.mjs [page] [width] [mode]
import { chromium, startServers, open, readThrough, PAGES, SIZES, MODES } from './lib.mjs';

const [onlyPage, onlyW, onlyMode] = process.argv.slice(2);
const stop = await startServers();
const browser = await chromium.launch();

const measure = (view) => {
  const bar = document.querySelector('.preview');
  const barH = bar ? bar.getBoundingClientRect().height : 0;   /* not a whole number of pixels at every width */
  const roots = ['header.header', '#' + view, 'footer.footer', 'aside.cbar'].map((s) => document.querySelector(s));
  const out = [];
  const fixedCache = new Map();
  const isFixed = (e) => { if (!e || e === document.body) return false; if (fixedCache.has(e)) return fixedCache.get(e); const v = getComputedStyle(e).position === 'fixed' || isFixed(e.parentElement); fixedCache.set(e, v); return v; };
  for (const root of roots) for (const e of [root, ...root.querySelectorAll('*')]) {
    if (e.closest('.fx-switch') || (e.tagName === 'LI' && e.querySelector(':scope > .fx-switch'))) continue;
    const cls = typeof e.className === 'string' ? e.className : e.className.baseVal;
    // decoration placed at random by the motion layer (drifting sprigs, motes): present in both, never in the same place twice
    // also the process line on Home, which site.js draws a little further every frame until it is complete
    const random = !!e.closest('.fx-leaf, .fx-leaves, .fx-motes, .fx-cur, #thread-rail');
    const cs = getComputedStyle(e);
    const rec = { sig: e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (cls ? '.' + cls.trim().split(/\s+/).filter((c) => !/^(is-|fx-in|ab-in|md-wait)/.test(c)).join('.') : ''), random, shown: e.getClientRects().length > 0, legal: !!e.closest('.footer__legal'), holdsLegal: e.matches('footer.footer, footer.footer > .wrap'), fixed: isFixed(e), vis: cs.visibility, op: +cs.opacity };
    if (e instanceof HTMLElement) {
      let x = 0, y = 0, n = e;
      while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      rec.box = [x, y - (rec.fixed ? 0 : barH), e.offsetWidth, e.offsetHeight];
    }
    const r = e.getBoundingClientRect();
    rec.rect = [r.left + scrollX, r.top + scrollY - (rec.fixed ? 0 : barH), r.width, r.height];
    rec.font = cs.fontFamily.split(',')[0] + ' ' + cs.fontSize + ' ' + cs.fontWeight + ' ' + cs.color + ' ' + cs.backgroundColor;
    out.push(rec);
  }
  return { barH, height: Math.round(document.documentElement.scrollHeight - barH), width: document.documentElement.scrollWidth, els: out, cls: document.documentElement.className };
};

let failed = 0;
for (const pg of PAGES) for (const [w, h] of SIZES) for (const mode of MODES) {
  if ((onlyPage && onlyPage !== pg.name) || (onlyW && +onlyW !== w) || (onlyMode && onlyMode !== mode)) continue;
  const res = {};
  for (const which of ['old', 'new']) {
    const { page, ctx, errors } = await open(browser, which, pg, w, h, mode);
    await readThrough(page, h, 0);
    res[which] = await page.evaluate(measure, pg.view);
    res[which].errors = errors;
    await ctx.close();
  }
  const a = res.old, b = res.new, tag = `${pg.name.padEnd(5)} ${w}x${h} ${mode.padEnd(7)}`;
  const diffs = []; let compared = 0, legal = 0, skipped = 0;
  if (a.els.length !== b.els.length) diffs.push(`element count ${a.els.length} -> ${b.els.length}`);
  const close = (p, q, tol) => p.every((v, i) => Math.abs(v - q[i]) <= tol);
  let footerGrew = 0;
  for (let i = 0; i < Math.min(a.els.length, b.els.length); i++) {
    const x = a.els[i], y = b.els[i];
    if (x.sig !== y.sig) { diffs.push(`#${i} ${x.sig} -> ${y.sig}`); if (diffs.length > 12) break; continue; }
    if (x.random) { skipped++; continue; }
    if (x.shown !== y.shown) { diffs.push(`${x.sig}: shown ${x.shown} -> ${y.shown}`); continue; }
    if (!x.shown) continue;
    if (x.legal) { legal++; continue; }
    compared++;
    const probs = [];
    // the footer and its wrapper contain the legal row: their height may follow it (reported in the summary line); position and width must not change
    if (x.holdsLegal) { if (x.sig.startsWith('footer')) footerGrew = y.box[3] - x.box[3]; x.box[3] = y.box[3]; x.rect[3] = y.rect[3]; }
    if (x.box && !close(x.box, y.box, 1.01))   /* layout boxes are whole pixels: allow the rounding of the review bar's height */
      probs.push(`layout box ${x.box.map((v) => Math.round(v * 10) / 10)} -> ${y.box.map((v) => Math.round(v * 10) / 10)}`);
    if (mode !== 'on' && !close(x.rect, y.rect, 0.6)) probs.push(`painted box ${x.rect.map((v) => Math.round(v * 10) / 10)} -> ${y.rect.map((v) => Math.round(v * 10) / 10)}`);
    if (mode !== 'on' && x.font !== y.font) probs.push(`type/colour ${x.font} -> ${y.font}`);
    if (mode !== 'on' && (x.vis !== y.vis || Math.abs(x.op - y.op) > 0.01)) probs.push(`visibility ${x.vis}/${x.op} -> ${y.vis}/${y.op}`);
    if (probs.length) diffs.push(x.sig.slice(0, 70) + ': ' + probs.join('; '));
  }
  const errs = [...a.errors.map((e) => '0.4.2: ' + e), ...b.errors.map((e) => 'now: ' + e)];
  const dh = b.height - a.height;
  const ok = !diffs.length && !b.errors.length && b.width === w;
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'DIFF'} ${tag} elements compared ${compared} (+${legal} in the footer legal row, ${skipped} drawn or placed at random); review bar ${Math.round(a.barH * 10) / 10}px; page height ${a.height} -> ${b.height} (${dh >= 0 ? '+' : ''}${dh}; footer ${footerGrew >= 0 ? '+' : ''}${footerGrew}); width ${b.width}; console errors ${b.errors.length}`);
  diffs.slice(0, 14).forEach((d) => console.log('       ' + d));
  if (diffs.length > 14) console.log(`       … and ${diffs.length - 14} more`);
  errs.slice(0, 5).forEach((e) => console.log('       ' + e));
}
await browser.close(); stop();
console.log(failed ? failed + ' combination(s) differ' : 'Layout: all combinations match 0.4.2.');
process.exit(failed ? 1 : 0);
