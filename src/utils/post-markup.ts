import type { RehypePlugin, RemarkPlugin } from '@astrojs/markdown-remark';
import type { Paragraph, PhrasingContent } from 'mdast';
import { h } from 'hastscript';
import { visit } from 'unist-util-visit';

export function isArticle(path: string) {
  return /(?:^|\/)src\/content\/posts\//.test(path.replaceAll('\\', '/'));
}

// A root-relative public image belongs to the blog, including on GitHub
// project pages. Leave protocol-relative URLs and already based paths alone.
export const publicImages =
  (base = '/'): RehypePlugin =>
  () => {
    const path = base.replace(/^\/+|\/+$/g, '');
    if (!path) return;
    const prefix = '/' + path;
    return (tree, file) => {
      if (!isArticle(file.path)) return;
      visit(tree, 'element', (node) => {
        if (node.tagName !== 'img') return;
        const src = node.properties.src;
        if (typeof src === 'string' && /^\/(?!\/)/.test(src) && !src.startsWith(prefix + '/')) {
          node.properties.src = prefix + src;
        }
      });
    };
  };

function imageOnly(node: PhrasingContent): boolean {
  if (node.type === 'image' || node.type === 'imageReference') return true;
  return (
    (node.type === 'link' || node.type === 'linkReference') && node.children.length === 1 && imageOnly(node.children[0])
  );
}

// Markdown can parse the markers and all images as one paragraph, or split them
// at blank lines. Keep the original image nodes for Astro's local asset pipeline.
export const imageGrids: RemarkPlugin = () => (tree, file) => {
  if (!isArticle(file.path)) return;
  visit(tree, (parent) => {
    if (!('children' in parent) || !['root', 'blockquote', 'containerDirective', 'listItem'].includes(parent.type))
      return;
    const blocks = parent.children;
    for (let i = 0; i < blocks.length; i++) {
      const start = blocks[i];
      if (
        start.type !== 'paragraph' ||
        start.children[0]?.type !== 'text' ||
        start.children[0].value.trim() !== '[grid]'
      )
        continue;
      const cells: Paragraph[] = [];
      for (let j = i; j < blocks.length; j++) {
        const block = blocks[j];
        if (block.type !== 'paragraph') break;
        const end = block.children.at(-1);
        const closed = end?.type === 'text' && end.value.trim() === '[/grid]';
        const items = block.children
          .slice(i === j ? 1 : 0, closed ? -1 : undefined)
          .filter((n) => n.type !== 'break' && !(n.type === 'text' && !n.value.trim()));
        if (!items.every(imageOnly)) break;
        for (const item of items) cells.push({ type: 'paragraph', children: [item] });
        if (!closed) continue;
        if (cells.length) {
          blocks.splice(i, j - i + 1, {
            type: 'blockquote',
            children: cells,
            data: {
              hName: 'div',
              hProperties: { className: ['post-image-grid'], dataColumns: Math.min(cells.length, 4) },
            },
          });
        }
        break;
      }
    }
  });
};

// A repository should remain usable with JavaScript disabled and without
// contacting the GitHub API. Only form links from plain owner/repository names.
export const repositoryLinks =
  (cards: boolean): RehypePlugin =>
  () =>
  (tree, file) => {
    if (!isArticle(file.path)) return;
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName !== 'github' || !parent || index === undefined || node.children.length) return;
      const repo = String(node.properties.repo ?? '').trim();
      if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?\/(?!\.{1,2}$)[a-z\d_.-]{1,100}$/i.test(repo)) {
        parent.children[index] = h('code', '::github{repo="' + repo + '"}');
        return;
      }
      const href = 'https://github.com/' + repo;
      if (!cards) {
        parent.children[index] = h('p', h('a', { href }, repo));
        return;
      }
      const description = String(node.properties.description ?? '').trim();
      parent.children[index] = h('a.post-repository', { href }, [
        h('span', [h('small', 'GitHub'), h('strong', repo), ...(description ? [h('span', description)] : [])]),
        h('span', { ariaHidden: 'true' }, '↗'),
      ]);
    });
  };
