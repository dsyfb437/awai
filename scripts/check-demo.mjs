import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';
import { load } from 'js-yaml';
const root = path.resolve('dist');
const { site: config, apps } = load(readFileSync('site/config.yaml', 'utf8'));
const prefix = '/' + (config.base || '').split('/').filter(Boolean).join('/');
const base = prefix === '/' ? '' : prefix;
const origin = new URL(config.site).origin;
function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(file) : [file];
  });
}
function localFile(pathname) {
  assert.ok(!base || pathname === base || pathname.startsWith(base + '/'), '链接缺少部署前缀 ' + pathname);
  const file = path.resolve(root, '.' + decodeURIComponent(pathname.slice(base.length) || '/'));
  assert.ok(file === root || file.startsWith(root + path.sep));
  if (existsSync(file) && statSync(file).isDirectory()) return path.join(file, 'index.html');
  return file;
}
const htmlFiles = walk(root).filter((f) => f.endsWith('.html'));
const guideIds = new Map();
let checked = 0;
for (const file of htmlFiles) {
  const rel = path
    .relative(root, file)
    .split(path.sep)
    .join('/')
    .replace(/index\.html$/, '');
  const page = new URL(base + '/' + rel, origin);
  const html = readFileSync(file, 'utf8');
  for (const match of html.matchAll(/<(?:a|link|img|script|iframe|source)\b[^>]*?\s(?:href|src)="([^"]+)"/gi)) {
    const url = new URL(match[1].replaceAll('&amp;', '&'), page);
    if (url.origin !== origin || !['http:', 'https:'].includes(url.protocol)) continue;
    const target = localFile(url.pathname);
    assert.ok(existsSync(target), rel + ' → ' + url.pathname);
    if (url.hash && url.pathname.startsWith(base + '/guide/') && target.endsWith('.html')) {
      if (!guideIds.has(target)) {
        const ids = readFileSync(target, 'utf8').matchAll(/\sid="([^"]+)"/g);
        guideIds.set(target, new Set(Array.from(ids, (m) => m[1])));
      }
      const id = decodeURIComponent(url.hash.slice(1));
      assert.ok(guideIds.get(target).has(id), rel + ' → ' + url.pathname + '#' + id);
    }
    checked++;
  }
}
for (const file of [
  'rss.xml',
  'atom.xml',
  'sitemap-index.xml',
  'llms.txt',
  'pagefind/pagefind.js',
  'api/site-stats.json',
  'api/allPostMeta.json',
]) {
  assert.ok(existsSync(path.join(root, file)), file);
}
for (const [setting, defaultDirectory] of [
  ['category', 'categories'],
  ['tag', 'tags'],
]) {
  const settings = apps?.blog?.[setting];
  const directory = settings?.pathname?.replace(/^\/+|\/+$/g, '') || defaultDirectory;
  const enabled = settings?.isEnabled ?? true;
  assert.equal(existsSync(path.join(root, directory, 'index.html')), enabled, '索引页开关 ' + setting);
}
const guideDir = path.join(root, 'guide');
if (existsSync(guideDir)) {
  const index = readFileSync(path.join(guideDir, 'index.html'), 'utf8');
  const chapters = readdirSync('docs/guide')
    .filter((name) => name.endsWith('.md'))
    .map((name) => {
      const source = readFileSync(path.join('docs/guide', name), 'utf8');
      const metadata = load(source.split(/^---\s*$/m)[1]);
      return { ...metadata, slug: name.slice(0, -3) };
    })
    .sort((a, b) => a.order - b.order);
  assert.ok(chapters.length > 1 && new Set(chapters.map((chapter) => chapter.order)).size === chapters.length);
  const chapterPath = (slug) => base + '/guide/' + slug + (config.trailingSlash ? '/' : '');
  for (const [i, chapter] of chapters.entries()) {
    assert.ok(index.includes('href="' + chapterPath(chapter.slug) + '"'), '手册入口 ' + chapter.slug);
    const page = readFileSync(localFile(new URL(chapterPath(chapter.slug), origin).pathname), 'utf8');
    assert.ok(
      page.includes(chapter.title) && page.includes('data-pagefind-body') && page.includes('post-outline'),
      chapter.slug
    );
    for (const [rel, neighbour] of [
      ['prev', chapters[i - 1]],
      ['next', chapters[i + 1]],
    ]) {
      const link = [...page.matchAll(/<a\s[^>]*>/g)].find(([tag]) => tag.includes('rel="' + rel + '"'));
      if (neighbour)
        assert.ok(link?.[0].includes('href="' + chapterPath(neighbour.slug) + '"'), chapter.slug + ' ' + rel);
      else assert.equal(link, undefined, chapter.slug + ' ' + rel);
    }
    for (const anchor of chapter.aliases || []) assert.ok(index.includes('id="' + anchor + '"'), anchor);
  }
}
const searchDir = path.join(root, 'pagefind');
const searchEngines = readdirSync(searchDir).filter((name) => /^wasm\..+\.pagefind$/.test(name));
assert.ok(searchEngines.length, 'Missing Pagefind search engine');
for (const name of searchEngines) {
  assert.doesNotThrow(() => gunzipSync(readFileSync(path.join(searchDir, name))), 'Incomplete search engine: ' + name);
}
const stats = JSON.parse(readFileSync(path.join(root, 'api/site-stats.json'), 'utf8'));
const meta = JSON.parse(readFileSync(path.join(root, 'api/allPostMeta.json'), 'utf8'));
assert.equal(stats.posts, meta.filter((p) => !p.password).length);
assert.ok(Number.isInteger(stats.characters) && stats.characters >= 0);
// Verify the rendered sample, not only the remark plugins. Astro can finish
// building with code fences when a diagram renderer failed to load.
const sample = path.join(root, 'posts/markdown-extensions/index.html');
if (existsSync(sample)) {
  const html = readFileSync(sample, 'utf8');
  const post = apps?.blog?.post ?? {};
  if (html.includes('阅读器向博客请求最新文章')) {
    for (const lang of ['mermaid', 'plantuml']) {
      const found = html.includes('data-diagram="' + lang + '"');
      assert.equal(found, post[lang] !== false, lang + ' 图表示例没有按配置渲染');
    }
    if (post.pythonAdmonitions !== false) assert.match(html, /<details\b[^>]*data-callout="tip"/);
  }
}
const sealed = path.join(root, 'posts/sealed/index.html');
if (existsSync(sealed)) {
  const privateText = '为自己的文章设置口令';
  for (const file of [...htmlFiles, ...['atom.xml', 'rss.xml', 'llms.txt'].map((f) => path.join(root, f))]) {
    assert.ok(!readFileSync(file, 'utf8').includes(privateText), file);
  }
  assert.ok(readFileSync(sealed, 'utf8').includes('data-cipher='));
}
console.log(
  htmlFiles.length + ' HTML pages, ' + checked + ' local references, feeds, search index and article totals passed.'
);
