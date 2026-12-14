import type { RehypePlugin } from '@astrojs/markdown-remark';
import { visit } from 'unist-util-visit';

// Keep chapter links readable on GitHub. Only the rendered handbook uses site routes.
export const guideLinks =
  ({ base = '/', trailingSlash }: { base?: string; trailingSlash?: boolean }): RehypePlugin =>
  () =>
  (tree, file) => {
    if (!/(?:^|\/)docs\/guide\/[^/]+\.md$/.test(file.path.replaceAll('\\', '/'))) return;
    visit(tree, 'element', (node) => {
      const href = node.properties.href;
      if (node.tagName !== 'a' || typeof href !== 'string') return;
      const chapter = href.match(/^(?:\.\/)?([a-z0-9-]+)\.md([?#].*)?$/i);
      if (!chapter) return;
      const route = [...base.split('/').filter(Boolean), 'guide', chapter[1]].join('/');
      node.properties.href = '/' + route + (trailingSlash ? '/' : '') + (chapter[2] ?? '');
    });
  };
