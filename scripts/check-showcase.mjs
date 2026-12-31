// Run after building both official sites. The standard blog checks run independently.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'parse5';
import { unzipSync, strFromU8 } from 'fflate';
import { siteOrigin } from '../vendor/showcase.ts';

const version = JSON.parse(readFileSync('package.json', 'utf8')).version;
const demo = siteOrigin('demo');
const docs = siteOrigin('docs');
assert.notEqual(demo, docs, 'Demo and docs need distinct origins.');
const roots = new Map([
  [demo, 'dist-demo'],
  [docs, 'dist-docs'],
]);
const html = new Map();
const links = [];
const cross = new Set();
const read = (path) => readFileSync(path, 'utf8');

for (const [origin, dir] of roots) {
  for (const file of readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.html'))) {
    const path = file.replaceAll('\\', '/').replace(/index\.html$/, '');
    const url = origin + '/' + path;
    const doc = read(join(dir, file));
    const ids = new Set();
    html.set(url, ids);
    const alias = origin === demo && /^(?:en\/)?guide\//.test(path);
    if (alias) assert.ok(doc.includes('noindex'), url);
    else if (origin === docs)
      assert.doesNotMatch(doc, /<aw-tryout|data-widget-button|<aw-search\b|<aw-comments\b/, url);
    function walk(node) {
      const attr = (name) => node.attrs?.find((a) => a.name === name)?.value;
      const id = attr('id');
      if (id) ids.add(id);
      if (node.tagName === 'link' && attr('rel') === 'canonical' && !alias)
        assert.equal(new URL(attr('href'), url).origin, origin, url);
      if (node.tagName === 'a' && attr('href')) links.push([url, attr('href')]);
      for (const child of node.childNodes || []) walk(child);
    }
    walk(parse(doc));
  }
}
let topics = 0;
for (const lang of ['', 'en/']) {
  const source = join('dist-docs', lang, 'topics.json');
  const index = JSON.parse(read(source));
  assert.ok(
    index.some((topic) => topic.name === 'apps.blog.post.showToc'),
    source
  );
  for (const topic of index) {
    assert.equal(topic.href.startsWith('/en/'), !!lang, topic.href);
    links.push([docs + '/' + lang, topic.href]);
    topics++;
  }
  assert.ok(!existsSync(join('dist-docs', lang, 'posts')));
  assert.ok(!existsSync(join('dist-docs', lang, 'pagefind')));
  assert.ok(existsSync(join('dist-demo', lang, 'pagefind/pagefind.js')));
  const sourceURL = demo + '/setup/awai-v' + version + '.zip';
  for (const chapter of ['', 'getting-started/']) {
    const from = docs + '/' + lang + chapter;
    const downloads = links.filter(([source, href]) => source === from && href.endsWith('.zip'));
    assert.deepEqual(downloads, [[from, sourceURL]], 'Source ZIP should match the wizard: ' + from);
  }
  const wizard = read(join('dist-demo', lang, 'setup/index.html'));
  assert.match(wizard, /<aw-tryout/);
  const help = wizard.match(/<a\b[^>]*\bclass="try-guide"[^>]*>/)?.[0] || '';
  assert.ok(
    help.includes('href="' + docs + '/' + lang + 'preview/"') && help.includes('target="_blank"'),
    'Setup guide: ' + lang
  );
  assert.doesNotMatch(wizard, /data-upstream=/);
  const article = JSON.parse(read(join('dist-demo', lang, 'api/awai-preview.json')));
  assert.match(article.markdown, lang ? /A postcard to myself/ : /给自己寄明信片/);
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
  if (page && url.hash && !url.pathname.endsWith('/setup/') && !url.pathname.includes('/guide/'))
    assert.ok(page.has(decodeURIComponent(url.hash.slice(1))), source + ' → ' + href);
}
for (const site of roots.keys()) assert.ok(cross.has(site + '/') && cross.has(site + '/en/'), site);
const files = unzipSync(readFileSync('dist-demo/setup/awai-v' + version + '.zip'));
assert.equal(JSON.parse(strFromU8(files['package.json'])).version, version);
assert.ok(files['.github/workflows/pages.yml']);
assert.equal(
  strFromU8(files['site/config.yaml']).replaceAll('\r\n', '\n'),
  read('site/config.yaml').replaceAll('\r\n', '\n')
);
assert.ok(
  !Object.keys(files).some((file) =>
    /^(?:dist(?:-docs|-demo)?\/|node_modules\/|\.env(?:\.|$)|public\/audio\/)/.test(file)
  )
);
console.log(
  html.size +
    ' pages, ' +
    topics +
    ' document results, ' +
    cross.size +
    ' cross-site destinations and the starter ZIP verified.'
);
