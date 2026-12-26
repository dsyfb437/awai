import { initMerman, renderSvg, assertSafeSvgForDom } from '@mermanjs/web';
import { render as renderPlant } from '@p10node/plantuml';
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
    return diagramImage(svg, theme, alt);
  };
}
let renderer: ReturnType<typeof loadRenderer> | undefined;

function diagramImage(svg: string, theme: 'light' | 'dark', alt: string) {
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
}

// The local PlantUML subset has no network or filesystem loader. Reject
// unsupported directives explicitly, as the renderer silently ignores some.
function plantImages(source: string, alt: string) {
  if (
    /^\s*(?:!(?:include\w*|function|procedure|import|theme)\b|@start(?!uml\b))/im.test(source) ||
    (source.match(/^\s*@startuml\b/gim)?.length ?? 0) > 1
  )
    throw new Error('Unsupported PlantUML block');
  const { svg } = renderPlant(/^\s*@startuml\b/im.test(source) ? source : '@startuml\n' + source + '\n@enduml');
  // Only change the renderer's built-in palette, never text or labels.
  const palette: Record<string, string> = {
    '#ffffff': '#171b26',
    '#4b5563': '#cbd5e1',
    '#eef2fb': '#28344b',
    '#5b6f9a': '#9ab4df',
    '#1f2937': '#f1f5f9',
    '#9aa3b2': '#7c8da4',
    '#f3f4f6': '#272f41',
    '#111827': '#f1f5f9',
    '#374151': '#dbe4ef',
    '#fef3c7': '#534225',
    '#fef9c3': '#534225',
    '#f9fafb': '#222c41',
  };
  const dark = svg.replace(/\b(fill|stroke)="(#[\da-f]{6})"/gi, (original, attr: string, color: string) =>
    palette[color.toLowerCase()] ? attr + '="' + palette[color.toLowerCase()] + '"' : original
  );
  return [diagramImage(svg, 'light', alt), diagramImage(dark, 'dark', alt)];
}

export function diagramPlugin(
  options: { mermaid: boolean; plantuml: boolean },
  english = false,
  messages: Record<string, string> = {}
): RemarkPlugin {
  return () => async (tree, file) => {
    if (!isArticle(file.path)) return;
    const diagrams: Array<() => Promise<void>> = [];
    const count = { mermaid: 0, plantuml: 0 };
    visit(tree, 'code', (node, index, parent) => {
      if (!parent || index === undefined) return;
      const lang = node.lang?.toLowerCase();
      const type = lang === 'puml' ? 'plantuml' : lang;
      if ((type !== 'mermaid' && type !== 'plantuml') || !options[type]) return;
      const id = 'aw-' + type + '-' + ++count[type];
      diagrams.push(async () => {
        const alt =
          node.value.match(/^\s*accTitle\s*:\s*(.+)$/m)?.[1]?.trim() ||
          node.meta?.match(/\btitle="([^"]+)"/)?.[1] ||
          (type === 'plantuml' ? 'PlantUML' : 'Mermaid') + (english ? ' diagram' : (messages[' 图表'] ?? ' 图表'));
        try {
          let images;
          if (type === 'plantuml') images = plantImages(node.value, alt);
          else {
            const render = await (renderer ??= loadRenderer());
            images = [render(node.value, 'light', alt), render(node.value, 'dark', alt)];
          }
          parent.children[index] = {
            type: 'blockquote',
            children: [],
            data: {
              hName: 'figure',
              hProperties: { className: ['post-mermaid'], id, 'data-diagram': type },
              hChildren: images,
            },
          };
        } catch {
          // Keep fenced code (and copy support) on failure. Never expose sealed text in logs.
          console.warn(
            '[' + type + '] ' + file.basename + ':' + (node.position?.start.line ?? '?') + ' 渲染失败，已保留源码'
          );
        }
      });
    });
    for (const diagram of diagrams) await diagram();
  };
}

export const mermaidDiagrams = diagramPlugin({ mermaid: true, plantuml: false });
