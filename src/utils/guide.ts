import type { MarkdownInstance } from 'astro';
import { getPermalink } from './permalinks';

interface GuideFrontmatter {
  title: string;
  description: string;
  order: number;
  group?: string;
  aliases?: string[];
  tool?: 'reference' | 'preview';
}

const files = import.meta.glob<MarkdownInstance<GuideFrontmatter>>('../../docs/guide/*.md', { eager: true });

export const chapters = Object.entries(files)
  .map(([file, entry]) => {
    const slug = file.split('/').pop()!.replace(/\.md$/, '');
    return { ...entry.frontmatter, slug, href: getPermalink('guide/' + slug), entry };
  })
  .sort((a, b) => a.order - b.order);
