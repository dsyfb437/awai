import katex from 'katex';
import 'katex/dist/katex.min.css';

export function typeset(node: HTMLElement, source: string, displayMode: boolean) {
  if (!node.isConnected) return;
  try {
    katex.render(source, node, {
      displayMode,
      trust: false,
      strict: 'error',
      maxSize: 10,
      maxExpand: 300,
      throwOnError: true,
    });
  } catch {
    // During editing an incomplete or unsupported formula keeps its literal source.
    node.textContent = displayMode ? '$$' + source + '$$' : '$' + source + '$';
  }
}
