import type { Post } from '~/types';
import { createHash } from 'node:crypto';
import slugify from 'limax';
import { groupSeries } from './post-navigation.ts';

// Keep identifiers independent of enumeration order. A new name like C# must
// never take over an existing feed for C++, even on case-insensitive hosts.
export function topicSlug(name: string) {
  const short = slugify(name).slice(0, 60).replace(/-+$/, '');
  if (short === name && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(short)) return short;
  return (short || 'topic') + '_' + createHash('sha256').update(name).digest('hex').slice(0, 10);
}

export function seriesCatalog(posts: Post[]) {
  const rows = new Map<string, { slug: string; description?: string; image?: string; posts: Post[] }>();
  const taken = new Map<string, string>();
  for (const [name, group] of groupSeries(posts.filter((p) => !p.draft && !p.protection))) {
    const pick = (key: 'seriesSlug' | 'seriesDescription' | 'seriesImage') => {
      const values = new Set(group.map((p) => p[key]).filter(Boolean));
      if (values.size > 1) throw new Error(name + ' 的 ' + key + ' 不一致，请在一篇文章中指定，或统一写法。');
      return values.values().next().value;
    };
    const slug = pick('seriesSlug') || topicSlug(name);
    if (taken.has(slug))
      throw new Error(
        '系列地址重复 /series/' + slug + '，请为「' + taken.get(slug) + '」和「' + name + '」指定不同的 seriesSlug。'
      );
    taken.set(slug, name);
    rows.set(name, { slug, description: pick('seriesDescription'), image: pick('seriesImage'), posts: group });
  }
  return rows;
}
