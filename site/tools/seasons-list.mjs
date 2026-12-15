// Seasonal header themes: print each theme's dates for this year and next, and today's pick.
//
//   npm run seasons:list            this year and next
//   npm run seasons:list -- 2030    that year and the one after
//
// Run it after editing src/data/seasons.ts. If the file has a mistake, the mistake is printed instead.
import { loadRules, engine } from './seasons-lib.mjs';
const { say, windowIn, pick, todayEastern, fromDayNumber } = engine;

let loaded;
try { loaded = await loadRules(); } catch (e) { console.error(e.message); process.exit(1); }
const { config, rules, on } = loaded;
const today = todayEastern();
const first = /^\d{4}$/.test(process.argv[2] || '') ? +process.argv[2] : fromDayNumber(today).y;
const short = (n) => say(n).replace(/ \d{4}$/, '');

console.log(`Master switch: ${on ? 'ON' : 'OFF'}${config.enabled && !on ? ' (forced off by SITE_SEASONS)' : ''}  (src/data/seasons.ts, "enabled")`);
for (const year of [first, first + 1]) {
  console.log(`\n${year}`);
  const rows = rules.map((r) => ({ r, ...windowIn(r, year) })).sort((a, b) => a.start - b.start);
  for (const w of rows) console.log(`  ${w.r.name.padEnd(18)} ${(say(w.start, { weekday: true }) + ' to ' + say(w.end, { weekday: true })).padEnd(52)} ${String(w.end - w.start + 1).padStart(2)} days   ${w.r.id}`);
}
const now = pick(rules, today);
const span = now && windowIn(now.rule, fromDayNumber(today - now.day + 1).y);   // the window today falls in
console.log(`\nToday in Ohio is ${say(today, { weekday: true })}: ` + (now ? `${now.rule.name} (day ${now.day} of ${span.end - span.start + 1}, ends after ${short(span.end)})` : 'no theme') + (on ? '.' : '. The switch is off, so nothing shows.'));
for (let n = today + 1; n < today + 400; n++) {
  const p = pick(rules, n);
  if (p && (!now || p.rule !== now.rule)) { console.log(`Next: ${p.rule.name} begins on ${say(n, { weekday: true })}.`); break; }
}
