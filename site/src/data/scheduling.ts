/* "Now scheduling <Month Year>". The month moves forward on the 15th: before the 15th it is next
   month, from the 15th onward the month after next (14 December 2026: January 2027; 15 December
   2026: February 2027; 15 January 2027: March 2027). Dates are read in Eastern time.
   The page is built with the value for the build date, and src/scripts/site.js (section 0) works it
   out again in the visitor's browser with the same rule, so it stays right between builds. */
/* A temporary hold, asked for by Steve on 17 December 2026: show January 2027 until the end of 31 December,
   then fall back to the rule above (1 January 2027: February 2027; 15 January: March 2027).
   To remove it, delete HOLD here and the matching "hold" lines in src/scripts/site.js (section 0). */
const HOLD = { before: 20270101, text: 'January 2027' };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function schedulingMonth(now: Date = new Date()): string {
  const p: Record<string, number> = {};
  for (const x of new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(now)) p[x.type] = Number(x.value);
  if (p.year * 10000 + p.month * 100 + p.day < HOLD.before) return HOLD.text;
  const m = p.month - 1 + (p.day >= 15 ? 2 : 1);
  return MONTHS[m % 12] + ' ' + (p.year + Math.floor(m / 12));
}
