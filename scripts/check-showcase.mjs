// Run after building both official sites. The standard blog checks run independently.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'parse5';
import { unzipSync, strFromU8 } from 'fflate';
import { showcaseAnalytics, siteOrigin, publishedStarter } from '../vendor/showcase.ts';

const moved = JSON.parse(readFileSync('handbook/moved-sections.json', 'utf-8'));
const version = JSON.parse(readFileSync('package.json', 'utf8')).version;
const demo = siteOrigin('demo');
const docs = siteOrigin('docs');
assert.notEqual(demo, docs, 'Demo and docs need distinct origins.');
const roots = new Map([
  [demo, 'dist-demo'],
  [docs, 'dist-docs'],
]);
const html = new Map();
const menuIcons = new Map();
const headingIcons = new Map();
const links = [];
const cross = new Set();
const read = (path) => readFileSync(path, 'utf8');

for (const [origin, dir] of roots) {
  const analytics = showcaseAnalytics(origin === docs ? 'docs' : 'demo');
  for (const file of readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.html'))) {
    const path = file.replaceAll('\\', '/').replace(/index\.html$/, '');
    const url = origin + '/' + path;
    const doc = read(join(dir, file));
    assert.match(path, /^(zh|en)\//, url);
    assert.ok(doc.includes('lang="' + (path.startsWith('en/') ? 'en' : 'zh-CN') + '"'), url);
    const ids = new Set();
    html.set(url, ids);
    let trackers = 0;
    const alias = origin === demo && /^(?:en|zh)\/guide\//.test(path);
    if (alias) assert.ok(doc.includes('noindex'), url);
    else if (origin === docs)
      assert.doesNotMatch(
        doc,
        /<aw-tryout|data-widget-button|<aw-search\b|<aw-comments\b|data-demo-privacy|\/recorder\.js/,
        url
      );
    function walk(node) {
      const attr = (name) => node.attrs?.find((a) => a.name === name)?.value;
      if (origin === demo && node.tagName === 'svg' && attr('data-glyph')) {
        const parent = node.parentNode;
        if (parent.tagName === 'a' && /^(en|zh)\/$/.test(path)) {
          const href = parent.attrs.find((a) => a.name === 'href').value;
          menuIcons.set(new URL(href, url).href, attr('data-glyph'));
        }
        if (parent.attrs?.some((a) => a.name === 'class' && a.value.split(/\s+/).includes('aw-page-label'))) {
          headingIcons.set(url, attr('data-glyph'));
        }
      }
      if (node.tagName === 'script' && attr('data-website-id')) {
        trackers++;
        assert.equal(attr('data-website-id'), analytics?.websiteId, url);
        assert.equal(attr('src'), analytics?.scriptUrl, url);
        assert.equal(attr('data-domains'), new URL(origin).hostname, url);
        assert.equal(attr('data-exclude-search'), 'true', url);
        assert.equal(attr('data-do-not-track'), 'true', url);
      }
      const id = attr('id');
      if (id) ids.add(id);
      if (node.tagName === 'link' && attr('rel') === 'canonical' && !alias)
        assert.equal(new URL(attr('href'), url).origin, origin, url);
      if (node.tagName === 'link' && attr('hreflang')) {
        const alternate = new URL(attr('href'), url);
        const prefix = attr('hreflang') === 'zh-CN' ? '/zh/' : '/en/';
        assert.equal(alternate.origin, origin);
        assert.ok(alternate.pathname.startsWith(prefix), alternate.href);
        links.push([url, alternate.href]);
      }
      if (node.tagName === 'a' && attr('href')) links.push([url, attr('href')]);
      for (const child of node.childNodes || []) walk(child);
    }
    walk(parse(doc));
    // Old handbook redirects and the embedded comment frame don't represent pageviews.
    const frame = origin === demo && /^(?:en|zh)\/dynamic\/comments\/$/.test(path);
    assert.equal(trackers, analytics && !alias && !frame ? 1 : 0, url);
  }
}
// Check every legacy fragment as well as its final destination.
for (const [chapter, anchors] of Object.entries(moved)) {
  const lang = chapter.startsWith('en/') ? 'en/' : 'zh/';
  const source = docs + '/' + lang + chapter.replace(/^en\//, '') + '/';
  for (const [id, path] of Object.entries(anchors)) {
    assert.ok(html.get(source)?.has(id), source + '#' + id);
    links.push([source, '/' + lang + path]);
  }
}
assert.ok(menuIcons.size, 'Missing demo navigation icons');
for (const [url, icon] of menuIcons)
  assert.equal(headingIcons.get(url), icon, 'Menu and heading icons differ at ' + url);
let topics = 0;
for (const lang of ['zh/', 'en/']) {
  const chinese = lang === 'zh/';
  const icons = read(join('dist-docs', lang, 'icons/index.html'));
  const names = Array.from(icons.matchAll(/<button\b[^>]*\bvalue="(awai:[\w-]+)"/g), (match) => match[1]);
  const documented = read(join('docs', chinese ? '' : 'en', 'guide/icons.md')).split('<details>')[1];
  assert.deepEqual(names, documented.match(/awai:[\w-]+/g), 'Icon names should match the picker in ' + lang);
  assert.equal(new Set(names).size, names.length);
  const glyphs = Array.from(icons.matchAll(/<svg\b[^>]*\bdata-glyph="([\w-]+)"/g), (match) => 'awai:' + match[1]);
  for (const name of names) assert.ok(glyphs.includes(name), 'Missing preview of ' + name);
  const source = join('dist-docs', lang, 'topics.json');
  const index = JSON.parse(read(source));
  assert.ok(
    index.some((topic) => topic.name === 'apps.blog.post.showToc'),
    source
  );
  for (const topic of index) {
    assert.ok(topic.href.startsWith('/' + lang), topic.href);
    links.push([docs + '/' + lang, topic.href]);
    topics++;
  }
  assert.ok(!existsSync(join('dist-docs', lang, 'posts')));
  assert.ok(!existsSync(join('dist-docs', lang, 'pagefind')));
  assert.ok(existsSync(join('dist-demo', lang, 'pagefind/pagefind.js')));
  const home = read(join('dist-demo', lang, 'index.html'));
  assert.ok(!home.includes('data-lead'), 'All demo posts should use the same layout');
  assert.match(home, /class="showcase-opening"/);
  assert.match(home, /data-art="sea"/);
  assert.match(home, /class="shoreline"/);
  assert.doesNotMatch(read(join('dist-demo', lang, '2/index.html')), /class="showcase-opening"/);
  assert.equal(home.match(/<article\b[^>]*data-id="([^"]+)"/)?.[1], 'markdown', 'Lead with the typography demo');
  const sample = read(join('dist-demo', lang, 'posts/markdown/index.html'));
  assert.ok(/<nav\b[^>]*\bpost-outline\b/.test(sample), 'The first article should demonstrate the outline');
  assert.ok(/<summary>[^<]*Markdown[^<]*<\/summary>/.test(sample), 'The source preview should be expandable');
  assert.ok(sample.includes('href="/' + lang + 'posts/markdown-extensions/#'), 'Link to the interactive examples');
  const wizardLink = 'href="/' + lang + 'setup/"';
  assert.ok(home.match(/<main\b[\s\S]*?<\/main>/)?.[0].includes(wizardLink), 'Link to setup in the opening');
  assert.ok(!home.split('</header>')[0].includes(wizardLink), 'Do not repeat setup in the home navigation');
  assert.ok(sample.split('</header>')[0].includes(wizardLink), 'Keep setup in the article navigation');
  assert.ok(home.includes('href="' + docs + '/' + lang + '"'), 'Docs link is missing');
  assert.ok(!home.includes('href="/' + lang + 'guide/"'));
  const sourceURL = demo + '/setup/awai-v' + version + '.zip';
  for (const chapter of ['', 'getting-started/']) {
    const from = docs + '/' + lang + chapter;
    const downloads = links.filter(([source, href]) => source === from && href.endsWith('.zip'));
    assert.deepEqual(downloads, [[from, sourceURL]], 'Source ZIP should match the wizard: ' + from);
  }
  const wizard = read(join('dist-demo', lang, 'setup/index.html'));
  assert.match(wizard, /<aw-tryout/);
  const heights = wizard.match(/<input\b[^>]*\bname="height"[^>]*>/g) || [];
  for (const choice of ['none', 'half', 'full']) {
    assert.ok(
      heights.some((input) => input.includes(`value="${choice}"`)),
      'Profile height: ' + choice
    );
  }
  for (const choice of ['compact', 'shoreline', 'sky', 'sea', 'plain', 'image']) {
    assert.ok(wizard.includes(`<option value="${choice}"`), 'Home option: ' + choice);
  }
  if (publishedStarter) assert.ok(wizard.includes('data-preview-starter="awai-main.zip"'));
  const help = wizard.match(/<a\b[^>]*\bclass="try-guide"[^>]*>/)?.[0] || '';
  assert.ok(
    help.includes('href="' + docs + '/' + lang + 'preview/"') && help.includes('target="_blank"'),
    'Setup guide: ' + lang
  );
  assert.doesNotMatch(wizard, /data-upstream=/);
  if (process.env.AWAI_DEMO_TWIKOO?.trim()) {
    const guestbook = read(join('dist-demo', lang, 'guestbook/index.html'));
    assert.ok(guestbook.includes('data-thread-prefix="/awai"'), 'Existing Twikoo threads');
    assert.ok(guestbook.includes('/awai/' + (chinese ? '' : lang) + 'guestbook/'));
    assert.ok(guestbook.includes('/vendor/twikoo/2.0.17/twikoo.min.js'));
    assert.ok(wizard.includes('data-zip-feedback'));
  }
  const article = JSON.parse(read(join('dist-demo', lang, 'api/awai-preview.json')));
  if (chinese && process.env.AWAI_DEMO_ARTICLE_DIR) {
    const published = JSON.parse(read(join(process.env.AWAI_DEMO_ARTICLE_DIR, 'api/awai-preview.json')));
    assert.equal(article.markdown, published.markdown);
    assert.deepEqual(Object.keys(article.images), Object.keys(published.images));
  } else if (chinese && process.env.AWAI_DEMO_ARTICLE_ORIGIN) {
    assert.ok(article.markdown.trim(), 'Public sample is empty');
    for (const asset of Object.values(article.images)) assert.match(asset, /^\/zh\/media\/linked-post\/[\w.-]+\.webp$/);
  } else assert.match(article.markdown, chinese ? /给自己寄明信片/ : /A postcard to myself/);
  for (const asset of Object.values(article.images)) assert.ok(existsSync(join('dist-demo', asset)), asset);
  const pages = read(join('dist-demo', lang, 'llms.txt'));
  assert.ok(pages.includes('](' + docs + '/' + lang + ')'), pages.slice(-160));
  assert.ok(!read(join('dist-demo', lang, 'sitemap-0.xml')).includes('/guide/'));
}
for (const [source, href] of links) {
  const url = new URL(href, source);
  assert.ok(!url.href.startsWith('https://azusaaa.com/awai/'), source + ' → ' + href);
  if (!roots.has(url.origin)) continue;
  const target = url.origin + decodeURI(url.pathname);
  if (!source.startsWith(url.origin + '/')) cross.add(target);
  const page = html.get(target);
  if (!page)
    assert.ok(existsSync(join(roots.get(url.origin), decodeURIComponent(url.pathname))), source + ' → ' + href);
  if (page && url.hash && !url.pathname.includes('/guide/'))
    assert.ok(page.has(decodeURIComponent(url.hash.slice(1))), source + ' → ' + href);
}
for (const site of roots.keys()) assert.ok(cross.has(site + '/zh/') && cross.has(site + '/en/'), site);
assert.equal(read('dist-demo/setup/awai-upgrade.mjs'), read('scripts/upgrade.mjs'));
for (const name of ['awai-v' + version, ...(publishedStarter ? ['awai-main'] : [])]) {
  const bytes = readFileSync('dist-demo/setup/' + name + '.zip');
  assert.ok(bytes.length <= 8 * 1024 * 1024, 'The wizard accepts at most 8 MiB');
  const files = unzipSync(bytes);
  assert.ok(
    Object.values(files).reduce((total, file) => total + file.byteLength, 0) <= 20 * 1024 * 1024,
    'Starter exceeds the wizard’s uncompressed size limit'
  );
  if (name === 'awai-main') {
    assert.ok(files['src/components/blog/Shoreline.astro']);
    assert.equal(strFromU8(files['scripts/upgrade.mjs']), read('scripts/upgrade.mjs'));
  }
  assert.ok(strFromU8(files['site/services.ts']).includes("envId: ''"));
  assert.ok(strFromU8(files['site/services.ts']).includes("scriptUrl: '', websiteId: ''"));
  assert.equal(JSON.parse(strFromU8(files['package.json'])).version, version);
  assert.ok(files['.github/workflows/pages.yml']);
  assert.equal(
    strFromU8(files['site/config.yaml']).replaceAll('\r\n', '\n'),
    read('site/config.yaml').replaceAll('\r\n', '\n')
  );
  assert.ok(
    !Object.keys(files).some((file) =>
      /^(?:dist(?:-docs|-demo)?\/|node_modules\/|\.env(?:\.|$)|\.vercel\/|public\/audio\/|media\/linked-post\/)/.test(
        file
      )
    )
  );
}
console.log(
  html.size +
    ' pages, ' +
    topics +
    ' document results, ' +
    cross.size +
    ' cross-site destinations, starter downloads and the standalone updater verified.'
);
