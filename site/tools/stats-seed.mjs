// MADE-UP SAMPLE NUMBERS for testing the statistics page and for screenshots. Never real data,
// never shipped: it only ever writes to a local database (wrangler's --local), never to Cloudflare.
//
//   node tools/stats-seed.mjs <folder of a local database>
//
// The numbers are generated from a fixed seed, so every run gives the same picture. One source is
// named "sample-data.example" and one outside link "example.org" so that the data announces itself.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sqlFile, migrate } from './stats-lib.mjs';

const dayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' });

export function seed(dir, { days = 420 } = {}) {
  let state = 20260114;
  const rnd = () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; };
  const pick = (table) => { let r = rnd() * table.reduce((s, x) => s + x[1], 0); for (const x of table) { r -= x[1]; if (r <= 0) return x[0]; } return table[0][0]; };
  const PAGES = [['/', 46], ['/fees/', 24], ['/about/', 14], ['/media/', 5], ['/contact/', 7], ['/privacy/', 1], ['/privacy-practices/', 1], ['/accessibility/', 1], ['/404', 1]];
  const REFS = [['google.com', 44], ['direct', 26], ['psychologytoday.com', 12], ['bing.com', 4], ['linkedin.com', 4], ['duckduckgo.com', 3], ['facebook.com', 3], ['sample-data.example', 3], ['nextdoor.com', 1]];
  const PLACES = [['US|Ohio|Dublin', 24], ['US|Ohio|Columbus', 26], ['US|Ohio|Hilliard', 8], ['US|Ohio|Powell', 7], ['US|Ohio|Westerville', 6], ['US|Ohio|Upper Arlington', 5], ['US|Ohio|Delaware', 3], ['US|Ohio|Marysville', 3], ['US|Ohio|Worthington', 3], ['US|Ohio|Cleveland', 2], ['US|Ohio|Cincinnati', 2], ['US|Ohio|', 1],
    ['US|Michigan|Ann Arbor', 1], ['US|Kentucky|Louisville', 1], ['US|Pennsylvania|Pittsburgh', 1], ['US|Illinois|Chicago', 1], ['US|Florida|Tampa', 1], ['US|California|San Jose', 1], ['CA|Ontario|Toronto', 1], ['GB|England|London', 1], ['IN|Karnataka|Bengaluru', 1]];
  const DEVICES = [['phone', 58], ['computer', 37], ['tablet', 5]];
  const BUTTONS = [['consult', [['contact-bar', 30], ['get-started', 26], ['estimator', 12], ['closing', 10], ['footer', 6], ['hero', 8], ['body', 6]], 0.05],
    ['email', [['contact-bar', 22], ['get-started', 24], ['footer', 12], ['menu', 6], ['header', 4], ['estimator', 6], ['closing', 10]], 0.035],
    ['phone', [['get-started', 30], ['footer', 20], ['menu', 14], ['header', 6]], 0.02],
    ['portal', [['header', 46], ['menu', 30], ['footer', 24]], 0.045],
    ['getstarted', [['header', 60], ['menu', 22], ['hero', 12], ['body', 6]], 0.09],
    ['map', [['body', 100]], 0.012], ['linkedin', [['footer', 100]], 0.006], ['est_open', [['body', 100]], 0.07]];
  const rows = new Map();
  const add = (day, event, page, placement, target, ref, place, device) => {
    const [country, region, city] = place.split('|');
    const key = [day, event, page, placement, target, ref, country, region, city, device].join('\u0001');
    rows.set(key, (rows.get(key) || 0) + 1);
  };
  const today = new Date();
  for (let back = days - 1; back >= 0; back--) {
    const d = new Date(today.getTime() - back * 864e5), day = dayFmt.format(d), dow = d.getUTCDay();
    const growth = 0.45 + 0.55 * (1 - back / days), week = [0.6, 1.1, 1.2, 1.15, 1.05, 0.9, 0.65][dow];
    const visits = Math.max(0, Math.round(26 * growth * week * (0.7 + rnd() * 0.6)));
    for (let v = 0; v < visits; v++) {
      const place = pick(PLACES), device = pick(DEVICES), landing = pick(PAGES);
      add(day, 'visit', landing, '', '', pick(REFS), place, device);
      add(day, 'pageview', landing, '', '', '', place, device);
      const more = Math.floor(rnd() * rnd() * 5);
      let page = landing;
      for (let i = 0; i < more; i++) { page = pick(PAGES); add(day, 'pageview', page, '', '', '', place, device); }
      for (const [event, where, chance] of BUTTONS) {
        if (rnd() < chance) {
          let w = pick(where);
          if (w === 'menu' && device === 'computer') w = 'header';
          add(day, event, event === 'est_open' ? '/' : event === 'map' ? '/contact/' : w === 'estimator' ? '/fees/' : page, w, '', '', place, device);
        }
      }
      if (rnd() < 0.13) { add(day, 'est_start', '/fees/', 'estimator', '', '', place, device); if (rnd() < 0.72) add(day, 'est_result', '/fees/', 'estimator', '', '', place, device); }
      if (rnd() < 0.015) add(day, 'outbound', page, 'footer', rnd() < 0.7 ? 'cms.gov' : 'example.org', '', place, device);
    }
  }
  const q = (s) => "'" + String(s).replace(/'/g, "''") + "'";
  const all = [...rows.entries()], lines = ['DELETE FROM counts;'];
  for (let i = 0; i < all.length; i += 80) {
    lines.push('INSERT INTO counts (day, event, page, placement, target, ref, country, region, city, device, n) VALUES ' +
      all.slice(i, i + 80).map(([k, n]) => '(' + k.split('\u0001').map(q).join(', ') + ', ' + n + ')').join(', ') + ';');
  }
  const file = path.join(dir, 'sample.sql');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, lines.join('\n') + '\n');
  sqlFile(dir, file);
  fs.unlinkSync(file);
  return all.length;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2];
  if (!dir) { console.error('Usage: node tools/stats-seed.mjs <folder of a local database>'); process.exit(1); }
  migrate(dir);
  console.log('Loaded ' + seed(dir) + ' rows of made-up sample numbers into the local database in ' + dir);
}
