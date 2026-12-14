// Shared by the photo checks (tools/images-*.mjs). Unlike lib.mjs these take their own port, so
// several can run at once, and they can open a page "with the originals": the same built page with
// the srcset and sizes attributes taken off every <img> on its way to the browser, which is exactly
// how the page was before the lighter copies existed.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { serve } from './serve.mjs';
const require = createRequire(import.meta.url);
export const { chromium } = require('playwright');
export const sharp = require('sharp');
const here = path.dirname(fileURLToPath(import.meta.url));

export const PHOTO_PAGES = [{ name: 'home', path: '/' }, { name: 'about', path: '/about/' }, { name: 'contact', path: '/contact/' }, { name: 'services', path: '/services/' }];
export const SCREENS = [[390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]];
export const isPhoto = 'img[src$=".jpg"]';

export async function start(port) {
  const server = await serve(path.resolve(here, '../dist'), port, { pages: true });
  return { base: 'http://127.0.0.1:' + port, stop: () => server.close() };
}

/** mode: 'on' (motion as a first visit gets it), 'off' (Motion effects switched off), 'reduced'. */
export async function openPage(browser, base, pg, { w, h, dpr = 1, mode = 'on', originals = false, settle = true } = {}) {
  const mobile = w < 600;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile, reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  const errors = [], responses = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('requestfailed', (r) => errors.push('request failed: ' + r.url()));
  page.on('response', (r) => { responses.push(r); if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  if (originals) await page.route((u) => u.pathname === pg.path, async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/<img\b[^>]*>/g, (tag) => tag.replace(/\s(?:srcset|sizes|fetchpriority)="[^"]*"/g, ''));
    await route.fulfill({ response, body });
  });
  await page.goto(base + pg.path, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  if (settle) {
    await page.waitForFunction(() => !document.querySelector('.fxi') && !document.documentElement.classList.contains('fx-lock') && !document.documentElement.classList.contains('fx-intro'), null, { timeout: 20000 });
    await page.waitForTimeout(mode === 'on' ? 2200 : 500);
    if (mode === 'off') { await page.click('#fx-toggle'); await page.waitForTimeout(700); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(400); }
    await page.mouse.move(2, 2);
  }
  return { page, ctx, errors, responses };
}

/** Structural similarity of two raw RGB buffers of the same size (luma, 8x8 windows every 4 px), and the mean colour difference. */
export { similarity } from './make-images.mjs';

export const raw = async (png) => { const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true }); return { data, w: info.width, h: info.height }; };

/**
 * Two pictures of the same photo, lined up to an eighth of a device pixel (searching up to one
 * pixel each way). Chromium can draw a JPEG a fraction of a pixel away from where it draws the
 * same picture from a file of another size: it decodes a JPEG at a reduced size (in eighths)
 * when it will be drawn small, and rounds that size to whole pixels. The files themselves are not
 * offset. Where an offset is found, each picture is moved half of it towards the other before
 * they are compared.
 */
export async function register(pngA, pngB) {
  const A = await raw(pngA), B = await raw(pngB);
  if (A.w !== B.w || A.h !== B.h) return null;
  const { w, h } = A;
  const moved = async (png, dx, dy) => (dx || dy ? (await sharp(png).removeAlpha().affine([1, 0, 0, 1], { idx: dx, idy: dy, interpolator: 'bicubic', background: '#808080' }).extract({ left: 0, top: 0, width: w, height: h }).raw().toBuffer()) : (await raw(png)).data);
  const cost = async (dx, dy) => { const b = await moved(pngB, dx, dy); let e = 0; for (let y = 4; y < h - 4; y += 2) for (let x = 4; x < w - 4; x += 2) { const j = (y * w + x) * 3, d = A.data[j + 1] - b[j + 1]; e += d * d; } return e; };
  const steps = []; for (let v = -1; v <= 1; v += 0.125) steps.push(v);
  let dx = 0, dy = 0, best = await cost(0, 0);
  for (const v of steps) { if (!v) continue; const c = await cost(v, 0); if (c < best * 0.97) { best = c; dx = v; } }
  for (const v of steps) { if (!v) continue; const c = await cost(dx, v); if (c < best * 0.97) { best = c; dy = v; } }
  if (!dx && !dy) return { dx, dy, w, h, a: A.data, b: B.data };
  return { dx, dy, w, h, a: await moved(pngA, -dx / 2, -dy / 2), b: await moved(pngB, dx / 2, dy / 2) };
}

/** Run jobs a few at a time. */
export async function pool(jobs, n, fn) {
  const out = new Array(jobs.length); let next = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (next < jobs.length) { const i = next++; out[i] = await fn(jobs[i], i); } }));
  return out;
}
