import type { RehypePlugin, RemarkPlugin } from '@astrojs/markdown-remark';
import type { Blockquote, Paragraph, PhrasingContent, RootContent } from 'mdast';
import { h } from 'hastscript';
import { visit } from 'unist-util-visit';

export function isArticle(path: string) {
  return /(?:^|\/)src\/content\/posts\//.test(path.replaceAll('\\', '/'));
}

interface ResourcePolicy {
  base?: string;
  site?: string;
  externalLinksNewTab?: boolean;
  noReferrerDomains?: string[];
}

// Root-relative public images belong to this deployment. Only change the
// referrer or link target for matching external HTTP(S) destinations.
export const articleResources =
  ({ base = '/', site, externalLinksNewTab, noReferrerDomains = [] }: ResourcePolicy): RehypePlugin =>
  () => {
    const path = base.replace(/^\/+|\/+$/g, '');
    const prefix = path ? '/' + path : '';
    const domains = noReferrerDomains.map((name) => name.toLowerCase());
    if (!prefix && !externalLinksNewTab && !domains.length) return;
    const home = site ? URL.parse(site) : null;
    return (tree, file) => {
      if (!isArticle(file.path)) return;
      visit(tree, 'element', (node) => {
        const props = node.properties;
        if (node.tagName === 'img' && typeof props.src === 'string') {
          const src = props.src;
          if (prefix && /^\/(?!\/)/.test(src) && !src.startsWith(prefix + '/')) props.src = prefix + src;
          if (!domains.length || props.referrerPolicy || props.referrerpolicy || !/^(?:https?:)?\/\//i.test(src))
            return;
          const host = URL.parse(src, 'https://localhost')?.hostname;
          if (
            host &&
            domains.some((domain) => (domain.startsWith('*.') ? host.endsWith(domain.slice(1)) : host === domain))
          ) {
            props.referrerPolicy = 'no-referrer';
          }
        } else if (node.tagName === 'a' && externalLinksNewTab && !props.target && typeof props.href === 'string') {
          if (!/^(?:https?:)?\/\//i.test(props.href)) return;
          const url = URL.parse(props.href, home ?? 'https://localhost');
          if (!url || url.host === home?.host) return;
          props.target = '_blank';
          const rel = Array.isArray(props.rel) ? props.rel.map(String) : String(props.rel || '').split(/\s+/);
          props.rel = [...new Set([...rel.filter(Boolean), 'noopener', 'noreferrer'])];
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

// Firefly's ::: code-group labels=[npm, pnpm] is a paragraph followed by
// ordinary fenced blocks. Keep those nodes for Expressive Code. The server
// renders every label and sample so that feeds and no-JS readers see all of them.
function paragraphText(node?: RootContent) {
  if (node?.type !== 'paragraph' || node.children.length !== 1) return '';
  const child = node.children[0];
  return child.type === 'text' ? child.value.trim() : '';
}

export const codeGroups =
  (tabs: boolean): RemarkPlugin =>
  () =>
  (tree, file) => {
    if (!isArticle(file.path)) return;
    visit(tree, (parent) => {
      if (!('children' in parent) || !['root', 'blockquote', 'containerDirective', 'listItem'].includes(parent.type))
        return;
      const blocks = parent.children;
      for (let i = 0; i < blocks.length; i++) {
        const header = /^:::\s+code-group\s+labels=\[([^\]\n]+)\]$/.exec(paragraphText(blocks[i]));
        if (!header) continue;
        const labels = header[1].split(',').map((label) => label.trim());
        if (labels.length < 2 || labels.includes('') || paragraphText(blocks[i + labels.length + 1]) !== ':::')
          continue;
        const samples = blocks.slice(i + 1, i + labels.length + 1);
        if (!samples.every((sample) => sample.type === 'code')) continue;
        const panels: Blockquote[] = samples.map((code, index) => ({
          type: 'blockquote',
          data: { hName: 'div' },
          children: [
            { type: 'paragraph', children: [{ type: 'strong', children: [{ type: 'text', value: labels[index] }] }] },
            // The tab already names the sample. Keep explicit filenames, skip the automatic language badge.
            tabs ? { ...code, meta: [code.meta, 'nobadge'].filter(Boolean).join(' ') } : code,
          ],
        }));
        blocks.splice(i, labels.length + 2, {
          type: 'blockquote',
          children: panels,
          data: { hName: tabs ? 'aw-code-group' : 'div', codeSamples: true },
        });
      }
    });
  };
