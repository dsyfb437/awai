// Run after the production build. Use the generated metadata so custom prefixes,
// full permalinks, protected pages and posts across pagination boundaries are covered.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';

const { site, apps, i18n } = load(readFileSync(process.argv[2] ?? 'site/config.yaml', 'utf8'));
const display = apps?.blog?.post ?? {};
for (const locale of ['', ...(i18n?.locales ?? [])]) {
  const base = [...(site.base || '').split('/'), locale].filter(Boolean).join('/');
  const dist = path.resolve('dist', locale);
  const read = (file) => readFileSync(path.join(dist, file), 'utf8');
  const articles = JSON.parse(read('api/allPostMeta.json')).sort(
    (a, b) => b.published - a.published || a.id.localeCompare(b.id, 'en')
  );
  const pages = new Map();

  for (const file of readdirSync(dist, { recursive: true })) {
    if (!file.endsWith('index.html') || (!locale && i18n?.locales?.includes(file.split(path.sep)[0]))) continue;
    const html = read(file);
    const id = html.match(/<article\b[^>]*\bdata-post-id="([^"]+)"/)?.[1];
    if (!id) continue;
    const directory = file.split(path.sep).slice(0, -1).join('/');
    const href = '/' + [base, directory].filter(Boolean).join('/') + (site.trailingSlash === false ? '' : '/');
    assert.ok(!pages.has(decodeURIComponent(id)), '重复的文章页 ' + file);
    pages.set(decodeURIComponent(id), { href, html });
  }
  assert.equal(pages.size, articles.length, '文章列表与生成页数量不符');

  const expectedBodies = apps?.blog?.feed?.contentMode === 'summary' ? 0 : articles.length;
  assert.equal((read('rss.xml').match(/<content:encoded>/g) ?? []).length, expectedBodies, 'RSS 全文配置不符');
  assert.equal((read('atom.xml').match(/<content type="html">/g) ?? []).length, expectedBodies, 'Atom 全文配置不符');

  const indexed = new Set();
  for (const file of readdirSync(dist).filter((name) => /^sitemap-\d+\.xml$/.test(name))) {
    for (const [, url] of read(file).matchAll(/<loc>([^<]+)<\/loc>/g)) {
      indexed.add(decodeURI(new URL(url).pathname).replace(/\/$/, ''));
    }
  }
  let total = 0;
  for (const [index, { id, password }] of articles.entries()) {
    const current = pages.get(id);
    assert.ok(current, '文章页缺失 ' + id);
    const { html, href } = current;
    const nav = html.match(/<nav\b[^>]*\bdata-post-navigation\b[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? '';
    for (const [rel, neighbour] of [
      ['prev', articles[index + 1]],
      ['next', articles[index - 1]],
    ]) {
      const link = [...nav.matchAll(/<a\s[^>]+>/g)].find(([tag]) => tag.includes('rel="' + rel + '"'));
      const actual = link?.[0].match(/\bhref="([^"]+)"/)?.[1];
      const expected = display.showNavigation !== false && neighbour ? pages.get(neighbour.id)?.href : undefined;
      assert.equal(actual && decodeURI(actual), expected && decodeURI(expected), href + ' ' + rel);
    }
    const words = html.match(
      /<span\b[^>]*\bdata-post-words\b[^>]*>\s*([\d,]+)\s*(?:字|文字|characters)\s*<\/span>/
    )?.[1];
    if (password || display.showWordCount === false) {
      assert.equal(words, undefined, href + ' 不应显示字数');
    } else {
      assert.ok(words, href + ' 缺少字数');
      total += Number(words.replaceAll(',', ''));
    }
    const notice = html.match(/<aw-post-age\b([^>]*)>[\s\S]*?<span[^>]*>(-?\d+)<\/span>/i);
    if (notice) {
      const days = Number(notice[1].match(/data-days="(\d+)"/)?.[1]);
      assert.ok(days > 0, href + ' 旧文阈值无效');
      // An HTML hidden="false" attribute would still hide the notice without JS.
      assert.equal(/\shidden\b/.test(notice[1]), Number(notice[2]) < days, href + ' 静态旧文提示与天数不符');
    }
    const counter = html.match(/<aw-post-views\b[^>]*>/)?.[0];
    if (password || display.showViews === false || !html.includes('id="post-comments"')) {
      assert.equal(counter, undefined, href + ' 不应请求阅读量');
    }
    if (counter) assert.ok(counter.includes('data-path="' + href.replace(/\/$/, '') + '"'), href + ' 计数路径不符');
    if (counter?.includes('data-service=')) {
      assert.ok(
        counter.includes('data-timeout="' + (display.viewTimeoutMs ?? 12000) + '"'),
        href + ' 阅读量等待时间与配置不符'
      );
    }
    const groups = html.matchAll(/<aw-code-group(?:\s[^>]*)?>([\s\S]*?)<\/aw-code-group>/gi);
    assert.ok(!html.includes('<aw-ref '), href + ' 有未处理的 Wiki 链接');
    if (display.postCards === false || display.wikiLinks === false)
      assert.ok(!/<a\b[^>]*\bpost-reference\b/.test(html), href + ' 文章卡片未关闭');
    for (const lang of ['mermaid', 'plantuml']) {
      if (display[lang] === false)
        assert.ok(!html.includes('data-diagram="' + lang + '"'), href + ' ' + lang + ' 未关闭');
    }
    const poster = html.match(/<aw-share-poster\b[^>]*>/)?.[0];
    assert.equal(
      Boolean(poster),
      !password && display.showShare !== false && display.sharePoster !== false,
      href + ' 海报开关不符'
    );
    if (poster) {
      const url = new URL(poster.match(/data-url="([^"]+)"/)[1]);
      assert.equal(
        decodeURI(url.pathname).replace(/\/$/, ''),
        decodeURI(href).replace(/\/$/, ''),
        href + ' 海报地址不符'
      );
    }
    if (display.codeLanguageIcons === false)
      assert.ok(!html.includes('class="ec-lang-icon"'), href + ' 代码图标未关闭');
    for (const [element, group] of groups) {
      if (element.slice(0, element.indexOf('>')).includes('data-mdx-tabs')) {
        assert.notEqual(display.mdxComponents, false, href + ' 已关闭 MDX 组件');
        assert.ok((group.match(/<div><p><strong>/gi) ?? []).length >= 2, href + ' MDX 页签需要至少两段内容');
      } else {
        assert.notEqual(display.codeGroups, false, href + ' 已关闭代码分组');
        assert.ok((group.match(/<pre\b/gi) ?? []).length >= 2, href + ' 代码页签需要至少两段代码');
      }
      assert.ok(!/<div\b[^>]*\sdata-inactive[=>\s]/.test(group), href + ' 无脚本模式须能阅读所有代码');
    }
    const noindex = /<meta\b(?=[^>]*\bname=["']robots["'])(?=[^>]*\bcontent=["'][^"']*\bnoindex\b)/i.test(
      html.split('</head>', 1)[0]
    );
    const listed = indexed.has(decodeURI(href).replace(/\/$/, ''));
    assert.equal(listed, !noindex, href + ' 站点地图与 robots 不一致');
    if (password) {
      assert.ok(!html.includes('<aw-post-age'), href + ' 加密文章不显示时效提示');
      assert.ok(noindex, href + ' 加密文章应禁止索引');
    }
    if (display.imageCaptions === false) assert.ok(!html.includes('class="post-figure"'), href + ' 图注未关闭');
  }
  if (display.showWordCount !== false) {
    assert.equal(total, JSON.parse(read('api/site-stats.json')).characters, '单篇字数之和与站点统计不符');
  }
  console.log((locale ? locale + ' ' : '') + articles.length + ' 篇文章的翻页、字数和阅读量开关检查通过。');
}
