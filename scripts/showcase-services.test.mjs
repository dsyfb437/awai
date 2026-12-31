import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { showcaseAnalytics } from '../vendor/showcase.ts';
import { copyPublishedArticle } from './showcase-services.mjs';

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
