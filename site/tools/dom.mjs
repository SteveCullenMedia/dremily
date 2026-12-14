// Check 1: the markup. With scripts off, each production page must carry the same elements,
// attributes and words as its view in the 0.4.2 preview. Addresses are compared after turning the
// production links back into the preview's "#id" form. Also compares header, footer and contact bar.
//
//   node tools/dom.mjs
import { chromium, startServers, OLD, NEW, PAGES } from './lib.mjs';

const stop = await startServers();
const browser = await chromium.launch();
const snap = async (url, sel) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(url);
  const out = {};
  for (const s of sel) out[s] = await page.$eval(s, (e) => e.outerHTML).catch(() => null);
  await ctx.close();
  return out;
};
const BACK = { '/': '#home', '/fees/': '#fees', '/about/': '#about-me', '/media/': '#media-contributions' };
const norm = (html, which) => {
  let t = html;
  if (which === 'new') {
    t = t.replace(/href="\/fees\/\?who=\w+#estimator"/g, 'href="#estimator"');
    t = t.replace(/href="(\/(?:fees\/|about\/|media\/)?)(#[^"]*)?"/g, (m, p, h) => 'href="' + (h || BACK[p]) + '"');
    t = t.replace(/src="\/img\//g, 'src="img/');
    t = t.replace(/ aria-current="page"/g, '');
    t = t.replace(/\s*<li><button type="button" class="fx-switch"[\s\S]*?<\/li>/, '');
  } else {
    t = t.replace(/ data-nav="[^"]*"/g, '').replace(/ data-title="[^"]*"/, '').replace(/(<div class="view" id="[\w-]+") hidden=""/, '$1');
  }
  return t.replace(/\s+/g, ' ').replace(/> </g, '><').trim();
};
let bad = 0;
const shell = ['header.header', 'footer.footer', 'aside.cbar', 'body > svg'];
const old = await snap(OLD + '/index.html', [...shell, ...PAGES.map((p) => '#' + p.view)]);
for (const pg of PAGES) {
  const now = await snap(NEW + pg.path, [...shell, '#' + pg.view]);
  for (const s of [...shell, '#' + pg.view]) {
    const a = norm(old[s], 'old'), b = norm(now[s], 'new');
    if (a === b) { console.log('same     ', pg.name.padEnd(6), s, '(' + a.length + ' characters)'); continue; }
    bad++;
    let i = 0; while (a[i] === b[i]) i++;
    console.log('DIFFERENT', pg.name.padEnd(6), s, '\n   0.4.2: …' + a.slice(Math.max(0, i - 80), i + 120) + '\n   now:   …' + b.slice(Math.max(0, i - 80), i + 120));
  }
}
await browser.close(); stop();
console.log(bad ? bad + ' difference(s)' : 'Markup: every page matches 0.4.2.');
process.exit(bad ? 1 : 0);
