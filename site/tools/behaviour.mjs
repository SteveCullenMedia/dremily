// Check 4: behaviour. Navigation, "Get started", arriving on a section from another page, the
// green sheet between pages, the Motion effects switch holding from page to page, Back, the
// estimator hand-off from Home, and the motion set pieces, each compared with what the 0.4.2
// preview does in the same situation. Runs at 1440x900 and 390x800 with motion on, off and reduced.
//
//   node tools/behaviour.mjs [width] [mode]
import { chromium, startServers, open, readThrough, PAGES, SIZES, MODES, OLD, NEW } from './lib.mjs';

const [onlyW, onlyMode] = process.argv.slice(2);
const stop = await startServers();
const browser = await chromium.launch();
let fails = 0, passes = 0;
const check = (ok, label, detail = '') => { if (ok) passes++; else { fails++; console.log('  FAIL ' + label + (detail ? ': ' + detail : '')); } };
const settle = async (page, mode) => {
  await page.waitForLoadState('load');
  await page.waitForFunction(() => !document.querySelector('.fxi') && !/fx-(lock|intro|arrive)/.test(document.documentElement.className) && !document.querySelector('.fx-wipe.is-in, .fx-wipe.is-out'), null, { timeout: 15000 });
  await page.waitForTimeout(mode === 'on' ? 1500 : 700);
};
// where an element sits on the screen. Positions are compared from the top of the screen: on a phone the header slides
// away after any jump down the page and comes back on the way up, so whether it is showing after a jump depends on
// where the jump started (in 0.4.2, on where the reader happened to be in the previous view).
const place = (page, id) => page.evaluate((id) => {
  const e = document.getElementById(id), bar = document.querySelector('.header__bar').getBoundingClientRect();
  const hidden = document.querySelector('.header').classList.contains('is-hidden');
  return e ? { top: Math.round(e.getBoundingClientRect().top), under: Math.round(e.getBoundingClientRect().top - (hidden ? 0 : bar.bottom)), focus: document.activeElement === e, path: location.pathname, hash: location.hash, y: Math.round(scrollY) } : null;
}, id);
const state = (page) => page.evaluate(() => ({ path: location.pathname + location.search, hash: location.hash, y: Math.round(scrollY), cls: document.documentElement.className.split(/\s+/).filter((c) => /^fx/.test(c)).sort().join(' '), current: [...document.querySelectorAll('.nav [aria-current="page"]')].map((a) => a.textContent.trim()), active: document.activeElement && (document.activeElement.id || document.activeElement.tagName), pressed: document.getElementById('fx-toggle').getAttribute('aria-pressed'), intro: !!document.querySelector('.fxi') }));
const clickNav = async (page, w, selector) => {
  // on a phone the header slides away on the way down; a reader brings it back by scrolling up a little
  if (await page.evaluate(() => document.querySelector('.header').classList.contains('is-hidden'))) { await page.mouse.wheel(0, -60); await page.waitForTimeout(600); }
  if (w < 1100 && !(await page.locator(selector).first().isVisible())) { await page.click('#menu-btn'); await page.waitForTimeout(350); }
  await page.locator(selector).first().click();
};

for (const [w, h] of SIZES) for (const mode of MODES) {
  if ((onlyW && +onlyW !== w) || (onlyMode && onlyMode !== mode)) continue;
  console.log(`${w}x${h} motion ${mode}`);
  const errors = [];

  // -- 1. arriving on a section by its address, fresh: same place under the header as in 0.4.2
  for (const [pg, id] of [[PAGES[0], 'services'], [PAGES[0], 'process'], [PAGES[0], 'get-started'], [PAGES[1], 'estimator'], [PAGES[1], 'evaluation-fees'], [PAGES[1], 'fees-faq'], [PAGES[2], 'about-a-little'], [PAGES[2], 'about-get-started'], [PAGES[3], 'md-research'], [PAGES[3], 'md-community']]) {
    const got = {};
    for (const which of ['old', 'new']) {
      const o = await open(browser, which, pg, w, h, mode === 'off' ? 'on' : mode, { hash: id });   // "off" is a click in the page, so it cannot apply to a fresh arrival in the preview
      await o.page.waitForTimeout(600);
      got[which] = await place(o.page, id); errors.push(...(which === 'new' ? o.errors : []));
      await o.ctx.close();
    }
    // measured from the top of the screen: on a phone, whether the header has slid away after the jump depended on load timing in 0.4.2
    check(got.new && Math.abs(got.new.top - got.old.top) <= 2 && got.new.top >= 0 && got.new.top < h / 2, `fresh ${pg.path}#${id} lands where 0.4.2 does`, `0.4.2 ${got.old.top}px from the top of the screen, now ${got.new && got.new.top}px`);
  }

  // -- 2. from every page: current-page mark, nav links, Get started
  for (const pg of PAGES) {
    const o = await open(browser, 'new', pg, w, h, mode); const page = o.page;
    let s = await state(page);
    const want = { home: [], fees: ['Fees'], about: ['About'], media: ['Media'] }[pg.name];
    check(JSON.stringify(s.current) === JSON.stringify(want), `${pg.name}: aria-current`, JSON.stringify(s.current));
    check(s.cls === (mode === 'on' ? 'fx fx-ready' : ''), `${pg.name}: motion classes`, s.cls);

    // Get started
    await clickNav(page, w, w >= 768 && w < 1100 ? '.header__cta' : '.nav__cta');
    await settle(page, mode);
    const own = pg.name === 'about' ? 'about-get-started' : 'get-started';
    let p = await place(page, own);
    check(p && p.path === (pg.name === 'about' ? '/about/' : '/'), `${pg.name}: Get started goes to ${pg.name === 'about' ? 'its own section' : "Home's section"}`, p && p.path + p.hash);
    // 0.4.2, same click from the same view
    const q = await open(browser, 'old', pg, w, h, mode);
    await clickNav(q.page, w, w >= 768 && w < 1100 ? '.header__cta' : '.nav__cta');
    await q.page.waitForTimeout(mode === 'on' ? 2600 : 900);
    const p0 = await place(q.page, own); await q.ctx.close();
    check(p && Math.abs(p.top - p0.top) <= 2, `${pg.name}: Get started lands where 0.4.2 does`, `0.4.2 ${p0.top}px from the top of the screen, now ${p && p.top}px`);
    // Known, accepted difference (NOTES.md): arriving on Home's section from another page, the browser moves keyboard focus
    // to the section, as it already did in 0.4.2 when the button was used on Home itself. 0.4.2 left focus on the button.
    const crossPage = pg.name === 'fees' || pg.name === 'media';
    check(p && (crossPage ? p.focus === true : p.focus === p0.focus), `${pg.name}: Get started focus ${crossPage ? 'moves to the section' : 'as 0.4.2'}`, `${p0.focus} -> ${p && p.focus}`);
    check((await page.evaluate(() => document.documentElement.classList.contains('menu-open'))) === false, `${pg.name}: menu closed after Get started`);
    check((await state(page)).intro === false, `${pg.name}: no opening sequence after an inside link`);

    // Services (a section of Home) from this page
    await page.goto(NEW + pg.path); await settle(page, mode);
    if (mode === 'off' && (await state(page)).pressed !== 'false') check(false, `${pg.name}: motion stays off after loading another page`);
    await clickNav(page, w, '.nav__list a[href="/#services"]'); await settle(page, mode);
    p = await place(page, 'services');
    const q2 = await open(browser, 'old', pg, w, h, mode);
    await clickNav(q2.page, w, '.nav__list a[href="#services"]'); await q2.page.waitForTimeout(mode === 'on' ? 2600 : 900);
    const p2 = await place(q2.page, 'services'); await q2.ctx.close();
    check(p && p.path === '/' && p.hash === '#services' && Math.abs(p.top - p2.top) <= 2, `${pg.name}: Services lands where 0.4.2 does`, `0.4.2 ${p2.top}px from the top, now ${p && p.top}px at ${p && p.path + p.hash}`);

    // Fees, About, Media: top of that page; and the page's own nav item goes to the top of the page without reloading
    for (const t of PAGES.slice(1)) {
      await clickNav(page, w, `.nav__list a[href="${t.path}"]`); await settle(page, mode);
      s = await state(page);
      check(s.path === t.path && s.y === 0 && !s.hash, `${pg.name}: nav to ${t.name} opens the top of ${t.path}`, JSON.stringify(s));
      check(s.cls === (mode === 'on' ? 'fx fx-ready' : ''), `${pg.name} -> ${t.name}: motion ${mode} holds`, s.cls + ' pressed=' + s.pressed);
    }
    await page.evaluate(() => { window.__same = true; scrollTo(0, 1500); }); await page.waitForTimeout(300);
    await clickNav(page, w, '.nav__list a[href="/media/"]'); await page.waitForTimeout(900);
    s = await state(page);
    check(s.y === 0 && s.active === 'main' && (await page.evaluate(() => window.__same === true)), `${pg.name}: the current page's own nav item scrolls to the top, no reload`, JSON.stringify(s));
    // logo: home
    await page.locator('.header__logo').click(); await settle(page, mode);
    s = await state(page);
    check(s.path === '/' && s.y === 0 && !s.intro, `${pg.name}: logo goes to the top of Home`, JSON.stringify(s));
    // Back returns to a page that is not covered by the sheet
    await page.goBack(); await page.waitForTimeout(1200);
    const covered = await page.evaluate(() => { const wv = document.querySelector('.fx-wipe'); const r = wv ? wv.getBoundingClientRect() : null; const cover = getComputedStyle(document.body, '::before'); return { wipe: !!r && r.top < innerHeight && r.bottom > 0 && getComputedStyle(wv).display !== 'none', before: cover.content !== 'none' && cover.position === 'fixed' && cover.display !== 'none', path: location.pathname }; });
    check(covered.path === '/media/' && !covered.wipe && !covered.before, `${pg.name}: Back shows the page, not the sheet`, JSON.stringify(covered));
    errors.push(...o.errors);
    await o.ctx.close();
  }

  // -- 3. the green sheet and the opening sequence (motion on only)
  {
    const o = await open(browser, 'new', PAGES[0], w, h, mode, { wait: false }); const page = o.page;
    await page.waitForTimeout(400);
    const intro = await page.evaluate(() => !!document.querySelector('.fxi'));
    // a fresh visit starts with motion on unless the device asks for reduced motion (the switch is used after arriving)
    check(intro === (mode !== 'reduced'), `fresh visit to Home ${mode !== 'reduced' ? 'plays' : 'does not play'} the opening sequence`, String(intro));
    await settle(page, mode);
    if (mode === 'off') { await page.click('#fx-toggle'); await page.waitForTimeout(500); }
    await clickNav(page, w, '.nav__list a[href="/fees/"]');
    await page.waitForTimeout(300);
    const rising = await page.evaluate(() => !!document.querySelector('.fx-wipe.is-in'));
    check(rising === (mode === 'on'), `the sheet ${mode === 'on' ? 'rises' : 'does not appear'} when leaving a page`, String(rising));
    await page.waitForURL('**/fees/');
    const arriving = await page.evaluate(() => document.documentElement.classList.contains('fx-arrive') || !!document.querySelector('.fx-wipe.is-in, .fx-wipe.is-out'));
    check(arriving === (mode === 'on'), `the next page ${mode === 'on' ? 'arrives under the sheet' : 'arrives plainly'}`, String(arriving));
    await settle(page, mode);
    const s = await state(page);
    check(!/arrive/.test(s.cls) && s.cls === (mode === 'on' ? 'fx fx-ready' : ''), 'the sheet lifts and motion state is right', s.cls);
    if (mode !== 'reduced') {
      // the switch: off holds on the next page, on again holds too
      if (mode === 'on') { await page.click('#fx-toggle'); await page.waitForTimeout(400); }
      await clickNav(page, w, '.nav__list a[href="/about/"]'); await settle(page, 'off');
      let t = await state(page);
      check(t.path === '/about/' && t.cls === '' && t.pressed === 'false', 'motion switched off holds on the next page', JSON.stringify(t));
      await page.click('#fx-toggle'); await page.waitForTimeout(500);
      await page.goto(NEW + '/media/'); await settle(page, 'on');
      t = await state(page);
      check(t.cls === 'fx fx-ready' && t.pressed === 'true', 'motion switched on again holds on the next page', JSON.stringify(t));
    } else {
      const t = await page.evaluate(() => { const b = document.getElementById('fx-toggle'); return { disabled: b.disabled, text: b.textContent.trim(), pressed: b.getAttribute('aria-pressed') }; });
      check(t.disabled && t.pressed === 'false' && /reduced motion/.test(t.text), 'reduced motion: the switch is off and says why', JSON.stringify(t));
    }
    // reload on Home plays the opening again; arriving from inside does not
    await page.goto(NEW + '/'); await page.waitForTimeout(300);
    errors.push(...o.errors);
    await o.ctx.close();
  }

  // -- 4. Home's "Who is the evaluation for?" cards open the estimator with question 1 answered
  for (const who of ['child', 'teen', 'self']) {
    const o = await open(browser, 'new', PAGES[0], w, h, mode); const page = o.page;
    await page.locator(`a[data-who="${who}"]`).scrollIntoViewIfNeeded(); await page.waitForTimeout(600);
    await page.locator(`a[data-who="${who}"]`).click(); await settle(page, mode); await page.waitForTimeout(400);
    const r = await page.evaluate(() => { const c = document.querySelector('input[name="who"]:checked'); return { url: location.pathname + location.search + location.hash, checked: c && c.value, focus: document.activeElement === c }; });
    const p = await place(page, 'estimator');
    const q = await open(browser, 'old', PAGES[0], w, h, mode);
    await q.page.locator(`a[data-who="${who}"]`).scrollIntoViewIfNeeded(); await q.page.waitForTimeout(600);
    await q.page.locator(`a[data-who="${who}"]`).click(); await q.page.waitForTimeout(mode === 'on' ? 2800 : 1000);
    const p0 = await place(q.page, 'estimator'); await q.ctx.close();
    check(r.url === '/fees/#estimator' && r.checked === who && r.focus, `"${who}" card opens the estimator with the answer chosen and focused`, JSON.stringify(r));
    check(Math.abs(p.top - p0.top) <= 2, `"${who}" card lands where 0.4.2 does`, `0.4.2 ${p0.top}px from the top, now ${p.top}px`);
    errors.push(...o.errors);
    await o.ctx.close();
  }
  check(errors.length === 0, 'no console errors, failed requests or blocked resources', errors.slice(0, 4).join(' | '));
}
await browser.close(); stop();
console.log(`${passes} checks passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
