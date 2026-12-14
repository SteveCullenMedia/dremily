// Lighter copies of the photographs.
//
//   node tools/make-images.mjs            regenerate every copy in public/img/w/ from public/img/*.jpg
//   node tools/make-images.mjs --check    regenerate in memory and compare with the committed copies
//   node tools/make-images.mjs --srcset   only print the srcset value for each photo
//
// The originals in public/img/ are never written to. Each one is resized (Lanczos, no sharpening,
// no cropping, no colour change) to a ladder of widths and saved as a JPEG in public/img/w/ under
// the name <photo>-<width>.jpg. The pages list the copies in `srcset`; `src` stays the original.
//
// Why JPEG and not WebP: an <img srcset> has no fallback for a browser that cannot decode a
// format (`src` is only used by browsers without srcset at all), and the pages keep a bare <img>.
// Every browser reads JPEG, so no browser can be handed a file it cannot show. The first round
// used WebP; at the same fidelity these JPEGs are about a fifth heavier (notes/photos.md).
//
// Quality is set by result, not by a fixed number: every copy is decoded again and compared with
// the same resize kept lossless (structural similarity on 8x8 windows). Two encoders are tried
// (mozjpeg's and the standard one, both 4:2:0 like the originals), from quality 86 upwards one
// step at a time, and the lightest file whose mean is at least MEAN and whose worst 1% of windows
// is at least WORST is kept. At the original's own width a re-encoded copy is kept only if it is
// at least a fifth smaller than the original file; otherwise the original itself is the largest
// entry of the srcset, untouched.
// A copy that is not at least 15% lighter than the next larger one is not made (some of these
// photos are grainy, and a faithful copy at 960 wide can weigh as much as the 1200 original).
//
// The same sharp version gives the same bytes; tools/images-manifest.json records each copy's
// size, quality, similarity and SHA-256 so that --check can tell. To re-process a replaced photo:
// put the new file in public/img/ under the same name, run this, update width/height on its <img>
// if the dimensions changed, paste the printed srcset, and run the checks in notes/photos.md.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const sharp = require('sharp');   // a dependency of Astro; already in node_modules

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(here, '../public/img');
const OUT = path.join(SRC, 'w');
const MANIFEST = path.join(here, 'images-manifest.json');

export const LADDER = [240, 320, 400, 480, 560, 640, 720, 800, 900, 1000, 1100, 1200, 1350];   // plus each photo's own width
const QUALITIES = [86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97];
const ENCODERS = { mozjpeg: { mozjpeg: true }, standard: { mozjpeg: false, progressive: true, optimiseCoding: true } };
const MEAN = 0.985, WORST = 0.93;
const KEEP_FULL_WIDTH_IF = 0.8;   // of the original's bytes
const WORTH_IT = 0.85;            // of the next larger copy's bytes

/** Structural similarity of two raw RGB buffers, on luma, 8x8 windows every 4 pixels. */
export function similarity(a, b, w, h) {
  const luma = (buf) => { const y = new Float32Array(w * h); for (let i = 0, j = 0; i < w * h; i++, j += 3) y[i] = 0.2126 * buf[j] + 0.7152 * buf[j + 1] + 0.0722 * buf[j + 2]; return y; };
  const ya = luma(a), yb = luma(b), C1 = 6.5025, C2 = 58.5225, vals = [];
  for (let y0 = 0; y0 + 8 <= h; y0 += 4) for (let x0 = 0; x0 + 8 <= w; x0 += 4) {
    let sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0;
    for (let y = y0; y < y0 + 8; y++) for (let x = x0; x < x0 + 8; x++) { const p = ya[y * w + x], q = yb[y * w + x]; sa += p; sb += q; saa += p * p; sbb += q * q; sab += p * q; }
    const ma = sa / 64, mb = sb / 64, va = saa / 64 - ma * ma, vb = sbb / 64 - mb * mb, cov = sab / 64 - ma * mb;
    vals.push(((2 * ma * mb + C1) * (2 * cov + C2)) / ((ma * ma + mb * mb + C1) * (va + vb + C2)));
  }
  vals.sort((p, q) => p - q);
  const n = w * h; let dr = 0, dg = 0, db = 0;
  for (let j = 0; j < n * 3; j += 3) { dr += b[j] - a[j]; dg += b[j + 1] - a[j + 1]; db += b[j + 2] - a[j + 2]; }
  return { mean: vals.reduce((s, v) => s + v, 0) / vals.length, worst: vals[Math.floor(vals.length * 0.01)], shift: [dr / n, dg / n, db / n] };
}

export function photos() {
  return fs.readdirSync(SRC).filter((f) => /\.jpe?g$/i.test(f)).sort();
}

async function copiesOf(file) {
  const src = path.join(SRC, file), name = file.replace(/\.jpe?g$/i, '');
  const original = fs.readFileSync(src);
  const meta = await sharp(original).metadata();
  if (meta.orientation && meta.orientation !== 1) throw new Error(file + ': has an EXIF rotation; save it upright first');
  if (meta.icc) console.warn(file + ': carries a colour profile; it is converted to sRGB for the copies. Check the colours.');
  const widths = [...LADDER.filter((w) => w <= meta.width * 0.9), meta.width];
  const out = [];
  for (const w of widths) {
    const full = w === meta.width;
    // decode -> (resize) -> sRGB pixels. toColourspace is a no-op for the untagged sRGB originals.
    const pixels = () => { let p = sharp(original).toColourspace('srgb'); if (!full) p = p.resize({ width: w, kernel: 'lanczos3' }); return p; };
    const ref = await pixels().removeAlpha().raw().toBuffer({ resolveWithObject: true });
    let pick = null, last = null;
    for (const [encoder, options] of Object.entries(ENCODERS)) for (const quality of QUALITIES) {
      const buf = await pixels().jpeg({ quality, chromaSubsampling: '4:2:0', ...options }).toBuffer();
      const back = await sharp(buf).removeAlpha().raw().toBuffer();
      const s = similarity(ref.data, back, ref.info.width, ref.info.height);
      last = { buf, quality, encoder, ...s };
      if (s.mean >= MEAN && s.worst >= WORST) { if (!pick || buf.length < pick.buf.length) pick = last; break; }
    }
    pick ??= last;   // neither encoder reached the target by the top quality: keep the top one
    const row = { photo: file, width: w, height: ref.info.height, quality: pick.quality, encoder: pick.encoder, mean: +pick.mean.toFixed(4), worst: +pick.worst.toFixed(3), shift: pick.shift.map((v) => +v.toFixed(2)) };
    if (full && pick.buf.length > original.length * KEEP_FULL_WIDTH_IF) out.push({ ...row, file: null, url: '/img/' + file, bytes: original.length, quality: null, encoder: null, mean: 1, worst: 1, shift: [0, 0, 0], note: `original kept: a copy at quality ${pick.quality} would be ${pick.buf.length} bytes` });
    else out.push({ ...row, file: `${name}-${w}.jpg`, url: `/img/w/${name}-${w}.jpg`, bytes: pick.buf.length, sha256: crypto.createHash('sha256').update(pick.buf).digest('hex'), buf: pick.buf });
  }
  // a smaller copy has to earn its place: it is dropped unless it is clearly lighter than the next one up
  const kept = [];
  for (const c of out.reverse()) if (!kept.length || c.bytes <= kept[0].bytes * WORTH_IT) kept.unshift(c);
  return { photo: file, width: meta.width, height: meta.height, bytes: original.length, copies: kept };
}

export const srcsetOf = (entry) => entry.copies.map((c) => `${c.url} ${c.width}w`).join(', ');

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const mode = process.argv[2] || '';
  if (mode === '--srcset') {
    for (const e of JSON.parse(fs.readFileSync(MANIFEST, 'utf8')).photos) console.log(`${e.photo}\n  srcset="${srcsetOf(e)}"\n`);
    process.exit(0);
  }
  const entries = [];
  for (const f of photos()) { entries.push(await copiesOf(f)); process.stderr.write('.'); }
  process.stderr.write('\n');
  const strip = (e) => ({ ...e, copies: e.copies.map(({ buf, ...c }) => c) });
  const manifest = { made_with: { sharp: sharp.versions.sharp, libvips: sharp.versions.vips, mozjpeg: sharp.versions.mozjpeg }, ladder: LADDER, photos: entries.map(strip) };

  if (mode === '--check') {
    const have = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
    let bad = 0;
    const want = new Set();
    for (const e of entries) for (const c of e.copies) {
      if (!c.file) continue;
      want.add(c.file);
      const p = path.join(OUT, c.file);
      if (!fs.existsSync(p)) { console.log('missing   ' + c.file); bad++; continue; }
      if (crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex') !== c.sha256) { console.log('different ' + c.file); bad++; }
    }
    for (const f of fs.readdirSync(OUT)) if (!want.has(f)) { console.log('stale     ' + f); bad++; }
    if (JSON.stringify(have.photos) !== JSON.stringify(manifest.photos)) { console.log('tools/images-manifest.json is out of date'); bad++; }
    console.log(bad ? `${bad} problems (made with sharp ${have.made_with.sharp}; this is ${sharp.versions.sharp})` : `all ${want.size} copies match a fresh run`);
    process.exit(bad ? 1 : 0);
  }

  fs.mkdirSync(OUT, { recursive: true });
  const want = new Set();
  for (const e of entries) for (const c of e.copies) if (c.file) { want.add(c.file); fs.writeFileSync(path.join(OUT, c.file), c.buf); }
  for (const f of fs.readdirSync(OUT)) if (!want.has(f)) fs.unlinkSync(path.join(OUT, f));
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1) + '\n');
  for (const e of manifest.photos) {
    console.log(`${e.photo}  ${e.width}x${e.height}  ${e.bytes} bytes`);
    for (const c of e.copies) console.log(`   ${String(c.width).padStart(5)}w ${String(c.bytes).padStart(7)} bytes  ` + (c.file ? `q${c.quality} ${c.encoder}  similarity ${c.mean.toFixed(4)} (worst 1%: ${c.worst.toFixed(3)})  colour shift ${c.shift.join(' ')}` : c.note));
    console.log(`   srcset="${srcsetOf(e)}"\n`);
  }
}
