import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { showcaseAnalytics } from '../vendor/showcase.ts';
import { twikooPath } from '../src/utils/comment-path.ts';
import { homeLocale, siteRoutes } from './showcase-routes.mjs';
import { copyPublishedArticle } from './showcase-services.mjs';

test('the showcase negotiates the home URL only, with English as the fallback', () => {
  assert.equal(homeLocale('zh-Hant-TW,zh;q=0.9,en-US;q=0.7'), 'zh');
  assert.equal(homeLocale('en-GB,zh-CN;q=0.9'), 'en');
  assert.equal(homeLocale('ja,zh-CN;q=0.8,en;q=0.3'), 'zh');
  assert.equal(homeLocale('zh;q=0.2,en;q=0.8'), 'en');
  assert.equal(homeLocale('fr-FR,zh;q=0'), 'en');
  assert.equal(homeLocale('ja'), 'en');
  assert.equal(homeLocale(), 'en');
});

test('Vercel keeps named editions, shared ZIPs and old Chinese paths distinct', (t) => {
  const out = output(t);
  for (const section of ['posts', 'setup', 'guestbook']) mkdirSync(join(out, 'zh', section), { recursive: true });
  const routes = siteRoutes(out, 'demo');
  const home = routes.find((route) => route.locale);
  assert.equal(home.continue, true);
  const fallback = routes[routes.indexOf(home) + 1];
  assert.equal(fallback.src, home.src);
  assert.equal(fallback.status, 307);
  assert.equal(fallback.headers.Location, '/en/');
  for (const tag of ['zh', 'zh-CN', 'zh-TW', 'zh-Hant-HK', 'en', 'en-US', 'en-GB', 'fr-FR', '']) {
    assert.equal(home.locale.redirect[tag] ?? fallback.headers.Location, '/' + homeLocale(tag) + '/');
  }
  const acceptsChinese = new RegExp(home.has[0].value);
  for (const header of ['fr-FR,zh;q=0', 'zh-CN;q=0.000', 'zh-TW; q=0.0, en', 'en-GB', '']) {
    assert.doesNotMatch(header, acceptsChinese);
    assert.equal(homeLocale(header), 'en');
  }
  for (const header of ['zh-CN', 'zh-Hant-HK,zh;q=0', 'zh;q=1.0', 'fr, zh;q=0.001', 'en,zh-TW;q=0.9']) {
    assert.match(header, acceptsChinese);
  }
  const legacy = routes.find((route) => route.headers?.Location === '/zh/$1');
  for (const path of ['/zh/', '/en/', '/en/posts/markdown/', '/zh/setup/', '/missing/']) {
    assert.doesNotMatch(path, new RegExp(home.src));
    assert.doesNotMatch(path, new RegExp(legacy.src));
  }
  const alias = (route) => route.status === 307 && new RegExp(route.src).test('/setup/awai.zip');
  const stable = routes.find(alias);
  const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
  assert.equal(stable.status, 307);
  assert.equal(stable.headers.Location, '/setup/awai-v' + version + '.zip');
  assert.equal(stable.headers['Cache-Control'], 'no-store');
  assert.ok(!siteRoutes(out, 'docs').some(alias));
  for (const file of [
    'README.md',
    'README.zh-CN.md',
    'docs/guide/getting-started.md',
    'docs/en/guide/getting-started.md',
  ]) {
    assert.ok(readFileSync(file, 'utf8').includes('https://awai-demo.vercel.app/setup/awai.zip'), file);
  }
  for (const file of ['awai-upgrade.mjs', 'awai-main.zip']) {
    const path = '/setup/' + file;
    const rule = routes.find((route) => route.headers?.['Content-Disposition'] && new RegExp(route.src).test(path));
    assert.match(rule.headers['Content-Disposition'], /^attachment/);
    assert.equal(rule.headers['Cache-Control'], 'no-cache');
    assert.equal(rule.continue, true);
  }
  assert.equal('/posts/markdown/'.replace(new RegExp(legacy.src), legacy.headers.Location), '/zh/posts/markdown/');
  assert.ok(routes.indexOf(legacy) > routes.findIndex((route) => route.handle === 'filesystem'));
  assert.ok(
    routes.find(
      (route) => route.headers?.['Access-Control-Allow-Origin'] && new RegExp(route.src).test(stable.headers.Location)
    )
  );
  assert.ok(!siteRoutes(out, 'docs').some((route) => route.headers?.['Access-Control-Allow-Origin']));
});

test('demo discussion and view-count keys survive the /zh/ move without changing a personal site', () => {
  assert.equal(twikooPath('/awai', '/zh/guestbook/'), '/awai/guestbook/');
  assert.equal(twikooPath('/awai', '/en/guestbook/'), '/awai/en/guestbook/');
  assert.equal(twikooPath('/awai', '/zh/dynamic/post/'), '/awai/dynamic/post/');
  assert.equal(twikooPath('/awai', '/zh/posts/markdown/'), '/awai/posts/markdown/');
  assert.equal(twikooPath('', '/zh/guestbook/'), '/zh/guestbook/');
});

const origin = 'https://blog.example.org';
const env = { AWAI_DEMO_ARTICLE_ORIGIN: origin };
const article = { markdown: '# Sample', images: { 'cover.png': '/_astro/cover.123.webp' } };
const image = Buffer.from('RIFF....WEBP');

test('showcase tracking is opt-in per site and disabled on Vercel previews', () => {
  const scriptUrl = 'https://stats.example.org/script.js';
  const demo = { scriptUrl, websiteId: '00000000-0000-4000-8000-000000000001' };
  const docs = { scriptUrl, websiteId: '00000000-0000-4000-8000-000000000002' };
  const settings = { AWAI_DEMO_UMAMI: JSON.stringify(demo), AWAI_DOCS_UMAMI: JSON.stringify(docs) };
  assert.equal(showcaseAnalytics('docs', { AWAI_DEMO_UMAMI: settings.AWAI_DEMO_UMAMI }), undefined);
  assert.equal(showcaseAnalytics('demo', { AWAI_DOCS_UMAMI: settings.AWAI_DOCS_UMAMI }), undefined);
  for (const kind of ['docs', 'demo']) {
    assert.equal(showcaseAnalytics(kind, { ...settings, VERCEL_ENV: 'preview' }), undefined);
    assert.deepEqual(showcaseAnalytics(kind, { ...settings, VERCEL_ENV: 'production' }), {
      ...(kind === 'docs' ? docs : demo),
      excludeSearch: true,
      keepCampaigns: true,
      doNotTrack: true,
    });
  }
  assert.throws(() => showcaseAnalytics('docs', { AWAI_DOCS_UMAMI: JSON.stringify({ ...docs, websiteId: '' }) }));
  assert.throws(() =>
    showcaseAnalytics('docs', { AWAI_DOCS_UMAMI: JSON.stringify({ ...docs, scriptUrl: 'http://example.org/' }) })
  );
});

function output(t) {
  const dir = mkdtempSync(join(tmpdir(), 'awai-article-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'api'));
  return dir;
}

test('the demo republishes only the exported Markdown and same-origin WebP files', async (t) => {
  const out = output(t);
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(options.redirect, 'error');
    calls.push(url.href);
    if (calls.length === 1) return new Response(null, { status: 503 });
    return url.pathname.endsWith('.json') ? Response.json({ ...article, extra: 1 }) : new Response(image);
  });
  await copyPublishedArticle(out, env);
  const manifest = origin + '/api/awai-preview.json';
  assert.deepEqual(calls, [manifest, manifest, origin + '/_astro/cover.123.webp']);
  const asset = '/media/linked-post/cover.123.webp';
  assert.deepEqual(JSON.parse(readFileSync(join(out, 'api/awai-preview.json'))), {
    markdown: article.markdown,
    images: { 'cover.png': asset },
  });
  assert.deepEqual(readFileSync(join(out, asset)), image);
});

test('the sample cannot request a second host or arbitrary files', async (t) => {
  const out = output(t);
  const request = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ markdown: '# Sample', images: { 'cover.png': 'https://other.example.org/cover.webp' } })
  );
  for (const value of ['http://blog.example.org', origin + '/path/', origin + '?id=1'])
    await assert.rejects(copyPublishedArticle(out, { AWAI_DEMO_ARTICLE_ORIGIN: value }), /HTTPS/);
  await assert.rejects(copyPublishedArticle(out, env), /selected, built images/);
  assert.equal(request.mock.callCount(), 1);
});

test('local samples take priority and an unconfigured showcase keeps its default article', async (t) => {
  const out = output(t);
  const root = output(t);
  const request = t.mock.method(globalThis, 'fetch', () => assert.fail('Unexpected network access'));
  const manifest = 'api/awai-preview.json';
  writeFileSync(join(out, manifest), 'default');
  await copyPublishedArticle(out, {});
  assert.equal(readFileSync(join(out, manifest), 'utf8'), 'default');
  writeFileSync(join(root, manifest), JSON.stringify(article));
  mkdirSync(join(root, '_astro'));
  writeFileSync(join(root, article.images['cover.png']), image);
  await copyPublishedArticle(out, { ...env, AWAI_DEMO_ARTICLE_DIR: root });
  assert.equal(JSON.parse(readFileSync(join(out, manifest))).markdown, article.markdown);
  assert.equal(request.mock.callCount(), 0);
});
