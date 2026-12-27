import { copyText } from './copy.ts';
import { JSON_SCHEMA, load } from 'js-yaml';
import { Marked, type Token } from 'marked';

// Claim TeX delimiters before Markdown interprets underscores or escapes.
// Marked handles code fences and backticks independently of these tokenizers.
const marked = new Marked({
  extensions: [
    {
      name: 'trialDisplay',
      level: 'block',
      start(src) {
        return src.indexOf('\n$$');
      },
      tokenizer(src) {
        const match = /^\$\$[ \t]*\n?([\s\S]+?)\$\$[ \t]*(?:\n|$)/.exec(src);
        if (match) return { type: 'trialDisplay', raw: match[0], text: match[1].trim() };
      },
    },
    {
      name: 'trialInline',
      level: 'inline',
      start(src) {
        return src.indexOf('$');
      },
      tokenizer(src) {
        const match = /^\$(?![\s$])((?:\\[^\n]|[^\n$\\])+?)\$(?![\d$])/.exec(src);
        if (match && !/\s$/.test(match[1])) return { type: 'trialInline', raw: match[0], text: match[1] };
      },
    },
  ],
});

export interface TrialPost {
  title: string;
  lang?: string;
  translationKey?: string;
  description: string;
  date: string;
  category: string;
  image: string;
  tokens: Token[];
  draft: boolean;
  file: string;
  body: string;
  summary: string;
  tags: string[];
  pictures: { raw: string; href: string }[];
  restriction: string;
}

function text(value: unknown) {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
}

function plain(tokens: Token[] = [], depth = 0): string {
  if (depth > 32) return '';
  return tokens
    .map((token) => {
      if (token.type === 'br') return ' ';
      if (token.type === 'html' || token.type === 'image') return '';
      if ('tokens' in token && token.tokens) return plain(token.tokens, depth + 1);
      return 'text' in token ? token.text : '';
    })
    .join('')
    .trim();
}

export function readPost(file: string, input: string): TrialPost {
  const raw = input.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  if (!raw.trim() || raw.includes('\0'))
    throw new Error(copyText('请选择有内容的 UTF-8 文本。', 'Choose a nonempty UTF-8 text file.'));
  const front = raw.match(/^---[ \t]*\n([\s\S]*?)^---[ \t]*(?:\n|$)/m);
  const hasHeader = front && front.index === 0;
  let meta: Record<string, unknown> = {};
  if (/^---[ \t]*\n/.test(raw) && !hasHeader)
    throw new Error(copyText('请检查文章开头的 YAML。', 'Check the YAML at the top of the post.'));
  if (hasHeader) {
    try {
      const data = load(front[1], { schema: JSON_SCHEMA });
      if (data != null && (typeof data !== 'object' || Array.isArray(data))) throw new Error();
      meta = (data || {}) as Record<string, unknown>;
    } catch {
      throw new Error(copyText('请检查文章开头的 YAML。', 'Check the YAML at the top of the post.'));
    }
  }
  let body = hasHeader ? raw.slice(front[0].length) : raw;
  const tokens = Array.from(marked.lexer(body));
  const pictures: TrialPost['pictures'] = [];
  let rawHtml = false;
  // A small source file may still expand to an enormous table or list.
  // Reject it in the worker, before cloning the tree or creating DOM nodes.
  let count = 0;
  marked.walkTokens(tokens, (token) => {
    if (token.type === 'image') pictures.push({ raw: token.raw, href: token.href });
    if (token.type === 'html') rawHtml = true;
    if (token.type === 'table') count += token.header.length * (token.rows.length + 1);
    if (++count > 15000) throw new Error(copyText('请截取文章的一部分试排。', 'Try previewing a shorter excerpt.'));
  });
  const first = tokens.find((t) => t.type !== 'space');
  let title = text(meta.title);
  if (first?.type === 'heading' && first.depth === 1 && !title) {
    title = plain(first.tokens);
    body = body.replace(first.raw, '');
    tokens.splice(tokens.indexOf(first), 1);
  }
  const summary = tokens.find((t) => t.type === 'paragraph');
  const intro = summary?.type === 'paragraph' ? plain(summary.tokens) : '';
  const category = meta.category ?? meta.categories;
  const stamp = text(meta.published ?? meta.date ?? meta.publishDate);
  const restriction = /\.mdx$/i.test(file)
    ? copyText('MDX 组件请在本地导入', 'Import MDX components locally')
    : ['password', 'encrypted', 'passwordHint', 'private', 'hidden', 'protected'].some((key) =>
          Object.hasOwn(meta, key)
        )
      ? copyText('含访问限制，请在本地导入', 'Import restricted posts locally')
      : rawHtml
        ? copyText('含 HTML，请在本地导入', 'Import HTML locally')
        : '';
  return {
    file,
    body,
    pictures,
    restriction,
    ...(text(meta.lang) ? { lang: text(meta.lang) } : {}),
    ...(text(meta.translationKey) ? { translationKey: text(meta.translationKey) } : {}),
    summary: text(meta.description) || text(meta.excerpt) || text(meta.summary),
    tags: Array.isArray(meta.tags) ? meta.tags.slice(0, 80).map(text).filter(Boolean) : [],
    title: title || file.replace(/\.(mdx?|markdown)$/i, ''),
    description:
      text(meta.description) ||
      text(meta.excerpt) ||
      text(meta.summary) ||
      (intro.length > 160 ? intro.slice(0, 160) + '…' : intro),
    date: /^\d{4}-\d\d-\d\d/.test(stamp) ? stamp.slice(0, 10) : '',
    category: text(Array.isArray(category) ? category[0] : category),
    image: text(meta.image) || text(meta.cover),
    draft:
      (Object.hasOwn(meta, 'draft') && meta.draft !== false) ||
      meta.published === false ||
      meta.publish === false ||
      meta.status === 'draft',
    tokens,
  };
}
