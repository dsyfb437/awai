import type {} from 'mdast-util-mdx';
import type { RehypePlugin, RemarkPlugin } from '@astrojs/markdown-remark';
import type { Blockquote, Paragraph, PhrasingContent, RootContent } from 'mdast';
import { h } from 'hastscript';
import { SKIP, visit } from 'unist-util-visit';

declare module 'mdast' {
  interface ParagraphData {
    wikiCard?: boolean;
  }
}

export function isArticle(path: string) {
  return /(?:^|\/)src\/content\/(?:locales\/[^/]+\/)?posts\//.test(path.replaceAll('\\', '/'));
}

// Read the links that survived Markdown parsing. Code samples, unused
// reference definitions and escaped wiki syntax never produce link nodes.
export const articleReferences: RehypePlugin = () => (tree, file) => {
  const meta = file.data.astro?.frontmatter;
  if (!meta || meta.draft || meta.password || !isArticle(file.path)) return;
  const links = new Set<string>();
  const wiki = new Set<string>();
  visit(tree, 'element', (node) => {
    if (['code', 'pre', 'script', 'style'].includes(node.tagName)) return SKIP;
    const href = node.properties.href;
    if (node.tagName === 'a' && typeof href === 'string' && href && !href.startsWith('#')) links.add(href);
    const encoded = node.properties.dataWiki ?? node.properties['data-wiki'];
    if (node.tagName === 'aw-ref' && typeof encoded === 'string' && /^[ic][\w-]+$/.test(encoded)) {
      const target = Buffer.from(encoded.slice(1), 'base64url').toString('utf8').split(/[|#]/, 1)[0].trim();
      if (target) wiki.add(target);
    }
  });
  meta.awaiReferences = { links: [...links], wiki: [...wiki] };
};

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
  (cards: boolean, stats = false): RehypePlugin =>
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
        h('span', [
          h('small', 'GitHub'),
          h('strong', repo),
          ...(description ? [h('span', description)] : []),
          ...(stats
            ? [h('aw-repo-stats', { hidden: true, dataRepo: repo, ...(description ? { dataDescribed: '' } : {}) })]
            : []),
        ]),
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

// Leave resolution until all entries have been loaded. This also works for
// forward references and circular links without rendering the target's body.
export const wikiLinks: RemarkPlugin = () => (tree, file) => {
  if (!isArticle(file.path)) return;
  // Markdown represents inline HTML as separate opening and closing tokens.
  // In MDX the corresponding elements have children and can be skipped below.
  let rawDepth = 0;
  visit(tree, (node, index, parent) => {
    if (node.type === 'paragraph') rawDepth = 0;
    if (node.type === 'html') {
      const tag = node.value.match(/^<([/]?)(?:a|code|pre|script|style)(?:\s[^>]*)?>$/i);
      if (tag && !node.value.endsWith('/>')) rawDepth = Math.max(0, rawDepth + (tag[1] ? -1 : 1));
      return;
    }
    if (rawDepth) return;
    if (
      node.type === 'link' ||
      node.type === 'linkReference' ||
      ('name' in node && ['a', 'pre', 'code', 'script', 'style'].includes(String(node.name)))
    )
      return SKIP;
    if (node.type !== 'text' || !node.value.includes('[[') || !parent || index === undefined) return;
    const result: PhrasingContent[] = [];
    const start = node.position?.start.offset;
    const source = start == null ? '' : String(file.value ?? '').slice(start, node.position?.end.offset);
    let cursor = 0;
    let sourceCursor = 0;
    for (const match of node.value.matchAll(/!?\[\[([^[\]\n]+)\]\]/g)) {
      const [token, raw] = match;
      const offset = source.indexOf(token, sourceCursor);
      if (offset !== -1) sourceCursor = offset + token.length;
      if (token[0] === '!' || (offset > 0 && source[offset - 1] === '\\')) continue;
      const [destination, ...rest] = raw.split('|');
      if (!destination.trim() || destination.trim() === '#') continue;
      const label = rest.join('|').trim() || destination.trim().replace(/^#/, '');
      const card =
        parent.type === 'paragraph' &&
        parent.children.length === 1 &&
        token === node.value.trim() &&
        !destination.includes('#');
      if (card) parent.data = { ...parent.data, wikiCard: true };
      if (match.index > cursor) result.push({ type: 'text', value: node.value.slice(cursor, match.index) });
      result.push({
        type: 'emphasis',
        data: {
          hName: 'aw-ref',
          hProperties: { 'data-wiki': (card ? 'c' : 'i') + Buffer.from(raw).toString('base64url') },
        },
        children: [{ type: 'text', value: label }],
      });
      cursor = match.index + token.length;
    }
    if (!cursor) return;
    if (cursor < node.value.length) result.push({ type: 'text', value: node.value.slice(cursor) });
    parent.children.splice(index, 1, ...result);
    return index + result.length;
  });
};

// Firefly used a hydrated Svelte component. Remove the old directive only
// for our own named export, never for a user's unrelated TabGroup.
export const mdxTabs: RemarkPlugin = () => (tree, file) => {
  if (!isArticle(file.path)) return;
  const names = new Set<string>();
  for (const node of tree.children) {
    if (node.type !== 'mdxjsEsm') continue;
    for (const statement of node.data?.estree?.body ?? []) {
      if (
        statement.type !== 'ImportDeclaration' ||
        !['@/components/firefly-mdx', '~/components/awai-mdx'].includes(String(statement.source.value))
      )
        continue;
      for (const item of statement.specifiers) {
        if (item.type === 'ImportSpecifier' && item.imported.type === 'Identifier' && item.imported.name === 'TabGroup')
          names.add(item.local.name);
      }
    }
  }
  if (!names.size) return;
  visit(tree, (node) => {
    if (node.type !== 'mdxJsxFlowElement' || !node.name || !names.has(node.name)) return;
    node.attributes = node.attributes.filter((attr) => attr.type !== 'mdxJsxAttribute' || attr.name !== 'client:load');
  });
};
