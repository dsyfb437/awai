import type { PaginateFunction } from 'astro';
import { outDir, root } from 'astro:config/server';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { cacheCover } from './cover-cache';
import { getCollection, render } from 'astro:content';
import type { CollectionEntry } from 'astro:content';
import type { Post } from '~/types';
import { getPostExcerpt } from './post-excerpt';
import { coverPlaceholder } from './cover-placeholder';
import { listOrder, withPostLinks } from './post-navigation';
import { countPostCharacters } from '~/features/utils/site-stats';
import { APP_BLOG, SITE } from 'astrowind:config';
import { postRoutePrefix, postPermalink } from './blog-routes';
import { coverSources, includeProtectedPosts } from '~site/settings';
import { seriesCatalog } from './series';
import { reverseLinks } from './references';
import { getPermalink, getAsset, cleanSlug, POST_PERMALINK_PATTERN } from './permalinks';

interface Cover {
  urls: string[];
  srcset?: string;
  placeholder?: string;
}

// Limit concurrent decodes even when a large collection is rendered with Promise.all.
const slots: Promise<void>[] = [Promise.resolve(), Promise.resolve()];
let nextSlot = 0;
async function localCover(sources: string[], id: string): Promise<Cover> {
  const slot = nextSlot++ % slots.length;
  const job = slots[slot].then(() =>
    cacheCover(sources, join(fileURLToPath(root), '.astro', 'awai-covers'), join(fileURLToPath(outDir), '_astro'))
  );
  slots[slot] = job.then(
    () => undefined,
    () => undefined
  );
  const cached = await job.catch(() => undefined);
  if (!cached) {
    console.warn(`[covers] Could not cache a cover for ${id}. Using the configured providers.`);
    return { urls: sources };
  }
  const urls = cached.variants.map(({ name }) => getAsset('_astro/' + name));
  return {
    urls: [urls.at(-1)!, ...sources],
    srcset: cached.variants.map(({ width }, index) => urls[index] + ' ' + width + 'w').join(', '),
    placeholder: cached.placeholder,
  };
}

async function getCoverUrls(cover: string, id: string): Promise<Cover> {
  if (APP_BLOG.randomCoverMode === 'off') return { urls: [] };
  const sources = coverSources(cover, id);
  // In development the browser can follow the original URL directly. Never
  // block a local render on a third-party probe, even on a cold start.
  if (import.meta.env.DEV || !sources.length || APP_BLOG.randomCoverMode === 'refresh') return { urls: sources };
  if (APP_BLOG.randomCoverMode === 'cache') return localCover(sources, id);

  // Follow the provider's redirect at build time. HEAD leaves the image bytes on the CDN.
  try {
    const response = await fetch(sources[0], { method: 'HEAD', signal: AbortSignal.timeout(4000) });
    if (response.ok && response.headers.get('content-type')?.startsWith('image/')) {
      return { urls: [...new Set([response.url, ...sources])] };
    }
  } catch {
    // A network failure during a build can still be retried by the reader's browser.
  }
  console.warn(`[covers] Could not resolve a direct image for ${id}. Falling back to the configured providers.`);
  return { urls: sources };
}

export function postPath({ id, data }: CollectionEntry<'posts'>) {
  return postPermalink(POST_PERMALINK_PATTERN, SITE.timeZone, id, data);
}

export function postAuthor({ data }: CollectionEntry<'posts'>, fallback = SITE.author ?? '') {
  return data.author?.trim() || fallback;
}

export const getNormalizedPost = async (post: CollectionEntry<'posts'>): Promise<Post> => {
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
  const {
    urls: [apiCover, ...fallbacks],
    srcset,
    placeholder,
  }: Cover = draft ? { urls: [] } : await getCoverUrls(cover, id);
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
    sourcePath: post.filePath
      ?.replaceAll('\\', '/')
      .split(/src\/content\/(?:locales\/[^/]+\/)?posts\//)
      .at(-1),
    hasWikiLinks: APP_BLOG.post.wikiLinks && post.body?.includes('[['),
    slug: slug,
    permalink: postPath(post),

    publishDate: publishDate,
    updateDate: updateDate,
    publishDay: data.publishedDay,
    updateDay: data.updatedDay,

    title: title,
    description,
    excerpt: await getPostExcerpt(post, remarkPluginFrontmatter),
    image:
      cover === 'api'
        ? apiCover
        : (data.localCover ?? (cover.startsWith('/') && !cover.startsWith('//') ? getAsset(cover) : cover)),
    imageFallbacks: apiCover ? fallbacks : undefined,
    imageSrcset: srcset,
    imageAlt: imageAlt,
    imagePlaceholder:
      import.meta.env.PROD && !draft && APP_BLOG.list.showCovers && APP_BLOG.list.coverPlaceholder
        ? (placeholder ?? (await coverPlaceholder(post.filePath, cover)))
        : undefined,

    category: category,
    tags: tags,
    series: data.series?.trim(),
    seriesOrder: data.seriesOrder,
    seriesSlug: data.seriesSlug,
    seriesDescription: data.seriesDescription,
    seriesImage: data.seriesImage,
    project: data.project,
    outgoing:
      !data.password && !draft && APP_BLOG.post.showBacklinks ? remarkPluginFrontmatter?.awaiReferences : undefined,
    author: postAuthor(post) || undefined,

    draft: draft,
    protection: data.password ? { password: data.password, hint: data.passwordHint } : undefined,
    licenseName: data.licenseName,
    licenseUrl: data.licenseUrl,
    commentsEnabled: data.comment && !data.password && !draft,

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
  const posts = await fetchPosts();
  const inverse = APP_BLOG.post.showBacklinks
    ? reverseLinks(posts, (p) => new URL(getPermalink(p.permalink, 'post'), SITE.site))
    : undefined;
  const catalog = APP_BLOG.post.showSeries ? seriesCatalog(posts) : undefined;
  return withPostLinks(posts, APP_BLOG.post).map((post) => ({
    params: {
      slug: post.permalink.slice(postRoutePrefix(APP_BLOG.post.permalink).length + 1),
    },
    props: {
      post: {
        ...post,
        outgoing: undefined,
        backlinks: inverse?.get(post.id),
        seriesSlug: post.series && !post.protection ? catalog?.get(post.series)?.slug : undefined,
      },
    },
  }));
};
