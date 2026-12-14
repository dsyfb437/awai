import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE, METADATA, I18N } from 'astrowind:config';
import { feedEntries, includeFeedContent, escapeXml } from '~/utils/feed';
import { getHomePermalink } from '~/utils/permalinks';
import { postAuthor } from '~/utils/blog';

function creatorElement(author?: string) {
  return author ? `<dc:creator>${escapeXml(author)}</dc:creator>` : '';
}

export async function GET({ site }: APIContext) {
  if (!site) throw new Error('Configure site.site before building the feeds.');
  const origin = site;
  const entries = await feedEntries(origin);
  return rss({
    title: SITE.name,
    description: METADATA.description || SITE.name,
    site: new URL(getHomePermalink(), origin),
    xmlns: { dc: 'http://purl.org/dc/elements/1.1/' },
    customData: `<language>${escapeXml(I18N.language)}</language>${creatorElement(SITE.author)}`,
    items: entries.map(({ post, title, published, description, link, content }) => ({
      title,
      pubDate: published,
      description,
      link,
      ...(includeFeedContent ? { content } : {}),
      customData: creatorElement(postAuthor(post)),
    })),
    trailingSlash: SITE.trailingSlash,
  });
}
