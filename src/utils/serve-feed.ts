import rss from '@astrojs/rss';
import { SITE, METADATA, I18N } from 'astrowind:config';
import { feedEntries, includeFeedContent, buildAtomFeed, escapeXml, type FeedEntry } from './feed';
import { getHomePermalink, getPermalink, getAsset } from './permalinks';
import { postAuthor } from './blog';
import { feedPath, topicsOf, type Format, type Topic } from './topic-feed';

function creatorElement(author?: string) {
  return author ? '<dc:creator>' + escapeXml(author) + '</dc:creator>' : '';
}

// Build the index once per edition. Re-rendering every article for every tag
// would make an MDX-heavy blog dramatically slower to publish.
const index = new WeakMap<FeedEntry[], Map<string, FeedEntry[]>>();
function selected(entries: FeedEntry[], topic: Topic) {
  let byTopic = index.get(entries);
  if (!byTopic) {
    byTopic = new Map();
    for (const entry of entries) {
      if (entry.isPasswordProtected) continue;
      for (const { type, name } of topicsOf(entry.post.data)) {
        const key = type + '/' + name;
        const group = byTopic.get(key) ?? [];
        group.push(entry);
        byTopic.set(key, group);
      }
    }
    index.set(entries, byTopic);
  }
  return byTopic.get(topic.type + '/' + topic.name) ?? [];
}

export async function serveFeed(site: URL | undefined, format: Format, topic?: Topic) {
  if (!site) throw new Error('Configure site.site before building the feeds.');
  const all = await feedEntries(site);
  const entries = topic ? selected(all, topic) : all;
  const title = topic ? topic.name + ' — ' + SITE.name : SITE.name;
  const home = topic ? getPermalink(topic.name, topic.type) : getHomePermalink();
  const self = topic ? feedPath(topic, format) : getAsset(format + '.xml');
  const description = topic ? title : METADATA.description || SITE.name;
  if (format === 'atom') {
    const xml = buildAtomFeed({
      site,
      home,
      self,
      title,
      subtitle: description,
      authorName: SITE.author || SITE.name,
      generator: 'Astro',
      entries,
      includeContent: includeFeedContent,
    });
    return new Response(xml, { headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } });
  }
  return rss({
    title,
    description,
    site: new URL(home, site),
    xmlns: { dc: 'http://purl.org/dc/elements/1.1/', atom: 'http://www.w3.org/2005/Atom' },
    customData:
      '<language>' +
      escapeXml(I18N.language) +
      '</language>' +
      creatorElement(SITE.author) +
      '<atom:link href="' +
      escapeXml(new URL(self, site).href) +
      '" rel="self" type="application/rss+xml"/>',
    items: entries.map(({ post, title, published, description, link, content }) => ({
      title,
      pubDate: published,
      description,
      link: new URL(link, site).href,
      ...(includeFeedContent ? { content } : {}),
      customData: creatorElement(postAuthor(post)),
    })),
    // The RSS helper otherwise appends "/" to the value of ?tag=… .
    trailingSlash: topic ? false : SITE.trailingSlash,
  });
}
