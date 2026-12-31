import { parse, type DefaultTreeAdapterMap } from 'parse5';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import type { AstroIntegration } from 'astro';

export type Topic = { title: string; name: string; href: string; text: string; key?: boolean };
type Node = DefaultTreeAdapterMap['node'];
const clean = (text: string) => text.replace(/\s+/g, ' ').trim();
function attr(node: Node, name: string) {
  return 'attrs' in node ? node.attrs.find((a) => a.name === name)?.value : undefined;
}
function content(node: Node): string {
  if ('value' in node) return node.value;
  if (attr(node, 'aria-hidden') === 'true' || attr(node, 'data-pagefind-ignore') !== undefined) return '';
  if ('tagName' in node && ['script', 'style', 'button', 'svg', 'pre', 'template', 'figure'].includes(node.tagName))
    return '';
  return 'childNodes' in node ? node.childNodes.map(content).join('') : '';
}

// A section is the unit of search. Read generated IDs after Markdown transforms,
// so headings in code samples aren't results and setting names go to the row.
export function extractTopics(html: string, path: string) {
  const topics: Topic[] = [];
  let title = '';
  let current: Topic | undefined;
  const make = (name: string, id?: string, text = '', key?: true) => {
    const href = path + (id ? '#' + encodeURIComponent(id) : '');
    const topic = { title, name, href, text, key };
    topics.push(topic);
    return topic;
  };
  function visit(node: Node, inside = false) {
    if (attr(node, 'data-pagefind-ignore') !== undefined) return;
    if ('tagName' in node && ['style', 'script', 'pre', 'template', 'figure'].includes(node.tagName)) return;
    if (inside && 'tagName' in node) {
      const id = attr(node, 'id');
      if (node.tagName === 'h1') {
        title = clean(content(node));
        current = make(title);
        return;
      }
      if (id && /^h[2-4]$/.test(node.tagName)) {
        current = make(clean(content(node)), id);
        return;
      }
      if (id && node.tagName === 'tr') {
        make(id, id, clean(content(node)).slice(id.length).trim(), true);
        return;
      }
      if (current && ['p', 'ul', 'ol', 'tr', 'dl'].includes(node.tagName)) {
        current.text = clean(current.text + ' ' + content(node));
        return;
      }
    }
    if ('childNodes' in node)
      for (const child of node.childNodes) visit(child, inside || attr(node, 'data-pagefind-body') !== undefined);
  }
  visit(parse(html));
  return topics;
}

// The handbook is small enough to use a single lazy, locale-specific text file.
// No search provider, query logging or blog content is involved.
export function documentSearch(): AstroIntegration {
  return {
    name: 'awai:document-search',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const prefix = process.env.AWAI_EDITION ? '/' + process.env.AWAI_EDITION + '/' : '/';
        const topics: Topic[] = [];
        for (const path of (await readdir(root, { recursive: true })).sort()) {
          if (!/(^|\/)index\.html$/.test(path.replaceAll('\\', '/'))) continue;
          const url = prefix + path.replaceAll('\\', '/').replace(/index\.html$/, '');
          topics.push(...extractTopics(await readFile(join(root, path), 'utf8'), url));
        }
        if (!topics.length) throw new Error('Empty handbook index');
        await writeFile(join(root, 'topics.json'), JSON.stringify(topics));
        logger.info('Indexed ' + topics.length + ' chapters, headings and settings.');
      },
    },
  };
}
