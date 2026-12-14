/* POST /api/m : the site's own anonymous counter. See notes/analytics.md.

   The small script on each page (src/scripts/measure.js) posts "this happened" here. This function
   adds one to a daily total and stores nothing else: no IP address, no user-agent, no identifier,
   no timestamp. Anything it does not recognise is ignored. It always answers 204 with no body, so
   the answer says nothing about what was or was not counted. */
import { EVENTS, PAGES, PLACEMENTS, easternDay, cleanDomain, deviceType, isBot } from '../_lib/shared.js';

const MAX_BYTES = 300;
const UPSERT = 'INSERT INTO counts (day, event, page, placement, target, ref, country, region, city, device, n) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, 1) ' +
  'ON CONFLICT (day, event, page, placement, target, ref, country, region, city, device) DO UPDATE SET n = n + 1';

const done = () => new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
const placeText = (v, max) => (typeof v === 'string' ? v.replace(/[^\p{L}\p{M} .'’-]/gu, '').trim().slice(0, max) : '');

export async function onRequestPost({ request, env }) {
  try {
    const h = request.headers;
    const url = new URL(request.url);

    // same origin only: the post must come from a page of this site
    let origin = '';
    try { origin = new URL(h.get('Origin') || '').host; } catch (e) {}
    if (!origin || origin !== url.host) return done();
    const site = h.get('Sec-Fetch-Site');
    if (site && site !== 'same-origin') return done();

    // browsers that ask not to be tracked are not counted (the script does not post for them either)
    if (h.get('Sec-GPC') === '1' || h.get('DNT') === '1') return done();

    const ua = h.get('User-Agent') || '';
    if (isBot(ua)) return done();

    // a tiny body, or nothing
    if (Number(h.get('Content-Length') || 0) > MAX_BYTES) return done();
    const text = await request.text();
    if (!text || text.length > MAX_BYTES) return done();
    let m;
    try { m = JSON.parse(text); } catch (e) { return done(); }
    if (!m || typeof m !== 'object' || Array.isArray(m)) return done();

    const event = m.e, page = m.p;
    if (!EVENTS.includes(event) || !PAGES.includes(page)) return done();
    if (!env || !env.DB) return done();

    const cf = request.cf || {};
    const country = typeof cf.country === 'string' && /^[A-Z]{2}$/.test(cf.country) ? cf.country : '';
    const region = placeText(cf.region, 60), city = placeText(cf.city, 60);
    const device = deviceType(ua);
    const day = easternDay();
    const row = (ev, placement, target, ref) => env.DB.prepare(UPSERT).bind(day, ev, page, placement, target, ref, country, region, city, device);

    if (event === 'view') {
      // a page view; the first one in a browser tab is also a visit, and only a visit keeps where it came from
      const rows = [row('pageview', '', '', '')];
      if (m.v === 1) {
        let ref = cleanDomain(m.r);
        if (!ref || ref === cleanDomain(url.hostname)) ref = 'direct';
        rows.push(row('visit', '', '', ref));
      }
      await env.DB.batch(rows);
      return done();
    }

    const estimator = event === 'est_start' || event === 'est_result';
    const placement = estimator ? 'estimator' : m.w;
    if (!PLACEMENTS.includes(placement)) return done();
    let target = '';
    if (event === 'outbound') { target = cleanDomain(m.t); if (!target) return done(); }
    await row(event, placement, target, '').run();
  } catch (e) { /* never an error page: counting must not be able to break anything */ }
  return done();
}

// Anything but POST: nothing to see.
export function onRequest() {
  return new Response(null, { status: 405, headers: { Allow: 'POST', 'Cache-Control': 'no-store' } });
}
