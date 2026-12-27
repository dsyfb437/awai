import './prism-config';
import prism from 'prismjs';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-cpp';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-rust';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-yaml';
import 'prismjs/components/prism-go';
import 'prismjs/components/prism-sql';
import { marked, type Token } from 'marked';

export type Syntax = [string, string][];
type Chunk = ReturnType<typeof prism.tokenize>[number];

const supported = new Set(
  'js javascript ts typescript markup html xml css c cpp python py rust java go json sql sh shell bash yaml yml'.split(
    ' '
  )
);

// Keep the grammar in the file reader worker. Pass back text and token names,
// never markup. Large snippets and unsupported grammars stay readable as text.
export function highlight(tokens: Token[]) {
  let remaining = 48_000;
  let pieces = 9000;
  marked.walkTokens(tokens, (token) => {
    if (token.type !== 'code' || !token.lang || token.text.length > Math.min(remaining, 16_000) || pieces <= 0) return;
    const language = token.lang
      .split(/\s+/)[0]
      .toLowerCase()
      .replace(/^c\+\+$/, 'cpp');
    if (!supported.has(language) || !prism.languages[language]) return;
    remaining -= token.text.length;
    const spans: Syntax = [];
    function add(chunk: Chunk | Chunk[], color = '') {
      if (pieces <= 0) return;
      if (Array.isArray(chunk)) for (const c of chunk) add(c, color);
      else if (typeof chunk === 'string') {
        spans.push([color, chunk]);
        --pieces;
      } else add(chunk.content, chunk.type);
    }
    try {
      add(prism.tokenize(token.text, prism.languages[language]));
      if (pieces > 0) Object.assign(token, { syntax: spans });
    } catch {
      /* A malformed snippet can still be shown as plain text. */
    }
  });
}
