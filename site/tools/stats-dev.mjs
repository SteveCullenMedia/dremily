// The site with its counting and statistics page, running locally the way Cloudflare Pages runs it.
//
//   npm run build && npm run stats:dev            http://127.0.0.1:8788/stats/   (any user name, password "local-only")
//   npm run stats:dev -- --sample                 the same, with made-up sample numbers loaded first
//
// The local database lives in a temporary folder (or in STATS_DIR if set). Nothing is deployed and no
// Cloudflare account is contacted. The password here is for this local copy only.
import { tempDir, migrate, startPages } from './stats-lib.mjs';
import { seed } from './stats-seed.mjs';

const dir = process.env.STATS_DIR || tempDir('dremily-stats-local');
migrate(dir);
if (process.argv.includes('--sample')) seed(dir);
const server = await startPages({ dir, password: process.env.STATS_PASSWORD || 'local-only', quiet: false });
console.log('\nStatistics page: ' + server.url + '/stats/   (password: ' + (process.env.STATS_PASSWORD ? 'from STATS_PASSWORD' : '"local-only"') + ')\nLocal database: ' + dir + '\n');
process.on('SIGINT', async () => { await server.stop(); process.exit(0); });
