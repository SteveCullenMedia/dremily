import { defineConfig } from 'astro/config';

// Static output for Cloudflare Pages. No client framework, no server rendering, no integrations.
export default defineConfig({
  site: 'https://www.dremilypsych.com',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'never' },
  // The markup and stylesheets are carried over from the approved preview exactly, so nothing rewrites them.
  compressHTML: false,
  devToolbar: { enabled: false },
  vite: { build: { cssMinify: false, assetsInlineLimit: 0 } },
});
