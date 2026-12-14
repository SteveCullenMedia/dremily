/* Shared by the Pages Functions. Files in a folder that starts with "_" are not routes. */

/* ---- what may be counted (anything else is ignored) ---- */
export const EVENTS = ['view', 'consult', 'email', 'phone', 'portal', 'getstarted', 'map', 'linkedin', 'outbound', 'est_open', 'est_start', 'est_result'];
export const PAGES = ['/', '/fees/', '/about/', '/media/', '/services/', '/contact/', '/privacy-practices/', '/privacy/', '/accessibility/', '/404'];
export const PLACEMENTS = ['header', 'menu', 'hero', 'contact-bar', 'get-started', 'estimator', 'closing', 'footer', 'body'];

/* ---- the day, in Eastern time ---- */
const dayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' });
export function easternDay(date = new Date()) { return dayFmt.format(date); }
export function addDays(day, n) {
  const d = new Date(day + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/* ---- a bare domain: lower case, no "www.", nothing but letters, digits, dots and hyphens ---- */
export function cleanDomain(value) {
  if (typeof value !== 'string') return '';
  const d = value.trim().toLowerCase().replace(/^www\./, '');
  if (d.length < 4 || d.length > 60) return '';
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d)) return '';
  if (/^[0-9.]+$/.test(d)) return '';   // an IP address is not a site name
  return d;
}

/* ---- phone, tablet or computer. The user-agent is read here and never stored. ---- */
export function deviceType(ua) {
  if (/iPad|Tablet|PlayBook|Silk|Kindle|Android(?!.*Mobile)/i.test(ua)) return 'tablet';
  if (/Mobi|iPhone|iPod|Android|Windows Phone/i.test(ua)) return 'phone';
  return 'computer';
}
const BOT = /bot\b|bot[\/;) _-]|crawl|spider|slurp|headless|lighthouse|pagespeed|pingdom|uptime|monitor|preview|scrape|fetch|curl|wget|python|httpclient|okhttp|axios|node|go-http|java\/|libwww|phantom|selenium|playwright|puppeteer|facebookexternalhit|whatsapp|embedly|quora|pinterest|bingpreview|google-|googleother|chrome-lighthouse|gptbot|claude|anthropic|perplexity|ccbot|bytespider|ahrefs|semrush|mj12|dotbot|yandex|baiduspider|duckduckbot|applebot|archive\.org|ia_archiver/i;
export function isBot(ua) { return !ua || ua.length < 20 || ua.length > 600 || !/^Mozilla\/\d/.test(ua) || BOT.test(ua); }

/* ---- HTTP Basic Auth for the statistics page and its data. Fails closed. ---- */
const PRIVATE = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow, noarchive', 'Referrer-Policy': 'no-referrer' };
export function privateHeaders(extra) { return Object.assign({}, PRIVATE, extra || {}); }
function plain(status, text, extra) {
  return new Response(text + '\n', { status, headers: privateHeaders(Object.assign({ 'Content-Type': 'text/plain; charset=utf-8' }, extra)) });
}
async function digest(text) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
}
/** Returns null when the request carries the right password, otherwise the response to send. */
export async function refuse(request, env) {
  const secret = env && typeof env.STATS_PASSWORD === 'string' ? env.STATS_PASSWORD : '';
  if (!secret) return plain(503, 'The statistics page is not set up: no password has been set.');
  const ask = () => plain(401, 'A password is needed.', { 'WWW-Authenticate': 'Basic realm="Dr. Emily site statistics", charset="UTF-8"' });
  const header = request.headers.get('Authorization') || '';
  if (!/^Basic\s+/i.test(header)) return ask();
  let given = '';
  try {
    const raw = atob(header.replace(/^Basic\s+/i, '').trim());
    const text = new TextDecoder().decode(Uint8Array.from(raw, (c) => c.charCodeAt(0)));
    given = text.slice(text.indexOf(':') + 1);   // any user name is accepted; only the password matters
    if (text.indexOf(':') < 0) return ask();
  } catch (e) { return ask(); }
  // compare digests in constant time, so the answer's timing says nothing about the password
  const a = await digest(given), b = await digest(secret);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0 ? null : ask();
}
