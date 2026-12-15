/* /seasons/…: the seasonal header's files (the script that picks today's theme, and each theme's
   stylesheet and layer). Written by the build from src/seasons/files.ts. With the master switch off
   (src/data/seasons.ts) the list is empty and this writes nothing. */
import type { APIRoute, GetStaticPaths } from 'astro';
import { FILES } from '../../seasons/files';

export const getStaticPaths: GetStaticPaths = () => Object.keys(FILES).map((file) => ({ params: { file } }));

export const GET: APIRoute = ({ params }) => {
  const file = FILES[params.file ?? ''];
  if (!file) return new Response('Not found', { status: 404 });
  return new Response(file.body, { headers: { 'Content-Type': file.type } });
};
