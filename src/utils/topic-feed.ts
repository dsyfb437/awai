import { APP_BLOG } from 'astrowind:config';
import { getAsset } from './permalinks';
import { topicSlug } from './series';
import { ui } from './ui';

export type Topic = { type: 'category' | 'tag'; name: string };
export type Format = 'rss' | 'atom';
export const hasTopicFeeds = APP_BLOG.feed.topics && APP_BLOG.isEnabled && APP_BLOG.post.isEnabled;

export function feedPath(topic: Topic, format: Format) {
  return getAsset(['feeds', topic.type, topicSlug(topic.name), format + '.xml'].join('/'));
}

export function topicsOf(data: { category?: string | null; tags?: string[] }): Topic[] {
  const topics: Topic[] = [];
  if (APP_BLOG.category.isEnabled)
    topics.push({ type: 'category', name: data.category || ui('未分类', 'Uncategorized') });
  if (APP_BLOG.tag.isEnabled) for (const name of new Set(data.tags)) topics.push({ type: 'tag', name });
  return topics;
}
