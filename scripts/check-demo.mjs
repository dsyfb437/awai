import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';
import { load } from 'js-yaml';
import { checkOutput } from '../src/utils/release-checks.ts';
import { calloutThemes } from '../src/utils/callout-options.ts';
const root = path.resolve('dist');
const { site: config, apps, i18n } = load(readFileSync('site/config.yaml', 'utf8'));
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
const { references: checked } = checkOutput(root, config, config.hostedPaths, undefined, i18n?.locales);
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
for (const locale of ['', ...(i18n?.locales ?? [])]) {
  const lang = locale || i18n?.language || 'en';
  const directory = path.join(root, locale);
  const home = readFileSync(path.join(directory, 'index.html'), 'utf8');
  assert.ok(home.includes('lang="' + lang + '"'), lang + ' lang');
  assert.equal(/<details\b[^>]*data-languages\b/.test(home), Boolean(i18n?.locales?.length), lang + ' language menu');
  const updates = path.join(directory, 'dynamic', 'index.html');
  if (existsSync(updates)) {
    const html = readFileSync(updates, 'utf8');
    // The space between these siblings is a text node in Svelte's SSR output.
    if (html.includes('page-loading-spinner')) {
      assert.match(html, /<span [^>]*page-loading-spinner[^>]*><\/span> <p>/, lang + ' dynamic SSR whitespace');
    }
  }
  if (process.env.AWAI_DEMO_UMAMI) {
    const { scriptUrl, websiteId } = JSON.parse(process.env.AWAI_DEMO_UMAMI);
    const trackers = home.match(/<script\b[^>]*\sdata-website-id="[^"]+"[^>]*>/g) ?? [];
    assert.equal(trackers.length, 1, lang + ' demo tracker');
    for (const attr of [
      'src="' + scriptUrl + '"',
      'data-website-id="' + websiteId + '"',
      'data-domains="' + new URL(origin).hostname + '"',
      'data-exclude-search="true"',
      'data-exclude-hash="true"',
      'data-performance="true"',
      'data-errors="true"',
      'data-keep-campaigns="true"',
      'data-do-not-track="true"',
      'data-auto-pageview="false"',
    ]) {
      assert.ok(trackers[0].includes(attr), lang + ' ' + attr);
    }
    const controls = home.match(/<aside\b[^>]*\sdata-demo-privacy\b[^>]*>[\s\S]*?<\/aside>/)?.[0];
    assert.ok(controls, lang + ' replay controls');
    assert.match(controls, /^<aside\b[^>]*\sdata-no-recording\b[^>]*\shidden\b/, lang + ' private by default');
    for (const action of ['allow', 'decline', 'settings', 'stop']) {
      assert.match(controls, new RegExp('<button\\b[^>]*\\sdata-' + action + '\\b'), lang + ' replay ' + action);
    }
    assert.ok(!home.includes('/recorder.js'), lang + ' no automatic replay');
  } else {
    assert.ok(!home.includes('data-demo-privacy'), lang + ' no demo replay controls in other builds');
  }
  for (const file of ['rss.xml', 'atom.xml', 'pagefind/pagefind.js', 'api/site-stats.json', 'sitemap-index.xml'])
    assert.ok(existsSync(path.join(directory, file)), lang + ' ' + file);
  assert.equal(
    (home.match(/<a\b[^>]*\sdata-aw-locale\b/g) ?? []).length,
    i18n?.locales?.length ?? 0,
    lang + ' language links'
  );
  const guideDir = path.join(directory, 'guide');
  const docs = /^en(?:-|$)/i.test(lang) && existsSync('docs/en/guide') ? 'docs/en/guide' : 'docs/guide';
  if (existsSync(guideDir)) {
    const index = readFileSync(path.join(guideDir, 'index.html'), 'utf8');
    const chapters = readdirSync(docs)
      .filter((name) => name.endsWith('.md'))
      .map((name) => {
        const source = readFileSync(path.join(docs, name), 'utf8');
        const metadata = load(source.split(/^---\s*$/m)[1]);
        return { ...metadata, source, slug: name.slice(0, -3) };
      })
      .sort((a, b) => a.order - b.order);
    assert.ok(chapters.length > 1 && new Set(chapters.map((chapter) => chapter.order)).size === chapters.length);
    const chapterPath = (slug) =>
      base + (locale ? '/' + locale : '') + '/guide/' + slug + (config.trailingSlash ? '/' : '');
    for (const [i, chapter] of chapters.entries()) {
      assert.ok(index.includes('href="' + chapterPath(chapter.slug) + '"'), '手册入口 ' + chapter.slug);
      const page = readFileSync(localFile(new URL(chapterPath(chapter.slug), origin).pathname), 'utf8');
      assert.ok(
        (page.includes(chapter.title) || page.includes(chapter.title.replaceAll('&', '&amp;'))) &&
          page.includes('data-pagefind-body') &&
          page.includes('post-outline'),
        chapter.slug
      );
      assert.equal(page.includes('<aw-reference '), chapter.tool === 'reference', chapter.slug);
      assert.equal(page.includes('<aw-appearance '), chapter.tool === 'preview', chapter.slug);
      assert.equal(page.includes('<aw-tryout '), chapter.tool === 'preview', chapter.slug);
      if (chapter.tool === 'reference') {
        const keys = [...chapter.source.matchAll(/^\|\s*`([\w.]+)`\s*\|/gm)].map((match) => match[1]);
        const links = [...page.matchAll(/<tr\b[^>]*\bid="([^"]+)"/g)].map((match) => match[1]);
        assert.deepEqual(links, keys, '每个配置项应有对应的静态锚点');
        for (const key of keys) assert.ok(page.includes('href="#' + key + '"'), key);
      }
      if (chapter.tool === 'preview') {
        const invite = page.match(/<p\b[^>]*\sdata-zip-feedback\b[^>]*>[\s\S]*?<\/p>/)?.[0];
        if (process.env.AWAI_DEMO_TWIKOO?.trim() && config.preset === 'demo') {
          const guestbook = base + (locale ? '/' + locale : '') + '/guestbook' + (config.trailingSlash ? '/' : '');
          assert.ok(invite?.includes('href="' + guestbook + '#post-comments"'), lang + ' feedback destination');
          assert.match(invite, /^<p\b[^>]*\shidden\b/, lang + ' feedback starts hidden');
          assert.match(invite, /target="_blank"/, lang + ' keep the wizard open');
          assert.ok(readFileSync(localFile(guestbook), 'utf8').includes('id="post-comments"'), lang + ' feedback form');
        } else assert.equal(invite, undefined, lang + ' no feedback invitation in template builds');
        for (const layout of ['list', 'grid', 'columns']) assert.ok(page.includes('value="' + layout + '"'), layout);
        for (const theme of calloutThemes) {
          assert.ok(page.includes('value="' + theme + '"'), theme);
          assert.ok(page.includes('data-sample-' + theme + '-callout="tip"'), theme);
        }
      }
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
