import { handbook } from '../../vendor/showcase';
import { english } from './ui';
import type { MarkdownInstance } from 'astro';
import { getPermalink } from './permalinks';

interface GuideFrontmatter {
  title: string;
  description: string;
  order: number;
  group?: string;
  aliases?: string[];
  tool?: 'reference' | 'preview' | 'icons';
}

const translated = english
  ? import.meta.glob<MarkdownInstance<GuideFrontmatter>>('../../docs/en/guide/*.md', { eager: true })
  : {};
// Upgraded blogs can retain a pre-1.5 copy of docs/.
const files = Object.keys(translated).length
  ? translated
  : import.meta.glob<MarkdownInstance<GuideFrontmatter>>('../../docs/guide/*.md', { eager: true });

export const chapters = Object.entries(files)
  .map(([file, entry]) => {
    const slug = file.split('/').pop()!.replace(/\.md$/, '');
    return { ...entry.frontmatter, slug, href: getPermalink(handbook ? slug : 'guide/' + slug), entry };
  })
  .sort((a, b) => a.order - b.order);

// A site may have its own chapters, including older guides without a group.
export const guideGroups = [...new Set(chapters.map(({ group }) => group))].map((group) => ({
  group,
  items: chapters.filter((chapter) => chapter.group === group),
}));
