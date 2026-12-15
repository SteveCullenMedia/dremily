// Shared by the seasonal-header tools (seasons-list, seasons-test, seasons-check and the rest).
// Reads src/data/seasons.ts the way the build does and hands back the checked rules.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as engine from '../src/seasons/engine.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
export const root = path.resolve(here, '..');
export { engine };

/** The config file's two values. The file is plain JavaScript in a .ts file, so it is read as text. */
export async function loadConfig(file = path.join(root, 'src/data/seasons.ts')) {
  const text = fs.readFileSync(file, 'utf8');
  try { const m = await import('data:text/javascript;base64,' + Buffer.from(text).toString('base64')); return { enabled: m.enabled, themes: m.themes }; }
  catch (e) { throw new Error('src/data/seasons.ts could not be read (' + e.message + '). Keep it plain: the switch and the list, nothing else.'); }
}
/** The theme ids that have both files in src/seasons/. */
export function knownThemes() {
  const dir = path.join(root, 'src/seasons');
  return fs.readdirSync(dir).filter((f) => f.endsWith('.css')).map((f) => f.slice(0, -4)).filter((id) => fs.existsSync(path.join(dir, id + '.html'))).sort();
}
export async function loadRules() { const config = await loadConfig(); return { config, rules: engine.compile(config, knownThemes()), on: engine.switchedOn(config) }; }
