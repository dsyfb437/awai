import { exampleLink, handbook } from '../../vendor/showcase.ts';
import type { RehypePlugin } from '@astrojs/markdown-remark';
import { h } from 'hastscript';
import { visit } from 'unist-util-visit';

// Keep chapter links readable on GitHub. Only the rendered handbook uses site routes.
export const guideLinks =
  ({ base = '/', trailingSlash }: { base?: string; trailingSlash?: boolean }): RehypePlugin =>
  () =>
  (tree, file) => {
    const source = file.path.replaceAll('\\', '/');
    const guide = /(?:^|\/)docs\/(?:en\/)?guide\/[^/]+\.md$/.test(source);
    const reference = guide && source.endsWith('/reference.md');
    visit(tree, 'element', (node) => {
      // Keep the Markdown table usable on GitHub. Each YAML key is also a
      // linkable address on the site, even when JavaScript is disabled.
      if (reference && node.tagName === 'tr') {
        const cell = node.children.find((child) => child.type === 'element' && child.tagName === 'td');
        if (cell?.type !== 'element') return;
        const code = cell.children[0];
        const key = code?.type === 'element' && code.tagName === 'code' && code.children[0];
        if (!key || key.type !== 'text' || !/^(?:site|metadata|i18n|ui|apps)\.\w+(?:\.\w+)*$/.test(key.value)) return;
        const offset = key.value.lastIndexOf('.') + 1;
        const prefix = key.value.slice(0, offset);
        node.properties.id = key.value;
        cell.children = [
          h('a', { href: '#' + key.value, title: (source.includes('/docs/en/') ? 'Go to ' : '定位到 ') + key.value }, [
            h('code', [h('span', prefix), key.value.slice(offset)]),
          ]),
        ];
      }
      const href = node.properties.href;
      if (node.tagName !== 'a' || typeof href !== 'string') return;
      node.properties.href = exampleLink(href);
      if (!guide) return;
      const chapter = href.match(/^(?:\.\/)?([a-z0-9-]+)\.md([?#].*)?$/i);
      if (!chapter) return;
      const route = [...base.split('/').filter(Boolean), ...(handbook ? [] : ['guide']), chapter[1]].join('/');
      node.properties.href = '/' + route + (trailingSlash ? '/' : '') + (chapter[2] ?? '');
    });
  };
