import type { APIContext } from 'astro';
import { publishedEntries } from '~/utils/blog';
import { serveFeed } from '~/utils/serve-feed';
import { hasTopicFeeds, topicsOf, type Format, type Topic } from '~/utils/topic-feed';
import { topicSlug } from '~/utils/series';

export async function getStaticPaths() {
  if (!hasTopicFeeds) return [];
  const unique = new Map<string, Topic>();
  for (const { data } of await publishedEntries()) {
    if (data.password) continue;
    for (const topic of topicsOf(data)) unique.set(topic.type + '/' + topic.name, topic);
  }
  return [...unique.values()].flatMap((topic) =>
    (['rss', 'atom'] as const).map((format) => ({
      params: { kind: topic.type, topic: topicSlug(topic.name), format },
      props: { topic, format },
    }))
  );
}
export function GET({ site, props }: APIContext<{ topic: Topic; format: Format }>) {
  return serveFeed(site, props.format, props.topic);
}
