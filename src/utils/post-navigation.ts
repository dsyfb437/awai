import type { Post, PostLink } from '~/types';

// The home page may pin older posts. Keep the source array chronological for feeds and navigation.
export function listOrder(posts: Post[]) {
  return [...posts].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
}

export function groupSeries(posts: Post[]) {
  const groups = new Map<string, Post[]>();
  for (const post of posts) {
    if (!post.series) continue;
    if (!groups.has(post.series)) groups.set(post.series, []);
    groups.get(post.series)!.push(post);
  }
  for (const group of groups.values()) {
    group.sort(
      (a, b) =>
        (a.seriesOrder ?? Infinity) - (b.seriesOrder ?? Infinity) ||
        b.publishDate.valueOf() - a.publishDate.valueOf() ||
        a.title.localeCompare(b.title, 'zh-CN')
    );
  }
  return groups;
}

function link({ title, permalink }: Post): PostLink {
  return { title, permalink };
}

export function withPostLinks(posts: Post[], options: { showNavigation: boolean; showSeries: boolean }) {
  const series = new Map<string, PostLink[]>();
  if (options.showSeries) {
    for (const [name, group] of groupSeries(posts.filter((p) => !p.draft && !p.protection))) {
      if (group.length > 1) series.set(name, group.map(link));
    }
  }
  const links = options.showNavigation ? posts.map(link) : [];
  return posts.map((post, index) => ({
    ...post,
    previous: links[index + 1],
    next: links[index - 1],
    seriesPosts: !post.protection && !post.draft && post.series ? series.get(post.series) : undefined,
  }));
}
