import { initMerman, renderSvg, assertSafeSvgForDom } from '@mermanjs/web';
import { readFile } from 'node:fs/promises';
import type { RemarkPlugin } from '@astrojs/markdown-remark';
import { h } from 'hastscript';
import { visit } from 'unist-util-visit';
import { isArticle } from './post-markup.ts';

// Same renderer as Firefly. Neither the WASM module nor the renderer belongs
// in the client bundle. Don't even initialize them on builds without diagrams.
async function loadRenderer() {
  const wasm = new URL(import.meta.resolve('@mermanjs/web/pkg/merman_wasm_bg.wasm'));
  await initMerman({ wasm: { module_or_path: await readFile(wasm) } });
  return (source: string, theme: 'light' | 'dark', alt: string) => {
    // Keep diagrams self-contained, including inside a password-protected post.
    const svg = renderSvg(source, {
      host_theme: { preset: theme === 'dark' ? 'editor-dark' : 'editor-light' },
      svg: { diagram_id: 'aw-diagram', pipeline: 'parity' },
    });
    assertSafeSvgForDom(svg);
    const viewBox = svg
      .match(/<svg\b[^>]*\bviewBox="([^"]+)"/)?.[1]
      .split(/\s+/)
      .map(Number);
    const [, , width, height] = viewBox ?? [];
    if (!(width > 0 && height > 0)) throw new Error('Missing SVG dimensions');
    // Give lightboxes natural dimensions large enough for zooming and panning.
    const intrinsic = svg.replace(
      /^<svg\b([^>]*)>/,
      (_, attrs: string) =>
        '<svg' +
        attrs.replace(/\s(?:width|height)="[^"]*"/g, '').replace(/max-width:\s*[^;]+;?/, '') +
        ' width="' +
        Math.ceil(width * 3) +
        '" height="' +
        Math.ceil(height * 3) +
        '">'
    );
    const src = 'data:image/svg+xml;base64,' + Buffer.from(intrinsic).toString('base64');
    return h(
      'span.diagram-' + theme,
      h('img', { src, alt, width: Math.ceil(width), height: Math.ceil(height), decoding: 'async' })
    );
  };
}
let renderer: ReturnType<typeof loadRenderer> | undefined;

export const mermaidDiagrams: RemarkPlugin = () => async (tree, file) => {
  if (!isArticle(file.path)) return;
  const diagrams: Array<() => Promise<void>> = [];
  visit(tree, 'code', (node, index, parent) => {
    if (node.lang?.toLowerCase() !== 'mermaid' || !parent || index === undefined) return;
    const id = 'aw-mermaid-' + (diagrams.length + 1);
    diagrams.push(async () => {
      const render = await (renderer ??= loadRenderer());
      const alt =
        node.value.match(/^\s*accTitle\s*:\s*(.+)$/m)?.[1]?.trim() ||
        node.meta?.match(/\btitle="([^"]+)"/)?.[1] ||
        'Mermaid 图表';
      try {
        const images = [render(node.value, 'light', alt), render(node.value, 'dark', alt)];
        parent.children[index] = {
          type: 'blockquote',
          children: [],
          data: { hName: 'figure', hProperties: { className: ['post-mermaid'], id }, hChildren: images },
        };
      } catch {
        // Keep invalid syntax as an ordinary fenced block with copy support.
        // Do not log diagram text: this may be a sealed article.
        console.warn('[mermaid] ' + file.basename + ':' + (node.position?.start.line ?? '?') + ' 渲染失败，已保留源码');
      }
    });
  });
  for (const diagram of diagrams) await diagram();
};
