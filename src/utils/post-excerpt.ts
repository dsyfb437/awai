import { render, type CollectionEntry } from 'astro:content';

export async function getPostExcerpt(
  post: CollectionEntry<'posts'>,
  frontmatter?: Record<string, unknown>
): Promise<string> {
  const description = post.data.description?.trim() ?? '';
  if (description || post.data.password) return description;

  const metadata = frontmatter ?? (await render(post)).remarkPluginFrontmatter;
  return typeof metadata.excerpt === 'string' ? metadata.excerpt : '';
}
