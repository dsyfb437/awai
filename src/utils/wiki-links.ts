import { calendarDay } from './post-date.ts';
import { slug } from 'github-slugger';
import { h } from 'hastscript';
import { toHtml } from 'hast-util-to-html';
import type { Post } from '~/types';

function pathName(input: string) {
  return input
    .trim()
    .replaceAll('\\', '/')
    .replace(/^\.?\//, '')
    .replace(/\/+$/, '')
    .replace(/\.(mdx?|markdown)$/i, '');
}

function unique(map: Map<string, Post | null>, name: string, post: Post) {
  if (name) map.set(name, map.has(name) && map.get(name) !== post ? null : post);
}

// Only index entries accepted by the active collection and publication policy.
// The id (including custom slug) wins over the file, then a unique short name.
export function indexWikiPosts(posts: Post[]) {
  const ids = new Map<string, Post | null>();
  const files = new Map<string, Post | null>();
  const names = new Map<string, Post | null>();
  const titles = new Map<string, Post | null>();
  for (const post of posts) {
    if (post.draft) continue;
    const path = pathName(post.sourcePath ?? '');
    unique(ids, post.id, post);
    unique(files, path, post);
    if (path.endsWith('/index')) unique(files, path.slice(0, -6), post);
    unique(names, path.split('/').at(-1)!, post);
    unique(titles, post.title.trim(), post);
  }
  return (target: string) => {
    const name = pathName(target);
    if (!name || /^(?:\/|[a-z][a-z\d+.-]*:)|(?:^|\/)\.{1,2}(?:\/|$)/i.test(name)) return;
    const key = name.replace(/^posts\//, '');
    for (const [map, value] of [
      [ids, name],
      [files, name],
      [ids, key],
      [files, key],
      [names, key],
      [titles, name],
    ] as const) {
      if (map.has(value)) return map.get(value) ?? undefined;
    }
  };
}

function card(post: Post, href: string, title: string, english: boolean, timeZone: string, passwordLabel?: string) {
  const date = calendarDay(post.publishDate, timeZone, post.publishDay);
  const meta = [date, post.category?.title].filter(Boolean).join(' · ');
  const img = typeof post.image === 'string' ? post.image : post.image?.src;
  const cover = img && /^(?:\/(?!\/)|https?:\/\/)/i.test(img) && !post.protection;
  const description = post.protection
    ? (passwordLabel ?? (english ? 'This post requires a password.' : '这篇文章需要密码。'))
    : post.excerpt;
  return h('a.post-reference.not-prose', { href, dataPagefindIgnore: true }, [
    h('span.reference-copy', [
      h('strong', title),
      ...(description ? [h('span.reference-summary', description)] : []),
      h('small.reference-meta', [h('span', meta), ...(post.tags ?? []).map((tag) => h('span', '#' + tag.title))]),
    ]),
    ...(cover
      ? [
          h('img', {
            src: img,
            ...(post.imageSrcset ? { srcSet: post.imageSrcset, sizes: '10rem' } : {}),
            alt: '',
            loading: 'lazy',
            decoding: 'async',
            referrerPolicy: 'no-referrer',
            dataCoverFallbacks: post.imageFallbacks?.join(' ') ?? '',
          }),
        ]
      : []),
  ]);
}

interface WikiOptions {
  find: ReturnType<typeof indexWikiPosts>;
  url: (post: Post) => string;
  cards: boolean;
  english?: boolean;
  passwordLabel?: string;
  timeZone?: string;
}

export function resolveWikiLinks(
  html: string,
  { find, url, cards, english = false, passwordLabel, timeZone = 'UTC' }: WikiOptions
) {
  return html.replace(/<aw-ref data-wiki="([ci])([\w-]+)">[^<]*<\/aw-ref>/g, (_, kind, data) => {
    const raw = Buffer.from(data, 'base64url').toString('utf8');
    const [destination, ...labels] = raw.split('|');
    const [input, ...fragment] = destination.split('#');
    const heading = fragment.join('#').trim();
    const path = pathName(input);
    const post = input.trim() ? find(input) : undefined;
    const source = pathName(post?.sourcePath ?? '');
    const alias = labels.join('|').trim();
    const automatic = [destination.trim(), path, path.split('/').at(-1), source, source.split('/').at(-1)];
    const title =
      alias && !automatic.includes(alias) ? alias : [post?.title || input.trim(), heading].filter(Boolean).join('#');
    const target = post ? url(post) : '';
    // Don't manufacture a route for missing, ambiguous, or excluded posts.
    if (input.trim() && !/^\/(?!\/)/.test(target)) return toHtml({ type: 'text', value: title });
    const hash = heading ? slug(heading) : '';
    const href = target + (hash ? '#' + hash : '');
    if (!href) return toHtml({ type: 'text', value: title });
    if (kind === 'c' && cards && post && !heading)
      return toHtml(card(post, href, title, english, timeZone, passwordLabel));
    return toHtml(h('a', { href }, title));
  });
}
