import type { APIContext } from 'astro';
import { SITE, METADATA } from 'astrowind:config';
import { feedEntries, includeFeedContent, buildAtomFeed } from '~/utils/feed';
export async function GET({ site }: APIContext) {
  if (!site) throw new Error('Configure site.site before building the feeds.');
  const origin = site;
  const xml = buildAtomFeed({
    site: origin,
    title: SITE.name,
    subtitle: METADATA.description || SITE.name,
    authorName: SITE.author || SITE.name,
    generator: 'Astro',
    entries: await feedEntries(origin),
    includeContent: includeFeedContent,
  });
  return new Response(xml, { headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } });
}
