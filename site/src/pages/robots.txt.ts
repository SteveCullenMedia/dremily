/* robots.txt. While the noindex flag is on (the default) every crawler is turned away. */
import type { APIRoute } from 'astro';
import { SITE_URL, NOINDEX } from '../data/site';

export const GET: APIRoute = () => {
  const body = NOINDEX
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
