/* Everything under /stats/ is private: HTTP Basic Auth with the STATS_PASSWORD secret, refused
   when the secret is not set, never cached, never indexed. See notes/analytics.md. */
import { refuse, privateHeaders } from '../_lib/shared.js';

export async function onRequest(context) {
  const no = await refuse(context.request, context.env);
  if (no) return no;
  const res = await context.next();
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(privateHeaders())) out.headers.set(k, v);
  out.headers.delete('ETag'); out.headers.delete('Last-Modified');
  return out;
}
