import { createHash } from 'node:crypto';
import { lstatSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMath from 'remark-math';
import { visit } from 'unist-util-visit';
import { normalized, pathName } from './article.mjs';

const markdown = unified().use(remarkParse).use(remarkMath);
export const relative = (root, file) => path.relative(root, file).split(path.sep).join('/');
export const inside = (root, file) => {
  const rel = path.relative(root, file);
  return !path.isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + path.sep);
};

// All input paths, including public assets, stay under the selected project.
// Inspect each component so a link under an otherwise valid directory cannot escape.
export function inputStat(root, file) {
  if (!inside(root, file)) return;
  let current = root;
  let stat;
  for (const name of path.relative(root, file).split(path.sep)) {
    if (!name || /^[.]|[:\\\p{Cc}]|^node_modules$/iu.test(name)) return;
    current = path.join(current, name);
    stat = lstatSync(current, { throwIfNoEntry: false });
    if (!stat || stat.isSymbolicLink()) return;
  }
  return stat;
}

const images = /\.(?:avif|gif|jpe?g|png|webp|svg)$/i;
const downloads = /\.(?:pdf|zip|txt|csv|epub|mp3|mp4|ogg|wav|webm|pptx?|docx?|xlsx?)$/i;
const pathKey = (name) => normalized(name.replace(/\/index\.html$/i, '/'));

export function linkIndex(posts) {
  const paths = new Map();
  const add = (name, post) => {
    const key = pathKey(name);
    paths.set(key, paths.has(key) && paths.get(key) !== post ? null : post);
  };
  for (const post of posts) {
    if (post.oldPath) add(post.oldPath, post);
    add(post.targetPath, post);
    const name = post.name.replace(/\.md$/i, '');
    add('post:' + name, post);
    add('post:' + post.id, post);
    add('file:' + post.file, post);
    add('file:' + post.file.replace(/\.md$/i, ''), post);
    add('file:' + post.file.replace(/\/index\.md$/i, ''), post);
  }
  return paths;
}

// Patch only the URL bytes. Re-serializing an entire document changes list
// indentation, math, code blocks and the author's choice of Markdown syntax.
function urlRange(source, node) {
  // A linked thumbnail has two destinations, one inside the link label.
  const start = node.children?.at(-1)?.position.end.offset ?? node.position.start.offset;
  const snippet = source.slice(start, node.position.end.offset);
  const delimiter = node.type === 'definition' ? /\]:\s*/ : /\]\(\s*/;
  const match = delimiter.exec(snippet);
  if (!match) return;
  let begin = match.index + match[0].length;
  let end = begin;
  if (snippet[begin] === '<') {
    begin++;
    end = snippet.indexOf('>', begin);
    if (end < 0) return;
  } else {
    let depth = 0;
    while (end < snippet.length) {
      const c = snippet[end];
      if (c === '\\') {
        end += 2;
        continue;
      }
      if (c === '(') depth++;
      if (c === ')' && !depth) break;
      if (c === ')') depth--;
      if (/\s/.test(c)) break;
      end++;
    }
  }
  if (!node.url || !snippet.slice(begin, end)) return;
  return [start + begin, start + end];
}

function candidates(post, opt, name, asset) {
  const stem = post.file.replace(/\.md$/i, '');
  const dir = path.posix.dirname(post.file);
  if (name.startsWith('/')) {
    const base = opt.base.replace(/\/+$/, '') + '/';
    const suffix = name.startsWith(base) ? name.slice(base.length) : name.slice(1);
    return [path.join(opt.source, opt.from === 'hexo' ? opt.sourceDir : 'public', suffix)];
  }
  const roots = [dir];
  if (opt.from === 'hexo') {
    if (asset || opt.hexoConfig.post_asset_folder) roots.unshift(stem);
    else roots.push(stem);
    roots.push(opt.sourceDir);
  } else roots.push('public');
  return roots.map((folder) => path.resolve(opt.source, folder, name));
}

export function rewrite(post, opt, index) {
  const files = new Map(),
    dependencies = new Set(),
    edits = [];
  const fail = (text) => post.errors.push(text);
  const note = (text) => post.notes.push(text);
  const folder = path.posix.dirname(post.output);
  function postLink(other, ref) {
    if (!other) {
      fail('无法定位唯一的目标文章 ' + ref);
      return;
    }
    if (!post.data.draft && other.data.draft) {
      fail('公开文章链接到了草稿 ' + ref);
      return;
    }
    dependencies.add(other);
    return encodeURI(other.targetPath);
  }
  function resolveLink(input, kind, asset = false) {
    if (!input || input.startsWith('#') || input.startsWith('?') || input.startsWith('//')) return;
    let ref = input;
    if (/^[a-z][a-z\d+.-]*:/i.test(ref)) {
      if (!/^https?:\/\//i.test(ref) || !opt.origin) return;
      const url = new URL(ref);
      if (url.origin !== opt.origin) return;
      ref = url.pathname + url.search + url.hash;
    }
    const suffix = ref.match(/[?#].*$/)?.[0] ?? '';
    const raw = ref.slice(0, ref.length - suffix.length);
    let name;
    try {
      name = decodeURIComponent(raw);
    } catch {
      fail('路径编码无效 ' + raw);
      return;
    }
    if (!name || /[\\\0]/.test(name)) {
      fail('无效路径 ' + raw);
      return;
    }
    const articleKey = name.startsWith('/')
      ? pathKey(name)
      : pathKey('file:' + path.posix.join(path.posix.dirname(post.file), name));
    if (kind !== 'image' && (index.has(articleKey) || /\.mdx?$/i.test(name))) {
      const url = postLink(index.get(articleKey), raw);
      return url && url + suffix;
    }
    const image = images.test(name);
    if (!image && !downloads.test(name)) {
      if (kind === 'image' || asset || /^\.\.?\//.test(name)) fail('需手动处理资源 ' + raw);
      else note('保留未匹配的链接，请核对 ' + raw);
      return;
    }
    const file = candidates(post, opt, name, asset).find((file) => inputStat(opt.source, file)?.isFile());
    if (!file) {
      fail('找不到可读取的本地资源 ' + raw);
      return;
    }
    if (kind === 'image' && !image) {
      fail('图片格式不支持 ' + raw);
      return;
    }
    const inline = image && kind !== 'link';
    if (!inline && post.data.draft) {
      fail('草稿中的下载附件不会写入公开目录 ' + raw);
      return;
    }
    const data = readFileSync(file);
    const hash = createHash('sha256').update(data).digest('hex').slice(0, 20);
    const filename = hash + path.extname(file).toLowerCase();
    const dest = inline ? folder + '/media/' + filename : 'public/awai-files/' + filename;
    files.set(dest, { source: relative(opt.source, file), dest, data });
    if (inline && suffix) note('本地图片已移除查询或片段 ' + raw);
    return inline ? './media/' + filename : pathName(opt.target.SITE.base, 'awai-files/' + filename, false) + suffix;
  }
  if (post.data.image && post.data.image !== 'api')
    post.data.image = resolveLink(post.data.image, 'image') ?? post.data.image;
  const root = markdown.parse(post.body);
  const downloadsById = new Set();
  visit(root, 'linkReference', (node) => downloadsById.add(node.identifier));
  visit(root, (node) => {
    if (['image', 'link', 'definition'].includes(node.type)) {
      const kind =
        node.type === 'image' || (node.type === 'definition' && !downloadsById.has(node.identifier)) ? 'image' : 'link';
      const url = resolveLink(node.url, kind);
      if (url && url !== node.url) {
        const range = urlRange(post.body, node);
        if (range) edits.push([...range, url]);
        else fail('需手动改写第 ' + node.position.start.line + ' 行的链接');
      }
    }
    if (node.type === 'html' && /(?:src|href|poster)\s*=\s*["'](?!https?:|#|\/\/)/i.test(node.value))
      note('第 ' + node.position.start.line + ' 行含 HTML 路径，请手动核对');
    if (node.type !== 'text') return;
    const start = node.position.start.offset;
    const text = post.body.slice(start, node.position.end.offset);
    if (/^\s*:::\s*[\w-]+/m.test(text)) note('第 ' + node.position.start.line + ' 行有扩展语法，请检查渲染');
    if (opt.from !== 'hexo') return;
    for (const token of text.matchAll(/\{%\s*([\w-]+)\s*([^{}]*?)%\}/g)) {
      const [, tag, args] = token;
      const [, quoted, single, plain, title] = /^(?:"([^"]+)"|'([^']+)'|(\S+))\s*(.*)$/.exec(args.trim()) ?? [];
      const target = quoted ?? single ?? plain;
      if (!target || !['asset_img', 'asset_link', 'post_link'].includes(tag)) {
        note('未转换 Hexo 标签 ' + tag + '，请检查第 ' + node.position.start.line + ' 行');
        continue;
      }
      const other = tag === 'post_link' && index.get(pathKey('post:' + target));
      const url =
        tag === 'post_link'
          ? postLink(other, target)
          : resolveLink(target, tag === 'asset_img' ? 'image' : 'link', true);
      if (!url) continue;
      const label = (title.replace(/^(["'])(.*)\1$/, '$2') || other?.data.title || target).replace(/[\\[\]]/g, '\\$&');
      const offset = start + token.index;
      edits.push([offset, offset + token[0].length, (tag === 'asset_img' ? '!' : '') + '[' + label + '](' + url + ')']);
    }
  });
  let next = post.body;
  let boundary = next.length;
  for (const [start, end, value] of edits.sort((a, b) => b[0] - a[0])) {
    if (end > boundary) {
      fail('存在嵌套的扩展语法，请手动改写');
      continue;
    }
    next = next.slice(0, start) + value + next.slice(end);
    boundary = start;
  }
  return { body: next, files, dependencies };
}
