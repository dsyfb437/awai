// Astro needs the fixed part of the route at setup time. The remaining segments are
// supplied by getStaticPaths after the articles and their dates have been read.
export function postRoutePrefix(pattern: string) {
  const segments = pattern.split('/').filter(Boolean);
  const start = segments.findIndex((segment) => segment.includes('%'));
  if (start < 1 || !/%(?:slug|id)%/.test(pattern))
    throw new Error('apps.blog.post.permalink 需要固定的目录前缀和 %slug% 或 %id%，例如 /posts/%year%/%slug%。');
  return segments.slice(0, start).join('/');
}
