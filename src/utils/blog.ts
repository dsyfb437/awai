import type { PaginateFunction } from 'astro';
import { getCollection, render } from 'astro:content';
import type { CollectionEntry } from 'astro:content';
import type { Post } from '~/types';
import { getPostExcerpt } from './post-excerpt';
import { listOrder, withPostLinks } from './post-navigation';
import { countPostCharacters } from '~/features/utils/site-stats';
import { APP_BLOG, SITE } from 'astrowind:config';
import { postRoutePrefix } from './blog-routes';
import { coverSources, includeProtectedPosts } from '~site/settings';
import type { ImageMetadata } from 'astro';
import { getAsset, cleanSlug, trimSlash, POST_PERMALINK_PATTERN } from './permalinks';

const coverFiles = import.meta.glob<{ default: ImageMetadata }>('~posts/**/*.{png,jpg,jpeg,webp,avif,gif,svg}');
async function localCover(post: CollectionEntry<'posts'>, value: string) {
  if (value.startsWith('/') && !value.startsWith('//')) return getAsset(value);
  if (!value.startsWith('./') && !value.startsWith('../')) return value;
  const path = post.filePath?.replaceAll('\\', '/');
  const relative = path?.split('src/content/posts/').at(-1);
  const base = new URL(relative ?? post.id, 'file:///');
  const cover = decodeURIComponent(new URL(value, base).pathname);
  const key = Object.keys(coverFiles).find((key) => key.endsWith('/src/content/posts' + cover));
  if (!key) throw new Error('Missing cover for ' + post.id + ': ' + value);
  return (await coverFiles[key]()).default;
}

const generatePermalink = async ({
  id,
  slug,
  publishDate,
  category,
}: {
  id: string;
  slug: string;
  publishDate: Date;
  category: string | undefined;
}) => {
  const year = String(publishDate.getFullYear()).padStart(4, '0');
  const month = String(publishDate.getMonth() + 1).padStart(2, '0');
  const day = String(publishDate.getDate()).padStart(2, '0');
  const hour = String(publishDate.getHours()).padStart(2, '0');
  const minute = String(publishDate.getMinutes()).padStart(2, '0');
  const second = String(publishDate.getSeconds()).padStart(2, '0');

  const permalink = POST_PERMALINK_PATTERN.replace('%slug%', slug)
    .replace('%id%', id)
    .replace('%category%', category || '')
    .replace('%year%', year)
    .replace('%month%', month)
    .replace('%day%', day)
    .replace('%hour%', hour)
    .replace('%minute%', minute)
    .replace('%second%', second);

  return permalink
    .split('/')
    .map((el) => trimSlash(el))
    .filter((el) => !!el)
    .join('/');
};

async function getCoverUrls(cover: string, id: string): Promise<string[]> {
  if (APP_BLOG.randomCoverMode === 'off') return [];
  const sources = coverSources(cover, id);
  if (!sources.length || APP_BLOG.randomCoverMode === 'refresh') return sources;

  // Follow the provider's redirect at build time. HEAD leaves the image bytes on the CDN.
  try {
    const response = await fetch(sources[0], { method: 'HEAD', signal: AbortSignal.timeout(4000) });
    if (response.ok && response.headers.get('content-type')?.startsWith('image/')) {
      return [...new Set([response.url, ...sources])];
    }
  } catch {
    // A network failure during a build can still be retried by the reader's browser.
  }
  console.warn(`[covers] Could not resolve a direct image for ${id}. Falling back to the configured providers.`);
  return sources;
}

export function postPath({ id, data }: CollectionEntry<'posts'>) {
  return generatePermalink({ id, slug: id, publishDate: data.published, category: cleanSlug(data.category ?? '') });
}

export function postAuthor({ data }: CollectionEntry<'posts'>, fallback = SITE.author ?? '') {
  return data.author?.trim() || fallback;
}

const getNormalizedPost = async (post: CollectionEntry<'posts'>): Promise<Post> => {
  const { id, data } = post;
  const { Content, headings, remarkPluginFrontmatter } = await render(post);

  const {
    published: rawPublishDate,
    updated: rawUpdateDate,
    title,
    description,
    image,
    imageAlt,
    tags: rawTags = [],
    category: rawCategory,
    draft = false,
    metadata = {},
  } = data;

  const slug = id;
  const cover = image?.trim() || 'api';
  const [apiCover, ...fallbacks] = await getCoverUrls(cover, id);
  const publishDate = new Date(rawPublishDate);
  const updateDate = rawUpdateDate ? new Date(rawUpdateDate) : undefined;

  const category = rawCategory
    ? {
        slug: cleanSlug(rawCategory),
        title: rawCategory,
      }
    : undefined;

  const tags = rawTags.map((tag: string) => ({
    slug: cleanSlug(tag),
    title: tag,
  }));

  return {
    id: id,
    sourcePath: post.filePath?.replaceAll('\\', '/').split('src/content/posts/').at(-1),
    hasWikiLinks: APP_BLOG.post.wikiLinks && post.body?.includes('[['),
    slug: slug,
    permalink: await postPath(post),

    publishDate: publishDate,
    updateDate: updateDate,

    title: title,
    description,
    excerpt: await getPostExcerpt(post, remarkPluginFrontmatter),
    image: cover === 'api' ? apiCover : await localCover(post, cover),
    imageFallbacks: apiCover ? fallbacks : undefined,
    imageAlt: imageAlt,

    category: category,
    tags: tags,
    series: data.series?.trim(),
    seriesOrder: data.seriesOrder,
    author: postAuthor(post) || undefined,

    draft: draft,
    protection: data.password ? { password: data.password, hint: data.passwordHint } : undefined,
    licenseName: data.licenseName,
    licenseUrl: data.licenseUrl,
    commentsEnabled: data.comment && !data.password,

    metadata,

    Content: Content,
    headings: data.password ? [] : headings,
    // or 'content' in case you consume from API

    readingTime: data.password ? undefined : remarkPluginFrontmatter?.readingTime,
    wordCount: !data.password && APP_BLOG.post.showWordCount ? countPostCharacters(post.body) : undefined,
    outdatedAfterDays: data.outdatedAfterDays ?? APP_BLOG.post.outdatedAfterDays,
    pinned: data.pinned,
    lang: data.lang || undefined,
    sourceLink: data.sourceLink || undefined,
  };
};

export const publishedEntries = (requirePostPage = true) =>
  getCollection(
    'posts',
    ({ data }) =>
      APP_BLOG.isEnabled &&
      (!requirePostPage || APP_BLOG.post.isEnabled) &&
      !data.draft &&
      (!data.password || includeProtectedPosts)
  );

const load = async function (): Promise<Array<Post>> {
  const posts = await publishedEntries(false);
  const normalizedPosts = posts.map(async (post) => await getNormalizedPost(post));

  return (await Promise.all(normalizedPosts)).sort(
    (a, b) => b.publishDate.valueOf() - a.publishDate.valueOf() || a.id.localeCompare(b.id, 'en')
  );
};

let postsPromise: Promise<Post[]> | undefined;

/** */
export const isBlogEnabled = APP_BLOG.isEnabled;
export const isRelatedPostsEnabled = APP_BLOG.isRelatedPostsEnabled;
export const isBlogListRouteEnabled = APP_BLOG.list.isEnabled;
export const isBlogPostRouteEnabled = APP_BLOG.post.isEnabled;
export const isBlogCategoryRouteEnabled = APP_BLOG.category.isEnabled;
export const isBlogTagRouteEnabled = APP_BLOG.tag.isEnabled;

export const blogListRobots = APP_BLOG.list.robots;
export const blogPostRobots = APP_BLOG.post.robots;
export const blogCategoryRobots = APP_BLOG.category.robots;
export const blogTagRobots = APP_BLOG.tag.robots;

export const blogPostsPerPage = APP_BLOG?.postsPerPage;

/** */
export const fetchPosts = (): Promise<Array<Post>> => {
  // Concurrent pages must agree on the image selected for each post.
  if (import.meta.env.DEV) return load();
  postsPromise ??= load().catch((error: unknown) => {
    postsPromise = undefined;
    throw error;
  });
  return postsPromise;
};

/** */
export const findPostsBySlugs = async (slugs: Array<string>): Promise<Array<Post>> => {
  if (!Array.isArray(slugs)) return [];

  const posts = await fetchPosts();

  return slugs.reduce(function (r: Array<Post>, slug: string) {
    posts.some(function (post: Post) {
      return slug === post.slug && r.push(post);
    });
    return r;
  }, []);
};

/** */
export const findPostsByIds = async (ids: Array<string>): Promise<Array<Post>> => {
  if (!Array.isArray(ids)) return [];

  const posts = await fetchPosts();

  return ids.reduce(function (r: Array<Post>, id: string) {
    posts.some(function (post: Post) {
      return id === post.id && r.push(post);
    });
    return r;
  }, []);
};

/** */
export const findLatestPosts = async ({ count }: { count?: number }): Promise<Array<Post>> => {
  const _count = count || 4;
  const posts = await fetchPosts();

  return posts ? posts.slice(0, _count) : [];
};

/** */
export const getStaticPathsBlogList = async ({ paginate }: { paginate: PaginateFunction }) => {
  if (!isBlogEnabled || !isBlogListRouteEnabled) return [];
  return paginate(listOrder(await fetchPosts()), {
    pageSize: blogPostsPerPage,
  });
};

/** */
export const getStaticPathsBlogPost = async () => {
  if (!isBlogEnabled || !isBlogPostRouteEnabled) return [];
  return withPostLinks(await fetchPosts(), APP_BLOG.post).map((post) => ({
    params: {
      slug: post.permalink.slice(postRoutePrefix(APP_BLOG.post.permalink).length + 1),
    },
    props: { post },
  }));
};

export async function getRelatedPosts(originalPost: Post, maxResults = APP_BLOG.relatedPostsCount): Promise<Post[]> {
  const category = originalPost.category?.title.trim();
  const tags = new Set(originalPost.tags?.map((tag) => tag.title.trim()).filter(Boolean));
  if (maxResults <= 0 || (!category && !tags.size)) return [];

  const matches: { post: Post; score: number }[] = [];
  for (const post of await fetchPosts()) {
    if (post.id === originalPost.id) continue;
    let score = category && post.category?.title.trim() === category ? 5 : 0;
    for (const tag of new Set(post.tags?.map((tag) => tag.title.trim()))) {
      if (tags.has(tag)) score++;
    }
    if (score > 0) matches.push({ post, score });
  }

  return matches
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults)
    .map(({ post }) => post);
}
