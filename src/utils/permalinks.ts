import { ui } from '~/utils/ui';
import slugify from 'limax';

import { SITE, APP_BLOG } from 'astrowind:config';

import { trim } from '~/utils/utils';

export const trimSlash = (s: string) => trim(trim(s, '/'));
const createPath = (...params: string[]) => {
  const paths = params
    .map((el) => trimSlash(el))
    .filter((el) => !!el)
    .join('/');
  return '/' + paths + (SITE.trailingSlash && paths ? '/' : '');
};

const BASE_PATHNAME = SITE.base || '/';

export const cleanSlug = (text = '') =>
  trimSlash(text)
    .split('/')
    .map((slug) => slugify(slug))
    .join('/');

export const BLOG_BASE = trimSlash(APP_BLOG.list.pathname);

export const taxonomyPages = [
  {
    type: 'category',
    path: trimSlash(APP_BLOG.category.pathname) || 'categories',
    title: ui('分类', 'Categories'),
    enabled: APP_BLOG.category.isEnabled,
  },
  {
    type: 'tag',
    path: trimSlash(APP_BLOG.tag.pathname) || 'tags',
    title: ui('标签', 'Tags'),
    enabled: APP_BLOG.tag.isEnabled,
  },
] as const;

export const POST_PERMALINK_PATTERN = trimSlash(APP_BLOG?.post?.permalink || `${BLOG_BASE}/%slug%`);

/** */
export const getCanonical = (path = ''): string | URL => {
  const url = new URL(path, SITE.site);
  if (path && url.pathname !== '/') {
    url.pathname = url.pathname.replace(/\/$/, '') + (SITE.trailingSlash ? '/' : '');
  }
  return String(url);
};

/** */
export const getPermalink = (slug = '', type = 'page'): string => {
  let permalink: string;

  if (
    slug.startsWith('https://') ||
    slug.startsWith('http://') ||
    slug.startsWith('://') ||
    slug.startsWith('#') ||
    slug.startsWith('javascript:')
  ) {
    return slug;
  }

  switch (type) {
    case 'home':
      permalink = getHomePermalink();
      break;

    case 'blog':
      permalink = getBlogPermalink();
      break;

    case 'asset':
      permalink = getAsset(slug);
      break;

    case 'category':
      return (
        getPermalink('/archive') +
        (!slug || slug === ui('未分类', 'Uncategorized')
          ? '?uncategorized=true'
          : '?category=' + encodeURIComponent(slug))
      );

    case 'tag':
      return getPermalink('/archive') + (slug ? '?tag=' + encodeURIComponent(slug) : '');

    case 'post':
      permalink = createPath(trimSlash(slug));
      break;

    case 'page':
    default:
      permalink = createPath(slug);
      break;
  }

  return definitivePermalink(permalink);
};

/** */
export const getHomePermalink = (): string => getPermalink('/');

/** */
export const getBlogPermalink = (): string =>
  getPermalink(APP_BLOG.isEnabled && APP_BLOG.list.isEnabled ? BLOG_BASE : 'archive');

/** */
export const getAsset = (path: string): string =>
  '/' +
  [BASE_PATHNAME, path]
    .map((el) => trimSlash(el))
    .filter((el) => !!el)
    .join('/');

/** */
const definitivePermalink = (permalink: string): string => createPath(BASE_PATHNAME, permalink);
