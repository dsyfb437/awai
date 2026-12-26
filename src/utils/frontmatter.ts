import getReadingTime from 'reading-time';
import { visit } from 'unist-util-visit';
import { toString } from 'mdast-util-to-string';
import type { PhrasingContent, Root, RootContent } from 'mdast';
import { isArticle } from './post-markup';
import { truncateAtWord } from './text';
import type { RehypePlugin, RemarkPlugin } from '@astrojs/markdown-remark';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';

function inlineText(node: PhrasingContent): string {
  switch (node.type) {
    case 'text':
    case 'inlineCode':
    case 'inlineMath':
      return node.value;
    case 'break':
      return ' ';
    case 'link':
    case 'linkReference':
    case 'emphasis':
    case 'strong':
    case 'delete':
      return node.children.map(inlineText).join('');
    default:
      return '';
  }
}

function firstParagraph(node: Root | RootContent): string {
  // Tab labels aren't a useful summary for a post that opens with code.
  if (node.type === 'blockquote' && node.data && 'codeSamples' in node.data) return '';
  if (node.type === 'paragraph') {
    if (node.data?.wikiCard) return '';
    // Don't give away a hidden answer, or leave half a sentence in the excerpt.
    let hasSpoilers = false;
    visit(node, (child) => {
      if ((child.type === 'html' && /<spoiler\b/i.test(child.value)) || ('name' in child && child.name === 'spoiler')) {
        hasSpoilers = true;
      }
    });
    if (hasSpoilers) return '';
    return node.children.map(inlineText).join('').replace(/\s+/g, ' ').trim();
  }
  if (node.type === 'root' || node.type === 'blockquote' || node.type === 'list' || node.type === 'listItem') {
    for (const child of node.children) {
      const text = firstParagraph(child);
      if (text) return text;
    }
  }
  return '';
}

export const excerptRemarkPlugin: RemarkPlugin = () => (tree, file) => {
  const frontmatter = file.data.astro?.frontmatter;
  if (frontmatter && !frontmatter.password && !String(frontmatter.description ?? '').trim()) {
    frontmatter.excerpt = truncateAtWord(firstParagraph(tree), 120);
  }
};

export const readingTimeRemarkPlugin: RemarkPlugin = () => {
  return function (tree, file) {
    const textOnPage = toString(tree);
    const readingTime = Math.ceil(getReadingTime(textOnPage).minutes);

    if (typeof file?.data?.astro?.frontmatter !== 'undefined') {
      file.data.astro.frontmatter.readingTime = readingTime;
    }
  };
};

export const responsiveTablesRehypePlugin: RehypePlugin = () => {
  return (tree) => {
    // Tables may also live inside a blockquote, a list or a callout.
    visit(tree, 'element', (child, index, parent) => {
      if (child.tagName !== 'table' || !parent || index === undefined) return;
      parent.children[index] = {
        type: 'element',
        tagName: 'div',
        properties: { className: ['aw-table-scroll'], style: 'overflow:auto' },
        children: [child],
      };
    });
  };
};

export const headingLinks =
  (english = false, messages: Record<string, string> = {}): RehypePlugin =>
  () => {
    const addLinks = rehypeAutolinkHeadings({
      behavior: 'append',
      properties: (heading) => ({
        className: ['heading-permalink'],
        ariaLabel:
          (english ? 'Copy link to section, ' : (messages['复制小节链接，'] ?? '复制小节链接，')) + toString(heading),
        title: english ? 'Copy section link' : (messages['复制小节链接'] ?? '复制小节链接'),
        dataPagefindIgnore: true,
      }),
      // CSS supplies the visible # so the heading text stays usable in search and the outline.
      content: [],
    });
    return (tree, file) => {
      if (isArticle(file.path)) addLinks(tree);
    };
  };

export const postHeadingLinks = headingLinks();

// Only replace a whole image paragraph. Inline icons, image links, custom cards
// and hand-written figures keep their original markup and accessible alt text.
export const postImageCaptions: RehypePlugin = () => (tree, file) => {
  if (!isArticle(file.path)) return;
  if (file.data.astro?.frontmatter?.imageCaptions === false) return;

  visit(tree, 'element', (node, index, parent) => {
    if (node.tagName !== 'p' || node.children.length !== 1 || !parent || index === undefined) return;
    const image = node.children[0];
    if (image.type !== 'element' || image.tagName !== 'img') return;
    const alt = image.properties.alt;
    if (typeof alt !== 'string' || !alt.trim()) return;
    if (
      parent.type !== 'root' &&
      !(
        parent.type === 'element' &&
        (['li', 'blockquote'].includes(parent.tagName) ||
          (Array.isArray(parent.properties.className) && parent.properties.className.includes('post-image-grid')))
      )
    )
      return;

    // A raw HTML container split by blank lines is a sibling in Markdown's HAST.
    let i = index - 1;
    while (i >= 0 && parent.children[i].type === 'text') i--;
    const before: { type: string; value?: string } | undefined = parent.children[i];
    if (before?.type === 'raw' && /<figure\b|\bdata-live-badge\b/i.test(before.value ?? '')) return;

    node.tagName = 'figure';
    node.properties.className = ['post-figure'];
    node.children.push({
      type: 'element',
      tagName: 'figcaption',
      properties: {},
      children: [{ type: 'text', value: alt.trim() }],
    });
  });
};
