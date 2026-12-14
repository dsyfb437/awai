import slugify from 'limax';
import { calendarParts } from './post-date.ts';

// Astro needs the fixed part of the route at setup time. The remaining segments are
// supplied by getStaticPaths after the articles and their dates have been read.
export function postRoutePrefix(pattern: string) {
  const segments = pattern.split('/').filter(Boolean);
  const start = segments.findIndex((segment) => segment.includes('%'));
  if (
    start < 1 ||
    !/%(?:slug|id)%/.test(pattern) ||
    /[?#\\]|(?:^|\/)\.{1,2}(?:\/|$)|%/.test(
      pattern.replace(/%(?:slug|id|category|year|month|day|hour|minute|second)%/g, '')
    )
  )
    throw new Error('apps.blog.post.permalink 需要固定的目录前缀和 %slug% 或 %id%，例如 /posts/%year%/%slug%。');
  return segments.slice(0, start).join('/');
}

export function postPermalink(
  pattern: string,
  timeZone: string,
  id: string,
  data: { published: Date; publishedDay?: boolean; category?: string | null }
) {
  const tokens: Record<string, string> = {
    id,
    slug: id,
    category: (data.category ?? '')
      .split('/')
      .map((part) => slugify(part))
      .join('/'),
    ...calendarParts(data.published, timeZone, data.publishedDay),
  };
  return pattern
    .replace(/%(\w+)%/g, (_, key) => tokens[key])
    .split('/')
    .filter(Boolean)
    .join('/');
}
