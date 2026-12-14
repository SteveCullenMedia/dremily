// Shared by the statistics tools: the local Cloudflare Pages emulation (wrangler pages dev) with a
// local D1 database. Nothing here talks to a Cloudflare account, and no credentials are needed.
import { spawn, execFileSync } from 'node:child_process';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const SITE = path.resolve(here, '..');
export const DB_NAME = 'dremily-stats';
const WRANGLER = path.join(SITE, 'node_modules', '.bin', 'wrangler');
const ENV = { ...process.env, WRANGLER_SEND_METRICS: 'false', ASTRO_TELEMETRY_DISABLED: '1', CI: 'true', WRANGLER_HIDE_BANNER: 'true', NO_COLOR: '1' };

export function tempDir(name) { return fs.mkdtempSync(path.join(os.tmpdir(), name + '-')); }
function wrangler(args) { return execFileSync(WRANGLER, args, { cwd: SITE, env: ENV, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 }); }

/** Create the tables in the local database kept in `dir`. */
export function migrate(dir) { wrangler(['d1', 'migrations', 'apply', DB_NAME, '--local', '--persist-to', dir]); }
/** Run SQL against the local database; returns the rows of the last statement. */
export function sql(dir, command) {
  const out = wrangler(['d1', 'execute', DB_NAME, '--local', '--persist-to', dir, '--json', '--command', command]);
  const parsed = JSON.parse(out.slice(out.indexOf('[')));
  return parsed[parsed.length - 1].results;
}
export function sqlFile(dir, file) { wrangler(['d1', 'execute', DB_NAME, '--local', '--persist-to', dir, '--file', file]); }

/** Start `wrangler pages dev dist`. Pass password: null to run without the STATS_PASSWORD secret. */
export function startPages({ dir, port = 8788, password = null, quiet = true } = {}) {
  if (!fs.existsSync(path.join(SITE, 'dist', 'index.html'))) throw new Error('Build first: npm run build');
  const args = ['pages', 'dev', 'dist', '--port', String(port), '--ip', '127.0.0.1', '--persist-to', dir, '--show-interactive-dev-session=false'];
  if (password) args.push('--binding', 'STATS_PASSWORD=' + password);
  const child = spawn(WRANGLER, args, { cwd: SITE, env: ENV, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
  let log = '';
  const ready = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('wrangler did not start:\n' + log)), 60000);
    const on = (buf) => { const s = String(buf); log += s; if (!quiet) process.stdout.write(s); if (/Ready on http/.test(log)) { clearTimeout(timer); resolve(); } };
    child.stdout.on('data', on); child.stderr.on('data', on);
    child.on('exit', (code) => { clearTimeout(timer); reject(new Error('wrangler stopped (' + code + '):\n' + log)); });
  });
  const stop = () => new Promise((resolve) => {
    if (child.exitCode !== null) return resolve();
    child.on('exit', () => resolve());
    try { process.kill(-child.pid, 'SIGTERM'); } catch (e) { resolve(); }
    setTimeout(() => { try { process.kill(-child.pid, 'SIGKILL'); } catch (e) {} resolve(); }, 4000);
  });
  return ready.then(() => ({ url: 'http://127.0.0.1:' + port, stop, log: () => log }));
}
