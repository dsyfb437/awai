import type { APIRoute } from 'astro';
import { readFile } from 'node:fs/promises';
import { english } from '~/utils/ui';
import { getAsset } from '~/utils/permalinks';

// The official demo links to one published sample, in the reader's language.
export const GET: APIRoute = async () => {
  const folder = english ? 'src/content/locales/en' : 'src/content';
  const source = await readFile(folder + '/posts/examples/postcard.md', 'utf8');
  return Response.json({
    markdown: source.replace('image: /media/notebook.webp', 'image: notebook.webp'),
    images: { 'notebook.webp': getAsset('media/notebook.webp') },
  });
};
