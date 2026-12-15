// Seasonal header themes: the master switch, checked.
//
//   node tools/seasons-off.mjs               builds twice (switch off, switch on) into a temporary folder and compares
//   node tools/seasons-off.mjs --base DIR    also compares the switched-off build with DIR, a build of the site
//                                            from before the themes existed, file by file
//
// With the switch off the build must hold nothing seasonal: no /seasons/ folder, no script tag, no mention of a
// season in any page, script or stylesheet. And the switched-on build must differ from it only by the files under
// /seasons/ and by one script tag in each page's <head>.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { root } from './seasons-lib.mjs';

const args = process.argv.slice(2); const baseAt = args.indexOf('--base'); const baseDir = baseAt >= 0 ? path.resolve(args[baseAt + 1]) : null;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'seasons-off-'));
const build = (name, env) => { const out = path.join(tmp, name); execFileSync(process.execPath, [fs.realpathSync(path.join(root, 'node_modules/.bin/astro')), 'build', '--outDir', out, '--silent'], { cwd: root, env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', ...env }, stdio: ['ignore', 'ignore', 'inherit'] }); return out; };
const walk = (dir, base = dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(dir, e.name), base) : [path.relative(base, path.join(dir, e.name))]).sort();
let fails = 0; const check = (ok, label, detail = '') => { console.log((ok ? '  ok   ' : '  FAIL ') + label + (detail ? (ok ? '  ' : ': ') + detail : '')); if (!ok) fails++; };

console.log('Building with the switch off, then on ...');
const off = build('off', { SITE_SEASONS: 'off' }), on = build('on', { SITE_SEASONS: '' });
const offFiles = walk(off), onFiles = walk(on);

console.log('Switch off');
check(!fs.existsSync(path.join(off, 'seasons')), 'there is no /seasons/ folder');
const mentions = offFiles.filter((f) => /\.(html|js|css|xml|txt)$/.test(f)).filter((f) => /data-season|\/seasons\/|season\.[0-9a-f]{8}\.js/.test(fs.readFileSync(path.join(off, f), 'utf8')));
check(mentions.length === 0, 'no page, script or stylesheet mentions a season', mentions.join(', '));
const pages = offFiles.filter((f) => f.endsWith('.html'));
check(pages.every((f) => !/<script[^>]*seasons?/.test(fs.readFileSync(path.join(off, f), 'utf8'))), `none of the ${pages.length} pages has the script tag`);

console.log('Switch on, compared with switch off');
const seasonal = onFiles.filter((f) => f.startsWith('seasons' + path.sep));
check(seasonal.length > 0 && JSON.stringify(onFiles.filter((f) => !f.startsWith('seasons' + path.sep))) === JSON.stringify(offFiles), `the only added files are the ${seasonal.length} under /seasons/`);
let same = 0, tagOnly = 0; const other = [];
const TAG = /<script src="\/seasons\/season\.[0-9a-f]{8}\.js"><\/script>/;
for (const f of offFiles) {
  const a = fs.readFileSync(path.join(off, f)), b = fs.readFileSync(path.join(on, f));
  if (a.equals(b)) same++;
  else if (f.endsWith('.html') && b.toString().replace(TAG, '') === a.toString() && TAG.test(b.toString())) tagOnly++;
  else other.push(f);
}
check(other.length === 0, `every other file is identical (${same}), and ${tagOnly} pages differ by the one script tag in the <head> and nothing else`, other.join(', '));
check(tagOnly === pages.filter((f) => /<header class="header"/.test(fs.readFileSync(path.join(off, f), 'utf8'))).length, 'every page that has the header has the tag');

if (baseDir) {
  console.log('Switch off, compared with the site as it was (' + baseDir + ')');
  const baseFiles = walk(baseDir);
  check(JSON.stringify(baseFiles) === JSON.stringify(offFiles), `the same ${baseFiles.length} files`, [...offFiles.filter((f) => !baseFiles.includes(f)), ...baseFiles.filter((f) => !offFiles.includes(f))].join(', '));
  const changed = baseFiles.filter((f) => offFiles.includes(f) && !fs.readFileSync(path.join(baseDir, f)).equals(fs.readFileSync(path.join(off, f))));
  const pagesChanged = changed.filter((f) => f.endsWith('.html'));
  check(pagesChanged.length === 0, `every page is byte for byte what it was (${baseFiles.filter((f) => f.endsWith('.html')).length} pages)`, pagesChanged.join(', '));
  const rest = changed.filter((f) => f !== '_headers' && !f.endsWith('.html'));
  check(rest.length === 0, 'every script, stylesheet, font and image is byte for byte what it was', rest.join(', '));
  if (changed.includes('_headers')) console.log('  note   _headers differs: it now carries the cache rule for /seasons/ (it matches nothing while the switch is off)');
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(fails ? `\n${fails} failed.` : '\nAll passed.');
process.exit(fails ? 1 : 0);
