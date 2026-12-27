import type { Post, PostLink } from '~/types';
import { indexWikiPosts } from './wiki-links.ts';

// Match the browser's destination, including the deployment base and the
// configured permalink. Ignore tracking parameters and section fragments.
export function reverseLinks(posts: Post[], url: (post: Post) => URL) {
  const result = new Map<string, PostLink[]>();
  const find = indexWikiPosts(posts);
  const pathKey = (u: URL) => {
    try {
      return decodeURI(u.pathname).normalize('NFC').replace(/\/+$/, '');
    } catch {
      return u.pathname;
    }
  };
  const visible = posts.filter((post) => !post.draft && !post.protection);
  const paths = new Map(visible.map((post) => [pathKey(url(post)), post]));
  for (const source of visible) {
    if (!source.outgoing) continue;
    const base = url(source);
    const targets = new Set<Post | undefined>();
    for (const name of source.outgoing.wiki) targets.add(find(name));
    for (const href of source.outgoing.links) {
      const target = URL.parse(href, base);
      if (target && target.origin === base.origin) targets.add(paths.get(pathKey(target)));
    }
    for (const target of targets) {
      if (!target || target === source || target.protection || target.draft) continue;
      const links = result.get(target.id) ?? [];
      links.push({ title: source.title, permalink: source.permalink });
      result.set(target.id, links);
    }
  }
  return result;
}
