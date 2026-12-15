// Seasonal header themes: the date rules, tested.
//
//   npm run seasons:test
//
// Two things are tested side by side for every day from 2026 to 2040: the rules as the build reads them
// (src/seasons/engine.mjs) and the small script the browser actually runs (made by the same file), which
// is run here in a sandbox with the clock set to each day in turn. They must always agree.
import vm from 'node:vm';
import { loadRules, loadConfig, knownThemes, engine } from './seasons-lib.mjs';
const { dayNumber, fromDayNumber, say, windowIn, pick, compile, easterSunday, HOLIDAYS, loaderSource, todayEastern, switchedOn } = engine;

let fails = 0, passes = 0;
const check = (ok, label, detail = '') => { if (ok) passes++; else { fails++; console.log('  FAIL ' + label + (detail ? ': ' + detail : '')); } };
const section = (title) => console.log(title);
const D = (y, m, d) => dayNumber(y, m, d);
const idOn = (rules, n) => { const p = pick(rules, n); return p ? p.rule.id : null; };

const { config, rules } = await loadRules();
const known = knownThemes();
const byId = Object.fromEntries(rules.map((r) => [r.id, r]));

// ---- 1. the holidays themselves
section('Holidays');
const EASTERS = { 2024: [3, 31], 2025: [4, 20], 2026: [4, 5], 2027: [3, 28], 2028: [4, 16], 2029: [4, 1], 2030: [4, 21], 2031: [4, 13], 2032: [3, 28], 2033: [4, 17], 2034: [4, 9], 2035: [3, 25], 2038: [4, 25], 2040: [4, 1] };
for (const [y, [m, d]] of Object.entries(EASTERS)) check(easterSunday(+y) === D(+y, m, d), `Easter ${y} is ${m}/${d}`, say(easterSunday(+y)));
const FIXED = {
  'memorial-day': { 2026: [5, 25], 2027: [5, 31], 2028: [5, 29], 2029: [5, 28], 2030: [5, 27] },
  'labor-day': { 2026: [9, 7], 2027: [9, 6], 2028: [9, 4], 2029: [9, 3], 2030: [9, 2] },
  'thanksgiving': { 2026: [11, 26], 2027: [11, 25], 2028: [11, 23], 2029: [11, 22], 2030: [11, 28] },
};
for (const [h, years] of Object.entries(FIXED)) for (const [y, [m, d]] of Object.entries(years)) check(HOLIDAYS[h].on(+y) === D(+y, m, d), `${h} ${y} is ${m}/${d}`, say(HOLIDAYS[h].on(+y)));
for (let y = 2026; y <= 2040; y++) {
  check(fromDayNumber(easterSunday(y)).weekday === 0, `Easter ${y} is a Sunday`);
  const md = fromDayNumber(HOLIDAYS['memorial-day'].on(y)), ld = fromDayNumber(HOLIDAYS['labor-day'].on(y)), tg = fromDayNumber(HOLIDAYS['thanksgiving'].on(y));
  check(md.weekday === 1 && md.m === 5 && md.d >= 25, `Memorial Day ${y} is the last Monday of May`);
  check(ld.weekday === 1 && ld.m === 9 && ld.d <= 7, `Labor Day ${y} is the first Monday of September`);
  check(tg.weekday === 4 && tg.m === 11 && tg.d >= 22 && tg.d <= 28, `Thanksgiving ${y} is the fourth Thursday of November`);
}

// ---- 2. every theme's window, 2026 to 2030, as the brief gives them, with the day before and after each edge
section('Windows, 2026 to 2030');
const EXPECT = {   // [first day, last day] as [month, day]; a theme that begins in the year named
  2026: { valentine: [[2, 7], [2, 14]], stpatrick: [[3, 10], [3, 17]], easter: [[3, 29], [4, 5]], memorial: [[5, 18], [5, 25]], july4: [[6, 27], [7, 5]], school: [[8, 10], [8, 30]], labor: [[8, 31], [9, 7]], halloween: [[10, 24], [10, 31]], thanksgiving: [[11, 19], [11, 26]], christmas: [[12, 4], [12, 26]], newyear: [[12, 28], [1, 2]] },
  2027: { valentine: [[2, 7], [2, 14]], stpatrick: [[3, 10], [3, 17]], easter: [[3, 21], [3, 28]], memorial: [[5, 24], [5, 31]], july4: [[6, 27], [7, 5]], school: [[8, 10], [8, 29]], labor: [[8, 30], [9, 6]], halloween: [[10, 24], [10, 31]], thanksgiving: [[11, 18], [11, 25]], christmas: [[12, 4], [12, 26]], newyear: [[12, 28], [1, 2]] },
  2028: { valentine: [[2, 7], [2, 14]], stpatrick: [[3, 10], [3, 17]], easter: [[4, 9], [4, 16]], memorial: [[5, 22], [5, 29]], july4: [[6, 27], [7, 5]], school: [[8, 10], [8, 27]], labor: [[8, 28], [9, 4]], halloween: [[10, 24], [10, 31]], thanksgiving: [[11, 16], [11, 23]], christmas: [[12, 4], [12, 26]], newyear: [[12, 28], [1, 2]] },
  2029: { valentine: [[2, 7], [2, 14]], stpatrick: [[3, 10], [3, 17]], easter: [[3, 25], [4, 1]], memorial: [[5, 21], [5, 28]], july4: [[6, 27], [7, 5]], school: [[8, 10], [8, 26]], labor: [[8, 27], [9, 3]], halloween: [[10, 24], [10, 31]], thanksgiving: [[11, 15], [11, 22]], christmas: [[12, 4], [12, 26]], newyear: [[12, 28], [1, 2]] },
  2030: { valentine: [[2, 7], [2, 14]], stpatrick: [[3, 10], [3, 17]], easter: [[4, 14], [4, 21]], memorial: [[5, 20], [5, 27]], july4: [[6, 27], [7, 5]], school: [[8, 10], [8, 25]], labor: [[8, 26], [9, 2]], halloween: [[10, 24], [10, 31]], thanksgiving: [[11, 21], [11, 28]], christmas: [[12, 4], [12, 26]], newyear: [[12, 28], [1, 2]] },
};
const sameAsShipped = JSON.stringify(config.themes.map((t) => [t.dataSeason, t.from, t.to, t.holiday, t.daysBefore, t.daysAfter, t.endsBefore])) === JSON.stringify([
  ['newyear', '12-28', '01-02', null, null, null, null], ['valentine', '02-07', '02-14', null, null, null, null], ['stpatrick', '03-10', '03-17', null, null, null, null],
  ['easter', null, null, 'easter', 7, 0, null], ['memorial', null, null, 'memorial-day', 7, 0, null], ['july4', '06-27', '07-05', null, null, null, null],
  ['school', '08-10', null, null, null, null, 'labor-day-week'], ['labor', null, null, 'labor-day', 7, 0, null], ['halloween', '10-24', '10-31', null, null, null, null],
  ['thanksgiving', null, null, 'thanksgiving', 7, 0, null], ['christmas', '12-04', '12-26', null, null, null, null]].map((r) => r.map((v) => v ?? undefined)));
if (!sameAsShipped) console.log('  note: the dates in src/data/seasons.ts are no longer the ones first shipped, so the table of expected windows is skipped.\n        Everything else below still runs against the dates as they now are.');
else for (const [year, themes] of Object.entries(EXPECT)) for (const [id, [[sm, sd], [em, ed]]] of Object.entries(themes)) {
  const y = +year, start = D(y, sm, sd), end = D(em < sm ? y + 1 : y, em, ed), w = windowIn(byId[id], y);
  check(w.start === start && w.end === end, `${id} ${y}: ${sm}/${sd} to ${em}/${ed}`, `${say(w.start)} to ${say(w.end)}`);
  check(idOn(rules, start) === id, `${id} ${y}: on, first day`); check(idOn(rules, end) === id, `${id} ${y}: on, last day`);
  check(idOn(rules, start - 1) !== id, `${id} ${y}: off the day before`, String(idOn(rules, start - 1))); check(idOn(rules, end + 1) !== id, `${id} ${y}: off the day after`, String(idOn(rules, end + 1)));
  check(pick(rules, start).day === 1 && pick(rules, end).day === end - start + 1, `${id} ${y}: days are counted from 1`);
}

// ---- 3. dated examples
section('Dated examples');
const EXAMPLES = [
  [2026, 12, 15, 'christmas'], [2026, 12, 14, 'christmas'], [2026, 12, 3, null], [2026, 12, 27, null], [2026, 12, 31, 'newyear'], [2027, 1, 1, 'newyear'], [2027, 1, 2, 'newyear'], [2027, 1, 3, null],
  [2027, 2, 6, null], [2027, 2, 14, 'valentine'], [2027, 3, 17, 'stpatrick'], [2027, 3, 18, null], [2027, 3, 21, 'easter'], [2026, 4, 5, 'easter'], [2026, 4, 6, null],
  [2026, 5, 17, null], [2026, 5, 25, 'memorial'], [2026, 7, 4, 'july4'], [2026, 7, 6, null], [2026, 8, 9, null], [2026, 8, 10, 'school'], [2026, 8, 30, 'school'], [2026, 8, 31, 'labor'], [2026, 9, 7, 'labor'], [2026, 9, 8, null],
  [2026, 10, 23, null], [2026, 10, 24, 'halloween'], [2026, 10, 31, 'halloween'], [2026, 11, 1, null], [2026, 11, 18, null], [2026, 11, 19, 'thanksgiving'], [2026, 11, 26, 'thanksgiving'], [2026, 11, 27, null],
  [2026, 6, 1, null], [2027, 9, 15, null],
];
if (sameAsShipped) for (const [y, m, d, want] of EXAMPLES) check(idOn(rules, D(y, m, d)) === want, `${y}-${m}-${d} is ${want || 'no theme'}`, String(idOn(rules, D(y, m, d))));
if (sameAsShipped) { check(pick(rules, D(2026, 10, 24)).day === 1 && pick(rules, D(2026, 10, 27)).day === 4 && pick(rules, D(2026, 10, 31)).day === 8, 'Halloween counts its nights 1 to 8'); check(byId.halloween.count === true && rules.filter((r) => r.count).length === 1, 'only Halloween asks for the night to be counted'); }
// Eastern time: the day changes at midnight in Ohio, not at midnight UTC or on the visitor's own clock
check(todayEastern(new Date('2026-12-04T04:59:00Z')) === D(2026, 12, 3), '04:59 UTC on 4 December is still 3 December in Ohio (winter, UTC-5)');
check(todayEastern(new Date('2026-12-04T05:00:00Z')) === D(2026, 12, 4), '05:00 UTC on 4 December is midnight, 4 December in Ohio');
check(todayEastern(new Date('2026-06-27T03:59:00Z')) === D(2026, 6, 26), '03:59 UTC on 27 June is still 26 June in Ohio (summer, UTC-4)');
check(todayEastern(new Date('2026-06-27T04:00:00Z')) === D(2026, 6, 27), '04:00 UTC on 27 June is midnight, 27 June in Ohio');
{ const today = todayEastern(), p = pick(rules, today); console.log(`  today in Ohio, ${say(today, { weekday: true })}: ${p ? p.rule.name + ', day ' + p.day : 'no theme'}`); }

// ---- 4. no two themes on one day, 2026 to 2040 (and a wider look, 2020 to 2045)
section('Overlaps');
for (const [from, to] of [[2026, 2040], [2020, 2045]]) {
  let clash = 0, themed = 0;
  for (let n = D(from, 1, 1); n <= D(to, 12, 31); n++) {
    const y = fromDayNumber(n).y, hits = rules.filter((r) => [y - 1, y].some((b) => { const w = windowIn(r, b); return n >= w.start && n <= w.end; }));
    if (hits.length > 1) { clash++; if (clash < 4) console.log(`  FAIL ${say(n)}: ${hits.map((r) => r.id).join(' and ')}`); }
    if (hits.length) themed++;
  }
  check(clash === 0, `no day from ${from} to ${to} has two themes`, clash + ' days');
  console.log(`  ${from} to ${to}: ${themed} themed days, ${clash} shared`);
}

// ---- 5. the script the browser runs must give the same answer as the rules, for every day
section('The browser script against the rules, every day 2026 to 2040');
const stamps = Object.fromEntries(rules.map((r) => [r.id, 'x']));
const source = loaderSource(rules, stamps);
function runLoader({ now, search = '', intl = true }) {
  const out = { attrs: {}, written: '' };
  const sandbox = { document: { documentElement: { setAttribute: (k, v) => { out.attrs[k] = String(v); } }, write: (h) => { out.written += h; } }, location: { search }, NOW: now };
  vm.createContext(sandbox);
  vm.runInContext('var RealDate = Date; Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(NOW); } };' + (intl ? '' : 'Intl = undefined;'), sandbox);
  vm.runInContext(source, sandbox);
  return out;
}
{ let differ = 0, days = 0;
  for (let n = D(2026, 1, 1); n <= D(2040, 12, 31); n++) {
    days++;
    const t = fromDayNumber(n), want = pick(rules, n);
    // noon in Ohio on that day is 16:00 or 17:00 UTC; 17:00 UTC is the same calendar day there all year
    const got = runLoader({ now: Date.UTC(t.y, t.m - 1, t.d, 17) });
    const ok = (got.attrs['data-season'] || null) === (want ? want.rule.id : null) && (got.attrs['data-season-day'] || null) === (want && want.rule.count ? String(want.day) : null);
    if (!ok) { differ++; if (differ < 4) console.log(`  FAIL ${say(n)}: rules say ${want ? want.rule.id : 'none'}, the script says ${got.attrs['data-season'] || 'none'}`); }
  }
  check(differ === 0, `the script agrees with the rules on all ${days} days`, differ + ' differ');
  console.log(`  ${days} days compared, ${differ} differ`);
}
// midnight in Ohio, as the script sees it
if (sameAsShipped) {
  check(!runLoader({ now: Date.UTC(2026, 11, 4, 4, 59) }).attrs['data-season'], 'script: 23:59 on 3 December in Ohio, no theme');
  check(runLoader({ now: Date.UTC(2026, 11, 4, 5, 0) }).attrs['data-season'] === 'christmas', 'script: 00:00 on 4 December in Ohio, Christmas');
  check(runLoader({ now: Date.UTC(2026, 11, 27, 4, 59) }).attrs['data-season'] === 'christmas', 'script: 23:59 on 26 December in Ohio, Christmas');
  check(!runLoader({ now: Date.UTC(2026, 11, 27, 5, 0) }).attrs['data-season'], 'script: 00:00 on 27 December in Ohio, no theme');
  const a = runLoader({ now: Date.UTC(2026, 9, 28, 17) }); check(a.attrs['data-season'] === 'halloween' && a.attrs['data-season-day'] === '5', 'script: 28 October is Halloween, night 5', JSON.stringify(a.attrs));
  check(/^<link rel="stylesheet" href="\/seasons\/halloween\.x\.css"><script src="\/seasons\/halloween\.x\.js"><\/script>$/.test(a.written), 'script: asks for that theme\'s two files and nothing else', a.written);
  check(runLoader({ now: Date.UTC(2026, 5, 1, 17) }).written === '', 'script: out of season it asks for nothing');
}
// the preview address
{ const june = Date.UTC(2026, 5, 1, 17), dec = Date.UTC(2026, 11, 15, 17);
  for (const r of rules) check(runLoader({ now: june, search: '?season=' + r.id }).attrs['data-season'] === r.id, `?season=${r.id} shows it out of season`);
  check(!runLoader({ now: dec, search: '?season=off' }).attrs['data-season'] && runLoader({ now: dec, search: '?season=off' }).written === '', '?season=off shows none, in season');
  check(runLoader({ now: dec, search: '?x=1&season=valentine' }).attrs['data-season'] === 'valentine', '?season= works after another parameter');
  if (sameAsShipped) {
    check(runLoader({ now: dec, search: '?season=nonsense' }).attrs['data-season'] === 'christmas', 'an unknown ?season= name falls back to the date');
    check(runLoader({ now: june, search: '?season=halloween' }).attrs['data-season-day'] === '8', '?season=halloween shows the last night (full moon)');
    const d = runLoader({ now: dec, search: '?season=2027-10-26' }); check(d.attrs['data-season'] === 'halloween' && d.attrs['data-season-day'] === '3', '?season=2027-10-26 pretends it is that day', JSON.stringify(d.attrs));
    check(!runLoader({ now: dec, search: '?season=2027-06-01' }).attrs['data-season'], '?season=2027-06-01 shows none');
    check(runLoader({ now: dec, intl: false }).attrs['data-season'] === 'christmas', 'without Intl the script falls back to the device\'s own date');
  }
}
{ const bytes = Buffer.byteLength(source), gz = (await import('node:zlib')).gzipSync(source, { level: 9 }).length;
  check(gz < 2048, 'the script is under 2 KB compressed', gz + ' bytes'); console.log(`  the script: ${bytes} bytes, ${gz} compressed (stamps shortened for this test)`); }

// ---- 6. the check of the config file: each kind of mistake is caught, with a plain message
section('Mistakes in the config are caught');
const base = () => ({ enabled: true, themes: config.themes.map((t) => ({ ...t })) });
const fails_with = (label, change, re) => { const c = base(); change(c); let msg = ''; try { compile(c, known); } catch (e) { msg = e.message; } check(re.test(msg), label, msg ? msg.split('\n').slice(1, 2).join('').trim() : 'no error was raised'); };
fails_with('an unknown theme name', (c) => { c.themes[0].dataSeason = 'groundhog'; }, /no theme called 'groundhog'/);
fails_with('the same theme twice', (c) => { c.themes.push({ ...c.themes[0] }); }, /listed twice/);
fails_with('a date that does not exist', (c) => { c.themes.find((t) => t.dataSeason === 'christmas').to = '12-32'; }, /real month and day/);
fails_with('February 30', (c) => { c.themes.find((t) => t.dataSeason === 'valentine').to = '02-30'; }, /real month and day/);
fails_with('a date written the wrong way', (c) => { c.themes.find((t) => t.dataSeason === 'christmas').from = '4 Dec'; }, /'MM-DD'/);
fails_with('two themes on one day', (c) => { c.themes.find((t) => t.dataSeason === 'christmas').to = '12-28'; }, /would both claim 28 December/);
fails_with('an overlap that only happens in some years', (c) => { c.themes.find((t) => t.dataSeason === 'stpatrick').to = '03-21'; }, /"St\. Patrick's Day" and "Easter" would both claim/);
fails_with('an unknown holiday', (c) => { c.themes.find((t) => t.dataSeason === 'easter').holiday = 'pancake-day'; }, /holidays it knows/);
fails_with('from and to the wrong way round', (c) => { const t = c.themes.find((x) => x.dataSeason === 'christmas'); t.from = '12-26'; t.to = '12-04'; }, /would run for \d+ days/);
fails_with('a window that ends before it begins', (c) => { c.themes.find((t) => t.dataSeason === 'school').from = '09-10'; }, /before it begins/);
fails_with('mixed ways of writing the dates', (c) => { c.themes.find((t) => t.dataSeason === 'easter').to = '04-10'; }, /one of three ways/);
fails_with('a misspelt word', (c) => { c.themes.find((t) => t.dataSeason === 'easter').dayBefore = 3; }, /does not know the word 'dayBefore'/);
fails_with('a switch that is not true or false', (c) => { c.enabled = 'yes'; }, /must be true or false/);
{ let ok = true; try { const c = base(); c.themes = c.themes.filter((t) => t.dataSeason !== 'easter'); compile(c, known); } catch (e) { ok = false; } check(ok, 'removing a theme\'s line is allowed'); }
{ let ok = true; try { const c = base(); c.themes.find((t) => t.dataSeason === 'christmas').from = '12-01'; compile(c, known); } catch (e) { ok = false; } check(ok, 'a changed range that overlaps nothing is allowed'); }
check(switchedOn({ enabled: true }, {}) === true && switchedOn({ enabled: false }, {}) === false, 'the switch follows "enabled"');
check(['off', 'OFF', 'false', '0', 'no'].every((v) => switchedOn({ enabled: true }, { SITE_SEASONS: v }) === false), 'SITE_SEASONS=off forces it off');
check(switchedOn({ enabled: false }, { SITE_SEASONS: 'on' }) === false, 'SITE_SEASONS cannot switch it on against the file');

console.log(`\n${passes} checks passed, ${fails} failed.`);
process.exit(fails ? 1 : 0);
