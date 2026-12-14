// Shared by the check scripts.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { serve } from './serve.mjs';
const require = createRequire(import.meta.url);
export const { chromium } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));

export const OLD = 'http://127.0.0.1:4401', NEW = 'http://127.0.0.1:4402';
export const PAGES = [
  { name: 'home', view: 'home', path: '/' },
  { name: 'fees', view: 'fees', path: '/fees/' },
  { name: 'about', view: 'about-me', path: '/about/' },
  { name: 'media', view: 'media-contributions', path: '/media/' },
];
export const SIZES = [[1440, 900], [390, 800]];
export const MODES = ['on', 'off', 'reduced'];

export async function startServers() {
  const a = await serve(path.resolve(here, '../../concepts/v0-4-2'), 4401);
  const b = await serve(path.resolve(here, '../dist'), 4402, { pages: true });
  return () => { a.close(); b.close(); };
}

/** Open one page of one build in one mode; returns { page, ctx, errors }. `which` is 'old' or 'new'. */
export async function open(browser, which, pg, w, h, mode, { hash = '', wait = true } = {}) {
  const mobile = w < 600;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('requestfailed', (r) => errors.push('request failed: ' + r.url()));
  page.on('response', (r) => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  const url = which === 'old' ? OLD + '/index.html#' + (hash || pg.view) : NEW + pg.path + (hash ? '#' + hash : '');
  await page.goto(url, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  if (wait) {
    // the opening sequence on Home takes about three seconds
    await page.waitForFunction(() => !document.querySelector('.fxi') && !document.documentElement.classList.contains('fx-lock') && !document.documentElement.classList.contains('fx-intro'), null, { timeout: 15000 });
    await page.waitForTimeout(mode === 'on' ? 1800 : 500);
    if (mode === 'off') { await page.click('#fx-toggle'); await page.waitForTimeout(700); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(400); }   // the switch is in the footer here and in the bar above the header in 0.4.2: start both from the top
    await page.mouse.move(2, 2);   // park the pointer where it hovers over nothing in either build
  }
  return { page, ctx, errors };
}

/** Scroll from top to bottom the way a reader would, so entry effects fire, then return to `end`. */
export async function readThrough(page, h, end = 0) {
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += Math.round(h * 0.6)) { await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(140); }
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(500);
  await page.evaluate((v) => scrollTo(0, v), end); await page.waitForTimeout(700);
}
