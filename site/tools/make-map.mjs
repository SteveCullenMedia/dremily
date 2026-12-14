// Builds the Contact page's map data from OpenStreetMap, once, by hand. No dependencies.
//
//   node tools/make-map.mjs            fetch (or reuse the cache) and write src/data/contact-map.json
//   node tools/make-map.mjs --refresh  ignore the cache and fetch again
//
// Neither the site's build nor a visitor's browser ever contacts OpenStreetMap: this script is the
// only thing that does, and its output is committed. It makes four requests to the OSM editing API
// (one per quarter of the area below), two seconds apart, with a plain user agent. Run it again
// only when the map needs refreshing; the raw answers are cached in the system's temp folder.
//
// Data © OpenStreetMap contributors, Open Database Licence: https://www.openstreetmap.org/copyright
// The page credits it visibly beside the map.
//
// The output is drawn by src/components/ContactMap.astro. Coordinates are metres from the pin,
// x to the east and y to the south (so north is up on screen), written as SVG path data.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(here, '../src/data/contact-map.json');
const CACHE = path.join(os.tmpdir(), 'contact-map-osm-cache');
const UA = 'static-site-map-builder/1.0';

/* ---- what to draw ------------------------------------------------------------------------- */
// The area: about 3.7 km east to west and 4.2 km north to south, the office near the middle.
const BBOX = { w: -83.172, s: 40.118, e: -83.128, n: 40.156 };
// 6055 Tain Drive. OpenStreetMap has no house numbers on Tain Drive, so the building was chosen
// by hand (see site/notes/contact.md, "The pin"): the office building on the east side of the
// street. The pin sits on the middle of its outline.
const OFFICE_WAY = '585259278';
const TAIN_DRIVE_WAY = '21354520';     // the street
const CAR_PARK_AISLE_WAY = '585259280'; // from Tain Drive into the car park in front of the building
const NEAR = 430;                       // metres: buildings, car parks and service roads are kept only this close to the pin

/* ---- fetch ------------------------------------------------------------------------------ */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function tiles() {
  fs.mkdirSync(CACHE, { recursive: true });
  const refresh = process.argv.includes('--refresh');
  const midLon = (BBOX.w + BBOX.e) / 2, midLat = (BBOX.s + BBOX.n) / 2;
  const boxes = [[BBOX.w, BBOX.s, midLon, midLat], [midLon, BBOX.s, BBOX.e, midLat], [BBOX.w, midLat, midLon, BBOX.n], [midLon, midLat, BBOX.e, BBOX.n]];
  const out = [];
  for (const b of boxes) {
    const name = path.join(CACHE, b.map((v) => v.toFixed(4)).join('_') + '.osm');
    if (refresh || !fs.existsSync(name)) {
      const url = 'https://www.openstreetmap.org/api/0.6/map?bbox=' + b.map((v) => v.toFixed(4)).join(',');
      console.log('fetching', url);
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      if (!res.ok) throw new Error('OpenStreetMap answered ' + res.status + ' for ' + url);
      fs.writeFileSync(name, await res.text());
      await sleep(2000);
    }
    out.push(fs.readFileSync(name, 'utf8'));
  }
  return out;
}

/* ---- read the OSM XML (a small reader for this one format) --------------------------------- */
function attrs(s) { const o = {}; for (const m of s.matchAll(/([\w:]+)="([^"]*)"/g)) o[m[1]] = m[2].replace(/&amp;/g, '&').replace(/&apos;/g, "'").replace(/&quot;/g, '"'); return o; }
function read(xmls) {
  const nodes = new Map(), ways = new Map(), rels = new Map();
  for (const xml of xmls) {
    for (const m of xml.matchAll(/<node ([^>]*?)\/?>/g)) { const a = attrs(m[1]); if (!nodes.has(a.id)) nodes.set(a.id, [+a.lon, +a.lat]); }
    for (const m of xml.matchAll(/<way ([^>]*)>([\s\S]*?)<\/way>/g)) {
      const a = attrs(m[1]); if (ways.has(a.id)) continue;
      const nd = [...m[2].matchAll(/<nd ref="(\d+)"/g)].map((x) => x[1]);
      const tags = {}; for (const t of m[2].matchAll(/<tag k="([^"]*)" v="([^"]*)"/g)) tags[t[1]] = attrs('v="' + t[2] + '"').v;
      ways.set(a.id, { id: a.id, nd, tags });
    }
    for (const m of xml.matchAll(/<relation ([^>]*)>([\s\S]*?)<\/relation>/g)) {
      const a = attrs(m[1]); if (rels.has(a.id)) continue;
      const members = [...m[2].matchAll(/<member type="way" ref="(\d+)" role="([^"]*)"/g)].map((x) => ({ ref: x[1], role: x[2] }));
      const tags = {}; for (const t of m[2].matchAll(/<tag k="([^"]*)" v="([^"]*)"/g)) tags[t[1]] = attrs('v="' + t[2] + '"').v;
      rels.set(a.id, { id: a.id, members, tags });
    }
  }
  return { nodes, ways, rels };
}

/* ---- geometry ----------------------------------------------------------------------------- */
const R = 6371008.8, rad = Math.PI / 180;
let ORIGIN = null;
const project = ([lon, lat]) => [(lon - ORIGIN[0]) * rad * R * Math.cos(ORIGIN[1] * rad), -(lat - ORIGIN[1]) * rad * R];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const lineLength = (l) => { let s = 0; for (let i = 1; i < l.length; i++) s += dist(l[i - 1], l[i]); return s; };
function centroid(ring) {
  let a = 0, x = 0, y = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const f = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1]; a += f; x += (ring[j][0] + ring[i][0]) * f; y += (ring[j][1] + ring[i][1]) * f; }
  return [x / (3 * a), y / (3 * a)];
}
/* Douglas-Peucker */
function simplify(l, tol) {
  if (l.length < 3) return l;
  const keep = new Uint8Array(l.length); keep[0] = keep[l.length - 1] = 1;
  const stack = [[0, l.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop(); let max = 0, at = -1;
    const [ax, ay] = l[a], [bx, by] = l[b], dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((l[i][0] - ax) * dy - (l[i][1] - ay) * dx) / len; if (d > max) { max = d; at = i; } }
    if (max > tol) { keep[at] = 1; stack.push([a, at], [at, b]); }
  }
  return l.filter((_, i) => keep[i]);
}
/* a closed outline (no repeated last point): simplified as two halves, so its ends are not the same point */
function simplifyRing(r, tol) {
  if (r.length < 5) return r;
  let far = 0, max = 0; r.forEach((p, i) => { const d = dist(p, r[0]); if (d > max) { max = d; far = i; } });
  return simplify(r.slice(0, far + 1), tol).concat(simplify(r.slice(far).concat([r[0]]), tol).slice(1, -1));
}
/* clip a line to a rectangle (it may fall into several pieces) */
function clipLine(l, r) {
  const inside = (p) => p[0] >= r.x0 && p[0] <= r.x1 && p[1] >= r.y0 && p[1] <= r.y1;
  const cut = (a, b) => { // Liang-Barsky
    let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
    for (const [p, q] of [[-dx, a[0] - r.x0], [dx, r.x1 - a[0]], [-dy, a[1] - r.y0], [dy, r.y1 - a[1]]]) {
      if (p === 0) { if (q < 0) return null; } else { const t = q / p; if (p < 0) { if (t > t1) return null; if (t > t0) t0 = t; } else { if (t < t0) return null; if (t < t1) t1 = t; } }
    }
    return [[a[0] + t0 * dx, a[1] + t0 * dy], [a[0] + t1 * dx, a[1] + t1 * dy]];
  };
  const out = []; let cur = null;
  for (let i = 1; i < l.length; i++) {
    const c = cut(l[i - 1], l[i]);
    if (!c) { cur = null; continue; }
    if (cur && inside(l[i - 1])) cur.push(c[1]); else { cur = [c[0], c[1]]; out.push(cur); }
    if (!inside(l[i])) cur = null;
  }
  return out;
}
/* clip a ring to a rectangle (Sutherland-Hodgman) */
function clipRing(ring, r) {
  let p = ring;
  const edges = [[(q) => q[0] >= r.x0, (a, b) => [r.x0, a[1] + (b[1] - a[1]) * (r.x0 - a[0]) / (b[0] - a[0])]], [(q) => q[0] <= r.x1, (a, b) => [r.x1, a[1] + (b[1] - a[1]) * (r.x1 - a[0]) / (b[0] - a[0])]],
    [(q) => q[1] >= r.y0, (a, b) => [a[0] + (b[0] - a[0]) * (r.y0 - a[1]) / (b[1] - a[1]), r.y0]], [(q) => q[1] <= r.y1, (a, b) => [a[0] + (b[0] - a[0]) * (r.y1 - a[1]) / (b[1] - a[1]), r.y1]]];
  for (const [inside, hit] of edges) {
    const out = [];
    for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; if (inside(a)) { out.push(a); if (!inside(b)) out.push(hit(a, b)); } else if (inside(b)) out.push(hit(a, b)); }
    p = out; if (p.length < 3) return null;
  }
  return p;
}
/* join ways that share end points into rings (for multipolygons) or long chains (for labels) */
function join(lines, closeOnly) {
  const key = (p) => p[0].toFixed(2) + ',' + p[1].toFixed(2);
  const left = lines.map((l) => l.slice()), out = [];
  while (left.length) {
    let cur = left.pop(), grown = true;
    while (grown && key(cur[0]) !== key(cur[cur.length - 1])) {
      grown = false;
      for (let i = 0; i < left.length; i++) {
        const l = left[i], a = key(l[0]), b = key(l[l.length - 1]), s = key(cur[0]), e = key(cur[cur.length - 1]);
        if (a === e) cur = cur.concat(l.slice(1)); else if (b === e) cur = cur.concat(l.slice(0, -1).reverse());
        else if (b === s) cur = l.concat(cur.slice(1)); else if (a === s) cur = l.slice().reverse().concat(cur.slice(1)); else continue;
        left.splice(i, 1); grown = true; break;
      }
    }
    if (!closeOnly || key(cur[0]) === key(cur[cur.length - 1])) out.push(cur);
  }
  return out;
}
/* SVG path data, relative, one decimal */
const n1 = (v) => { const s = (Math.round(v * 10) / 10).toString(); return s === '-0' ? '0' : s; };
function pathData(lines, close) {
  let d = '';
  for (const l of lines) {
    if (l.length < 2) continue;
    let px = Math.round(l[0][0] * 10) / 10, py = Math.round(l[0][1] * 10) / 10;
    d += 'M' + n1(px) + ' ' + n1(py);
    let seg = '';
    for (let i = 1; i < l.length; i++) {
      const x = Math.round(l[i][0] * 10) / 10, y = Math.round(l[i][1] * 10) / 10, dx = n1(x - px), dy = n1(y - py);
      if (dx === '0' && dy === '0') continue;
      seg += (seg && dx[0] !== '-' ? ' ' : '') + dx + (dy[0] === '-' ? '' : ' ') + dy; px = x; py = y;
    }
    if (seg) d += 'l' + seg;
    if (close) d += 'z';
  }
  return d;
}

/* ---- build -------------------------------------------------------------------------------- */
const { nodes, ways, rels } = read(await tiles());
const officeWay = ways.get(OFFICE_WAY);
if (!officeWay) throw new Error('The office building (way ' + OFFICE_WAY + ') is not in the data any more: check the pin by hand.');
{ // the origin is the middle of the office building's outline
  const ll = officeWay.nd.map((id) => nodes.get(id)); ORIGIN = [ll[0][0], ll[0][1]];
  const c = centroid(ll.slice(0, -1).map(project));
  ORIGIN = [ORIGIN[0] + c[0] / (rad * R * Math.cos(ORIGIN[1] * rad)), ORIGIN[1] - c[1] / (rad * R)];
}
const pts = (w) => w.nd.map((id) => nodes.get(id)).filter(Boolean).map(project);
const [x0, y1] = project([BBOX.w, BBOX.s]), [x1, y0] = project([BBOX.e, BBOX.n]);
const rect = { x0, y0, x1, y1 };
const tolFor = (l) => (Math.min(...l.map((p) => Math.hypot(p[0], p[1]))) < 600 ? 0.3 : 1.6);
const near = (l) => l.some((p) => Math.hypot(p[0], p[1]) < NEAR);

const MAJOR = new Set(['motorway', 'trunk', 'primary', 'secondary', 'motorway_link', 'trunk_link', 'primary_link', 'secondary_link']);
const MID = new Set(['tertiary', 'tertiary_link']);
const MINOR = new Set(['residential', 'unclassified', 'living_street']);
const L = { green: [], water: [], stream: [], major: [], mid: [], minor: [], service: [], buildings: [], parking: [], office: [] };
const named = new Map();   // road name -> { tier, lines }

const isGreen = (t) => t.leisure === 'golf_course' || t.leisure === 'park' || t.leisure === 'nature_reserve' || t.landuse === 'forest' || t.natural === 'wood' || t.landuse === 'recreation_ground';
const isWater = (t) => t.natural === 'water' || t.waterway === 'riverbank';
const inRelation = new Set();
for (const r of rels.values()) {
  if (r.tags.type !== 'multipolygon' || !(isGreen(r.tags) || isWater(r.tags))) continue;
  const outers = r.members.filter((m) => m.role !== 'inner').map((m) => ways.get(m.ref)).filter(Boolean);
  outers.forEach((w) => inRelation.add(w.id));
  for (const ring of join(outers.map(pts), true)) (isWater(r.tags) ? L.water : L.green).push(ring);
}
for (const w of ways.values()) {
  const t = w.tags, l = pts(w); if (l.length < 2) continue;
  const closed = w.nd[0] === w.nd[w.nd.length - 1] && l.length > 3;
  if (w.id === OFFICE_WAY) { L.office.push(l); continue; }
  if (t.highway) {
    if (t.area === 'yes') continue;
    const tier = MAJOR.has(t.highway) ? 'major' : MID.has(t.highway) ? 'mid' : MINOR.has(t.highway) ? 'minor' : t.highway === 'service' && t.access !== 'private' && near(l) ? 'service' : null;
    if (!tier) continue;
    L[tier].push(l);
    if (t.name && tier !== 'service') { if (!named.has(t.name)) named.set(t.name, { tier, lines: [] }); named.get(t.name).lines.push(l); }
  } else if (t.waterway === 'stream' || t.waterway === 'river') L.stream.push(l);
  else if (closed && isWater(t)) L.water.push(l);
  else if (closed && isGreen(t) && !inRelation.has(w.id)) L.green.push(l);
  else if (closed && t.building && near(l)) L.buildings.push(l);
  else if (closed && t.amenity === 'parking' && near(l)) L.parking.push(l);
}

const layers = {};
for (const k of ['green', 'water', 'buildings', 'parking', 'office']) {
  const rings = L[k].map((r) => clipRing(r.slice(0, -1), rect)).filter(Boolean).map((r) => simplifyRing(r, k === 'green' ? 2.5 : tolFor(r))).filter((r) => r.length > 2);
  layers[k] = pathData(rings, true);
}
for (const k of ['stream', 'major', 'mid', 'minor', 'service']) layers[k] = pathData(L[k].flatMap((l) => clipLine(l, rect)).map((l) => simplify(l, tolFor(l))), false);

/* the way in: from Muirfield Drive down Tain Drive, into the car park, and across to the building */
const tain = pts(ways.get(TAIN_DRIVE_WAY)), aisle = pts(ways.get(CAR_PARK_AISLE_WAY));
if (tain[0][1] > tain[tain.length - 1][1]) tain.reverse();           // start at the north end, at Muirfield Drive
const turn = tain.reduce((b, p, i) => (dist(p, aisle[0]) < dist(tain[b], aisle[0]) ? i : b), 0);
let best = { d: Infinity };
for (let i = 1; i < aisle.length; i++) { // the point of the aisle nearest the pin
  const a = aisle[i - 1], b = aisle[i], dx = b[0] - a[0], dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, -(a[0] * dx + a[1] * dy) / (dx * dx + dy * dy))), p = [a[0] + t * dx, a[1] + t * dy], d = Math.hypot(p[0], p[1]);
  if (d < best.d) best = { d, i, p };
}
const drive = tain.slice(0, turn + 1).concat(aisle.slice(1, best.i), [best.p]);
/* the walk ends at the edge of the building, not its middle */
const ring = L.office[0];
let door = [0, 0], dd = Infinity;
for (let i = 1; i < ring.length; i++) { const a = ring[i - 1], b = ring[i], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((best.p[0] - a[0]) * dx + (best.p[1] - a[1]) * dy) / (dx * dx + dy * dy))), p = [a[0] + t * dx, a[1] + t * dy], d = dist(p, best.p); if (d < dd) { dd = d; door = p; } }
layers.route = pathData([drive], false);
layers.walk = pathData([[best.p, door]], false);

/* street names: one label on the longest run of each street (major roads repeat along their length) */
const labels = [];
for (const [name, { tier, lines }] of named) {
  const chains = join(lines.flatMap((l) => clipLine(l, rect)), false).map((c) => ({ c, len: lineLength(c) })).sort((a, b) => b.len - a.len);
  const placed = [];
  for (let { c, len } of chains) {
    if (dist(c[0], c[c.length - 1]) < 1 && c.length > 3) { c = c.slice(0, Math.ceil(c.length * 0.6)); len = lineLength(c); }   // a loop: label one side of it
    const mid = c[Math.floor(c.length / 2)];
    const gap = tier === 'major' ? 1100 : tier === 'mid' ? 900 : Infinity;
    if (placed.some((p) => dist(p, mid) < gap) || (placed.length && gap === Infinity)) continue;
    if (len < 60) continue;
    placed.push(mid);
    if (tier === 'minor') {
      /* a small street: the name is set straight, on the straightest 80 metres near the middle of the street */
      const at = (s) => { let acc = 0; for (let i = 1; i < c.length; i++) { const seg = dist(c[i - 1], c[i]); if (acc + seg >= s) { const t = seg ? (s - acc) / seg : 0; return [c[i - 1][0] + (c[i][0] - c[i - 1][0]) * t, c[i - 1][1] + (c[i][1] - c[i - 1][1]) * t]; } acc += seg; } return c[c.length - 1]; };
      const win = Math.min(80, len); let pick = null;
      for (let s = 0; s <= len - win + 0.01; s += 8) {
        const a = at(s), b = at(s + win), dx = b[0] - a[0], dy = b[1] - a[1], chord = Math.hypot(dx, dy) || 1; let dev = 0;
        for (let q = s; q <= s + win; q += 8) { const m = at(q); dev = Math.max(dev, Math.abs((m[0] - a[0]) * dy - (m[1] - a[1]) * dx) / chord); }
        const score = dev + Math.abs(s + win / 2 - len / 2) * 0.03;
        if (!pick || score < pick.score) pick = { score, a, b, m: at(s + win / 2) };
      }
      let ang = Math.atan2(pick.b[1] - pick.a[1], pick.b[0] - pick.a[0]) * 180 / Math.PI;
      if (ang > 90) ang -= 180; else if (ang < -90) ang += 180;
      labels.push({ n: name, t: tier, len: Math.round(len), x: Math.round(pick.m[0] * 10) / 10, y: Math.round(pick.m[1] * 10) / 10, a: Math.round(ang), ...(name === ways.get(TAIN_DRIVE_WAY).tags.name ? { beside: 1 } : {}) });   // 'beside': the way in is drawn along this street, so its name sits next to it
      continue;
    }
    /* a larger road: the name follows the middle stretch of the road */
    const want = tier === 'mid' ? 700 : 900; let l = c;
    if (len > want) {
      const from = (len - want) / 2, to = from + want; let s = 0; l = [];
      for (let i = 1; i < c.length; i++) { const seg = dist(c[i - 1], c[i]); if (s + seg >= from && s <= to) { if (!l.length) l.push(c[i - 1]); l.push(c[i]); } s += seg; }
    }
    if (l[0][0] > l[l.length - 1][0]) l = l.slice().reverse();        // read left to right
    l = simplify(l, 5);
    const run = lineLength(l);
    if (run < 45) continue;
    labels.push({ n: name, t: tier, d: pathData([l], false), len: Math.round(run), x: Math.round(mid[0]), y: Math.round(mid[1]) });
  }
}
labels.sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y));

const round = (v) => Math.round(v * 10) / 10;
const data = {
  source: 'OpenStreetMap contributors, ODbL. Made by tools/make-map.mjs; do not edit by hand.',
  made: new Date().toISOString().slice(0, 10),
  pin: { lat: +ORIGIN[1].toFixed(6), lon: +ORIGIN[0].toFixed(6), way: OFFICE_WAY },
  box: [round(x0), round(y0), round(x1), round(y1)],
  routeBox: [round(Math.min(...drive.map((p) => p[0]), 0)), round(Math.min(...drive.map((p) => p[1]), 0)), round(Math.max(...drive.map((p) => p[0]), 0)), round(Math.max(...drive.map((p) => p[1]), 0))],
  door: door.map(round),
  layers, labels,
};
fs.writeFileSync(OUT, JSON.stringify(data));
console.log('pin', data.pin, '\nbox (m)', data.box, '\nroute', layers.route, '| walk', layers.walk);
for (const [k, v] of Object.entries(layers)) console.log(k.padEnd(10), (v.length / 1024).toFixed(1) + ' KB');
console.log('labels', labels.length, '\n' + labels.map((l) => l.t[1] + ' ' + l.n + ' ' + l.len).join(' · '));
console.log('wrote', path.relative(process.cwd(), OUT), (fs.statSync(OUT).size / 1024).toFixed(0) + ' KB');
