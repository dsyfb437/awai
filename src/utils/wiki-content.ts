import { english } from './ui';
import { APP_BLOG, SITE } from 'astrowind:config';
import { fetchPosts } from './blog';
import { getPermalink } from './permalinks';
import { indexWikiPosts, resolveWikiLinks } from './wiki-links';

let index: ReturnType<typeof indexWikiPosts> | undefined;
export async function wikiContent(html: string, cards = APP_BLOG.post.postCards) {
  if (!APP_BLOG.post.wikiLinks || !html.includes('<aw-ref ')) return html;
  const find = import.meta.env.DEV
    ? indexWikiPosts(await fetchPosts())
    : (index ??= indexWikiPosts(await fetchPosts()));
  return resolveWikiLinks(html, {
    find,
    url: (post) => getPermalink(post.permalink, 'post'),
    cards,
    english,
    timeZone: SITE.timeZone,
  });
}
