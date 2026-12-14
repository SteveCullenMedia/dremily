// Tiny static servers for checking the build against the 0.4.2 preview. No dependencies.
//
//   node tools/serve.mjs            preview on :4401 (concepts/v0-4-2), production on :4402 (site/dist)
//
// The production server applies dist/_headers the way Cloudflare Pages does (so the Content
// Security Policy is really enforced during the checks), serves /404.html with status 404 for
// unknown addresses, and adds a trailing slash to directory addresses.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json' };

function parseHeaders(file) {
  if (!fs.existsSync(file)) return [];
  const rules = []; let cur = null;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) { cur = { pattern: line.trim(), headers: [] }; rules.push(cur); }
    else if (cur) { const i = line.indexOf(':'); cur.headers.push([line.slice(0, i).trim(), line.slice(i + 1).trim()]); }
  }
  return rules;
}
const matches = (pattern, p) => pattern.endsWith('*') ? p.startsWith(pattern.slice(0, -1)) : p === pattern;

export function serve(root, port, { pages = false } = {}) {
  const rules = pages ? parseHeaders(path.join(root, '_headers')) : [];
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    let p = decodeURIComponent(url.pathname);
    let file = path.join(root, p);
    if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
    let status = 200;
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      if (!p.endsWith('/')) { res.writeHead(308, { Location: p + '/' + url.search }).end(); return; }
      file = path.join(file, 'index.html');
    }
    if (!fs.existsSync(file)) {
      if (pages && fs.existsSync(path.join(root, '404.html'))) { file = path.join(root, '404.html'); status = 404; }
      else { res.writeHead(404).end('Not found'); return; }
    }
    const headers = { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' };
    for (const r of rules) if (matches(r.pattern, p)) for (const [k, v] of r.headers) { if (k !== 'Strict-Transport-Security') headers[k] = k === 'Content-Security-Policy' ? v.replace('; upgrade-insecure-requests', '') : v; }
    res.writeHead(status, headers);
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(port, '127.0.0.1', () => ok(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await serve(path.resolve(here, '../../concepts/v0-4-2'), 4401);
  await serve(path.resolve(here, '../dist'), 4402, { pages: true });
  console.log('preview    http://127.0.0.1:4401/\nproduction http://127.0.0.1:4402/');
}
