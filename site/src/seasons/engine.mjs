/* Seasonal header themes: the date rules, the check of src/data/seasons.ts, and the small script
   that picks today's theme in the visitor's browser. Plain JavaScript with no imports, so the site
   build (src/seasons/files.ts) and the command-line tools (tools/seasons-*.mjs) share one copy.
   Guide: notes/seasons.md. */

const DAY = 864e5;
/** A calendar day as a whole number (days since 1 January 1970); month is 1 to 12. */
export const dayNumber = (y, m, d) => Date.UTC(y, m - 1, d) / DAY;
/** The reverse: { y, m, d, weekday } with weekday 0 for Sunday. */
export function fromDayNumber(n) { const t = new Date(n * DAY); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), weekday: t.getUTCDay() }; }
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export function say(n, { weekday = false } = {}) { const t = fromDayNumber(n); return (weekday ? WEEKDAYS[t.weekday] + ' ' : '') + t.d + ' ' + MONTHS[t.m - 1] + ' ' + t.y; }

/** Easter Sunday, by the anonymous Gregorian computus (Meeus, Jones, Butcher). */
export function easterSunday(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return dayNumber(y, Math.floor(n / 31), (n % 31) + 1);
}
/** The first `weekday` (0 Sunday to 6 Saturday) on or after the 1st of `month`, then `weeks` later. */
function nthWeekday(y, month, weekday, weeks) { const first = dayNumber(y, month, 1); return first + ((weekday - fromDayNumber(first).weekday + 7) % 7) + 7 * weeks; }

/* The holidays the config may name. `code` is how the browser script refers to each. */
export const HOLIDAYS = {
  'easter': { code: -1, label: 'Easter Sunday', on: (y) => easterSunday(y) },
  'memorial-day': { code: -2, label: 'Memorial Day', on: (y) => nthWeekday(y, 6, 1, -1) },       // last Monday of May: the Monday before June's first
  'labor-day': { code: -3, label: 'Labor Day', on: (y) => nthWeekday(y, 9, 1, 0) },               // first Monday of September
  'thanksgiving': { code: -4, label: 'Thanksgiving Day', on: (y) => nthWeekday(y, 11, 4, 3) },    // fourth Thursday of November
};
const byCode = (code) => Object.values(HOLIDAYS).find((h) => h.code === code);
/** An anchor is a fixed month-day written as a number (1204 for December 4) or a holiday's code. */
export function anchorDay(anchor, y) { return anchor > 0 ? dayNumber(y, Math.floor(anchor / 100), anchor % 100) : byCode(anchor).on(y); }

const LONGEST = 92;   // a window longer than about three months is taken to be a typing mistake
const YEARS = { from: 2026, to: 2040 };

/** Read the config and return the rules, or throw one Error that lists every problem found.
    `known` is the list of theme ids that have files in src/seasons/. */
export function compile(config, known, years = YEARS) {
  const problems = [], rules = [];
  const where = 'src/data/seasons.ts';
  if (typeof config.enabled !== 'boolean') problems.push('`enabled` must be true or false (it is ' + JSON.stringify(config.enabled) + ').');
  if (!Array.isArray(config.themes)) throw new Error(where + ': `themes` must be a list.');
  const monthDay = (v, what, label) => {
    const m = /^(\d\d)-(\d\d)$/.exec(String(v));
    const ok = m && +m[1] >= 1 && +m[1] <= 12 && +m[2] >= 1 && +m[2] <= [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][+m[1] - 1];
    if (!ok) { problems.push(`${label}: ${what} is ${JSON.stringify(v)}. Write a real month and day as 'MM-DD', for example '12-04' for December 4${v === '02-29' ? ' (February 29 is not in every year, so it cannot be used)' : ''}.`); return null; }
    return +m[1] * 100 + +m[2];
  };
  const holiday = (v, what, label) => {
    if (HOLIDAYS[v]) return HOLIDAYS[v].code;
    problems.push(`${label}: ${what} is ${JSON.stringify(v)}. The holidays it knows are ${Object.keys(HOLIDAYS).map((k) => `'${k}'`).join(', ')}.`); return null;
  };
  const days = (v, what, label) => { if (Number.isInteger(v) && v >= 0 && v <= 60) return v; problems.push(`${label}: ${what} is ${JSON.stringify(v)}. Write a whole number of days from 0 to 60.`); return null; };
  const seen = new Set();
  config.themes.forEach((t, i) => {
    const label = t && (t.name || t.dataSeason) ? `"${t.name || t.dataSeason}"` : `theme number ${i + 1}`;
    if (!t || typeof t !== 'object') { problems.push(`${label} is not a theme.`); return; }
    const id = t.dataSeason;
    if (typeof t.name !== 'string' || !t.name.trim()) problems.push(`${label}: it needs a name.`);
    if (typeof id !== 'string' || !/^[a-z][a-z0-9]*$/.test(id)) { problems.push(`${label}: dataSeason is ${JSON.stringify(id)}. It must be one of ${known.map((k) => `'${k}'`).join(', ')}.`); return; }
    if (!known.includes(id)) { problems.push(`${label}: there is no theme called '${id}'. The themes that exist (src/seasons/) are ${known.map((k) => `'${k}'`).join(', ')}.`); return; }
    if (seen.has(id)) { problems.push(`${label}: '${id}' is listed twice. Each theme can have one line.`); return; }
    seen.add(id);
    const has = (k) => t[k] !== undefined;
    const extra = Object.keys(t).filter((k) => !['name', 'dataSeason', 'from', 'to', 'holiday', 'daysBefore', 'daysAfter', 'endsBefore', 'countDays'].includes(k));
    if (extra.length) problems.push(`${label}: it does not know the word${extra.length > 1 ? 's' : ''} ${extra.map((k) => `'${k}'`).join(', ')}.`);
    let start = null, end = null, wraps = false;
    if (has('holiday') && !has('from') && !has('to') && !has('endsBefore')) {
      const h = holiday(t.holiday, 'holiday', label), b = days(t.daysBefore ?? 0, 'daysBefore', label), a = days(t.daysAfter ?? 0, 'daysAfter', label);
      if (h !== null && b !== null && a !== null) { start = [h, -b]; end = [h, a]; }
    } else if (has('from') && has('to') && !has('holiday') && !has('endsBefore') && !has('daysBefore') && !has('daysAfter')) {
      const f = monthDay(t.from, 'from', label), u = monthDay(t.to, 'to', label);
      if (f !== null && u !== null) { start = [f, 0]; end = [u, 0]; wraps = u < f; }
    } else if (has('from') && has('endsBefore') && !has('to') && !has('holiday') && !has('daysBefore') && !has('daysAfter')) {
      const f = monthDay(t.from, 'from', label), m = /^(.+)-week$/.exec(String(t.endsBefore));
      const h = holiday(m ? m[1] : t.endsBefore, 'endsBefore', label);
      if (!m && h !== null) problems.push(`${label}: endsBefore is ${JSON.stringify(t.endsBefore)}. Write the holiday followed by -week, for example 'labor-day-week' (the 7 days before Labor Day).`);
      else if (f !== null && h !== null) { start = [f, 0]; end = [h, -8]; }
    } else {
      problems.push(`${label}: its dates must be written in one of three ways: from and to; or holiday with daysBefore and daysAfter; or from and endsBefore. It has ${Object.keys(t).filter((k) => !['name', 'dataSeason', 'countDays'].includes(k)).map((k) => `'${k}'`).join(', ') || 'none of these'}.`);
    }
    if (has('countDays') && typeof t.countDays !== 'boolean') problems.push(`${label}: countDays must be true or false.`);
    if (start) rules.push({ id, name: t.name, start, end, wraps, count: t.countDays === true });
  });
  // every window, every year: it must not run backwards, be implausibly long, or share a day with another theme
  const spans = [];
  for (const r of rules) {
    let bad = false;
    for (let y = years.from - 1; y <= years.to && !bad; y++) {
      const w = windowIn(r, y);
      if (!r.wraps && anchorDay(r.end[0], y) + r.end[1] < w.start) { problems.push(`"${r.name}": in ${y} it would end (${say(anchorDay(r.end[0], y) + r.end[1])}) before it begins (${say(w.start)}).`); bad = true; }
      else if (w.end - w.start + 1 > LONGEST) { problems.push(`"${r.name}": it would run for ${w.end - w.start + 1} days (${say(w.start)} to ${say(w.end)}). Nothing here should run longer than ${LONGEST} days; are from and to the wrong way round?`); bad = true; }
      else spans.push({ r, ...w });
    }
  }
  const told = new Set();
  for (let i = 0; i < spans.length; i++) for (let j = i + 1; j < spans.length; j++) {
    const a = spans[i], b = spans[j];
    if (a.r === b.r || told.has(a.r.id + '|' + b.r.id)) continue;
    const from = Math.max(a.start, b.start), to = Math.min(a.end, b.end);
    if (from > to || fromDayNumber(to).y < years.from || fromDayNumber(from).y > years.to) continue;
    told.add(a.r.id + '|' + b.r.id);
    problems.push(`"${a.r.name}" and "${b.r.name}" would both claim ${from === to ? say(from) : say(from) + ' to ' + say(to)}. No two themes may share a day (checked for ${years.from} to ${years.to}); move one of them.`);
  }
  if (problems.length) throw new Error(`${where} has ${problems.length === 1 ? 'a problem' : problems.length + ' problems'}:\n` + problems.map((p) => '  - ' + p).join('\n') + '\nNothing was built. The guide is notes/seasons.md.');
  return rules;
}

/** The window of `rule` that begins in `year`: { start, end } as day numbers, both included. */
export function windowIn(rule, year) {
  const start = anchorDay(rule.start[0], year) + rule.start[1];
  let end = anchorDay(rule.end[0], year) + rule.end[1];
  if (end < start) end = anchorDay(rule.end[0], year + 1) + rule.end[1];   // a fixed range that runs over New Year
  return { start, end };
}
/** The theme for a day: { rule, day } where day counts from 1 on the window's first day, or null. */
export function pick(rules, n) {
  const y = fromDayNumber(n).y;
  for (const rule of rules) for (const base of [y - 1, y]) { const w = windowIn(rule, base); if (n >= w.start && n <= w.end) return { rule, day: n - w.start + 1 }; }
  return null;
}
/** Today's date in Ohio (America/New_York) as a day number. */
export function todayEastern(now = new Date()) {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: 'numeric', day: 'numeric' }).format(now).match(/\d+/g);
  return dayNumber(+p[2], +p[0], +p[1]);
}
/** The master switch as the build sees it: the config's `enabled`, unless the build is run with SITE_SEASONS=off. */
export function switchedOn(config, env = process.env) { return config.enabled === true && !['off', 'false', '0', 'no'].includes(String(env.SITE_SEASONS ?? '').trim().toLowerCase()); }

/** The script every page loads in its <head> while the switch is on. It works out today's date in Eastern time,
    finds the theme (if any), marks <html> with data-season before anything is painted, and only then asks for
    that one theme's stylesheet and layer. `stamps` maps a theme id to the hash in its file names.
    Kept small and old-fashioned on purpose: it runs before everything else on the page.
    ?season=<id> shows a theme whatever the date, ?season=off shows none, ?season=2026-10-27 pretends it is that day. */
export function loaderSource(rules, stamps, base = '/seasons/') {
  const table = rules.map((r) => [r.id, r.start[0], r.start[1], r.end[0], r.end[1], r.count ? 1 : 0, stamps[r.id]]);
  return `/* Dr. Emily: seasonal header. Made by the build from src/data/seasons.ts (notes/seasons.md). */
(function(d,T){var r=d.documentElement,U=Date.UTC,q=/[?&]season=([\\w-]+)/.exec(location.search),p,y,t,i,b,k,s,e,R,H,n;
function A(c,Y){var a,g,h,l,m,z;if(c>0)return U(Y,(c/100|0)-1,c%100)/864e5;
if(c==-1){a=Y%19;g=Y/100|0;z=Y%100;h=(19*a+g-(g/4|0)-((g-((g+8)/25|0)+1)/3|0)+15)%30;l=(32+2*(g%4)+2*(z/4|0)-h-z%4)%7;m=h+l-7*((a+11*h+22*l)/451|0)+114;return U(Y,(m/31|0)-1,m%31+1)/864e5}
a=U(Y,c==-2?5:c==-3?8:10,1)/864e5;return a+((c==-4?4:1)-(a+4)%7+7)%7+(c==-2?-7:c==-4?21:0)}
q=q&&q[1];if(q=='off')return;
try{p=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'numeric',day:'numeric'}).format(new Date()).match(/\\d+/g);p=[p[2],p[0],p[1]]}catch(x){t=new Date();p=[t.getFullYear(),t.getMonth()+1,t.getDate()]}
if(/^\\d{4}-\\d\\d-\\d\\d$/.test(q))p=q.split('-');
y=+p[0];t=U(y,p[1]-1,+p[2])/864e5;
for(i=0;i<T.length;i++)if(T[i][0]==q)R=T[i];
for(i=0;i<T.length;i++){k=T[i];for(b=y-1;b<=y;b++){s=A(k[1],b)+k[2];e=A(k[3],b)+k[4];if(e<s)e=A(k[3],b+1)+k[4];if(R?k==R&&b==y:t>=s&&t<=e){H=k;n=R?e-s+1:t-s+1}}}
if(!H)return;
r.setAttribute('data-season',H[0]);if(H[5])r.setAttribute('data-season-day',n);
i=${JSON.stringify(base)}+H[0]+'.'+H[6];
d.write('<link rel="stylesheet" href="'+i+'.css"><script src="'+i+'.js"></'+'script>')
})(document,${JSON.stringify(table)});
`;
}

/** One theme's stylesheet as it is served: the comments and the indentation are left behind. */
export function leanCss(text, name = 'a theme') {
  const code = text.replace(/\/\*[\s\S]*?\*\//g, '');
  // a half-finished comment or a missing brace makes a browser throw away the rules after it, silently: stop the build instead
  let depth = 0; for (const c of code) { if (c === '{') depth++; else if (c === '}' && --depth < 0) break; }
  if (depth !== 0 || /\/\*|\*\//.test(code)) throw new Error(`src/seasons/${name}.css is not well formed: ${depth !== 0 ? 'its { and } do not pair up' : 'a comment is not closed, or closed twice'}. Nothing was built.`);
  return code.split('\n').map((l) => l.trim()).filter(Boolean).join('\n') + '\n';
}
/** One theme's layer as it is served: a few lines of script that put the markup in as the first child of
    .header__bar the moment the header exists, which is before the header is first painted. */
export function layerSource(html) {
  const markup = html.replace(/>\s+</g, '><').trim();
  return `(function(d,h){var o,done;function put(){var b=d.querySelector('.header__bar');if(b&&!done){b.insertAdjacentHTML('afterbegin',h);done=1}return done}
if(!put()){o=new MutationObserver(function(){if(put())o.disconnect()});o.observe(d.documentElement,{childList:true,subtree:true});d.addEventListener('DOMContentLoaded',function(){put();o.disconnect()})}
})(document,${JSON.stringify(markup)});
`;
}
