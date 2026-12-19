/* GET /api/stats?range=1|7|30|90|365|all, or ?from=YYYY-MM-DD&to=YYYY-MM-DD : the totals the statistics page shows, as JSON.
   Private: HTTP Basic Auth with the STATS_PASSWORD secret; refuses when the secret is not set.
   (The page itself asks for the same data at /stats/data, which is this same function.) */
import { easternDay, addDays, refuse, privateHeaders } from '../_lib/shared.js';

const RANGES = [1, 7, 30, 90, 365];
const MAX_DAYS = 1100;
const isDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && addDays(v, 0) === v;                 // a real calendar day
const daysBetween = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 86400000);
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: privateHeaders({ 'Content-Type': 'application/json; charset=utf-8' }) });

export async function onRequestGet({ request, env }) {
  const no = await refuse(request, env);
  if (no) return no;
  if (!env.DB) return json(503, { error: 'no-database' });

  const params = new URL(request.url).searchParams;
  const today = easternDay();
  const bad = (message) => json(400, { error: 'range', message });
  let kind = 'preset', from, to = today, days;
  if (params.has('from') || params.has('to')) {
    // a custom range of whole days, in Eastern time
    kind = 'custom'; from = params.get('from') || ''; to = params.get('to') || '';
    if (!isDay(from) || !isDay(to)) return bad('Choose both dates.');
    if (from > to) return bad('The first date must not be after the last.');
    if (to > today) return bad('The last date cannot be in the future.');
    days = daysBetween(from, to) + 1;
    if (days > MAX_DAYS) return bad('Choose a range of up to ' + MAX_DAYS + ' days.');
  } else if (params.get('range') === 'all') {
    // every day since counting began
    kind = 'all';
    let first = null;
    try { first = ((await env.DB.prepare('SELECT MIN(day) AS first FROM counts').first()) || {}).first || null; } catch (e) { return json(500, { error: 'database' }); }
    from = first && first <= today ? first : today;
    days = daysBetween(from, today) + 1;
  } else {
    const asked = Number(params.get('range'));
    days = RANGES.includes(asked) ? asked : 30;
    from = addDays(today, -(days - 1));
  }
  const prevTo = addDays(from, -1), prevFrom = addDays(prevTo, -(days - 1));

  const q = (sql, ...args) => env.DB.prepare(sql).bind(...args);
  const VISITS = "FROM counts WHERE event = 'visit' AND day BETWEEN ?1 AND ?2";
  try {
    const out = await env.DB.batch([
      q('SELECT event, SUM(n) AS n FROM counts WHERE day BETWEEN ?1 AND ?2 GROUP BY event', from, to),
      q('SELECT event, SUM(n) AS n FROM counts WHERE day BETWEEN ?1 AND ?2 GROUP BY event', prevFrom, prevTo),
      q("SELECT day, SUM(CASE WHEN event = 'visit' THEN n ELSE 0 END) AS visits, SUM(CASE WHEN event = 'pageview' THEN n ELSE 0 END) AS pageviews FROM counts WHERE event IN ('visit', 'pageview') AND day BETWEEN ?1 AND ?2 GROUP BY day ORDER BY day", from, to),
      q("SELECT page, SUM(CASE WHEN event = 'pageview' THEN n ELSE 0 END) AS pageviews, SUM(CASE WHEN event = 'visit' THEN n ELSE 0 END) AS visits FROM counts WHERE event IN ('visit', 'pageview') AND day BETWEEN ?1 AND ?2 GROUP BY page ORDER BY pageviews DESC", from, to),
      q('SELECT ref, SUM(n) AS n ' + VISITS + ' GROUP BY ref ORDER BY n DESC LIMIT 40', from, to),
      q('SELECT country, SUM(n) AS n ' + VISITS + ' GROUP BY country ORDER BY n DESC LIMIT 40', from, to),
      q('SELECT region, SUM(n) AS n ' + VISITS + " AND country = 'US' GROUP BY region ORDER BY n DESC LIMIT 60", from, to),
      q('SELECT city, SUM(n) AS n ' + VISITS + " AND country = 'US' AND region = 'Ohio' GROUP BY city ORDER BY n DESC LIMIT 40", from, to),
      q('SELECT device, SUM(n) AS n ' + VISITS + ' GROUP BY device ORDER BY n DESC', from, to),
      q("SELECT event, placement, SUM(n) AS n FROM counts WHERE event NOT IN ('visit', 'pageview') AND day BETWEEN ?1 AND ?2 GROUP BY event, placement ORDER BY n DESC", from, to),
      q("SELECT target, SUM(n) AS n FROM counts WHERE event = 'outbound' AND day BETWEEN ?1 AND ?2 GROUP BY target ORDER BY n DESC LIMIT 40", from, to),
      q('SELECT MIN(day) AS first FROM counts'),
    ]);
    const rows = (i) => out[i].results || [];
    const totals = (i) => Object.fromEntries(rows(i).map((r) => [r.event, r.n]));
    return json(200, {
      range: { kind, days, from, to, today, prevFrom, prevTo },
      firstDay: (rows(11)[0] || {}).first || null,
      totals: totals(0), previous: totals(1),
      daily: rows(2), pages: rows(3), sources: rows(4),
      countries: rows(5), states: rows(6), ohioCities: rows(7), devices: rows(8),
      buttons: rows(9), outbound: rows(10),
    });
  } catch (e) {
    return json(500, { error: 'database' });
  }
}

export function onRequest() {
  return new Response(null, { status: 405, headers: privateHeaders({ Allow: 'GET' }) });
}
