import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { readThemeConfig } from '../vendor/integration/index.ts';
import configBuilder from '../vendor/integration/utils/configBuilder.ts';
import { checkProductionAddress } from '../vendor/integration/utils/config-keys.ts';
import { calendarDay, calendarParts } from '../src/utils/post-date.ts';
import { scanPosts } from '../src/utils/post-sources.ts';
import { checkArticles, checkOutput } from '../src/utils/release-checks.ts';

const site = {
  name: 'Test',
  site: 'https://blog.example.cn',
  timeZone: 'Asia/Shanghai',
  base: '/notes/',
  trailingSlash: true,
};
const profile = (overrides = {}) => {
  const { SITE, APP_BLOG } = configBuilder({ site, apps: { blog: { isEnabled: true, ...overrides } } });
  return { site: SITE, blog: APP_BLOG, includeProtected: true };
};
function fixture(t) {
  const root = mkdtempSync(path.join(tmpdir(), 'awai doctor 复测 '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  function write(name, data) {
    const file = path.join(root, name);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, data);
    return file;
  }
  const post = (file, meta = '') =>
    write(file, '---\ntitle: Hello\npublished: 2026-01-01\n' + meta + '\n---\n\nBody\n');
  return {
    root,
    write,
    post,
    scan: (policy = profile(), pattern = '**/*.{md,mdx}') => scanPosts(root, pattern, policy),
  };
}

test('配置文件路径、拼错的键与修正建议同时显示', (t) => {
  const file = fixture(t).write('config.yaml', 'apps:\n  blog:\n    post:\n      showWordCout: false\n');
  assert.throws(() => readThemeConfig(file), /config\.yaml[\s\S]*apps\.blog\.post\.showWordCout.*showWordCount/);
  assert.throws(() => profile({ postPerPage: 5 }), /postPerPage.*postsPerPage/);
  assert.throws(() => configBuilder({ ui: { fonts: { subest: true } } }), /ui.fonts.subest.*subset/);
  assert.throws(
    () => configBuilder({ metadata: { openGraph: { images: [{ widht: 100 }] } } }),
    /images\[0\].widht.*width/
  );
  assert.throws(() => configBuilder({ analytics: { vendors: { googleAnalytcs: {} } } }), /googleAnalytics/);
  assert.throws(() => configBuilder({ siet: {} }), /siet.*site/);
});

test('站点地址、时区、开关、翻页数和固定链接在构建前校验', () => {
  for (const [props, key] of [
    [{ site: 'ftp://bad.cn' }, /site.site/],
    [{ site: 'https://blog.example.cn/path/' }, /site.site/],
    [{ base: '/../bad' }, /site.base/],
    [{ timeZone: 'Foo/Bar' }, /site.timeZone/],
    [{ hostedPaths: ['/'] }, /hostedPaths/],
    [{ trailingSlash: 'true' }, /trailingSlash/],
  ]) {
    assert.throws(() => configBuilder({ site: { ...site, ...props } }), key);
  }
  for (const number of [0, -1, 1.5, '3']) assert.throws(() => profile({ postsPerPage: number }), /postsPerPage/);
  assert.throws(() => profile({ post: { permalink: '/posts/%yaer%/%slug%' } }), /permalink/);
  assert.throws(() => profile({ post: { permalink: '/%id%' } }), /permalink/);
  for (const randomCoverMode of ['cache', 'build', 'refresh', 'off'])
    assert.doesNotThrow(() => profile({ randomCoverMode }));
  assert.throws(() => profile({ randomCoverMode: 'none' }), /randomCoverMode/);
  assert.equal(configBuilder({}).SITE.timeZone, 'UTC');
  assert.doesNotThrow(() =>
    configBuilder({ site, metadata: { openGraph: { images: [{ url: '/pic.png', width: 1200 }] } } })
  );
});

test('本地示例域名只提醒，正式发布需要实际域名', () => {
  for (const origin of [
    'https://example.org',
    'http://localhost:4321',
    'http://127.0.0.1:4321',
    'http://[::1]',
    'https://demo.example.com',
  ]) {
    assert.match(checkProductionAddress(origin, false), /site.site/);
    assert.throws(() => checkProductionAddress(origin, true), /site.site/);
    assert.match(checkProductionAddress(origin, false, true), /public URL/);
    assert.throws(() => checkProductionAddress(origin, true, true), /public URL/);
  }
  assert.equal(checkProductionAddress(site.site, true), undefined);
});

test('同名的 Markdown 和 MDX、重复正文和同名草稿都不能覆盖另一篇', async (t) => {
  const { post, scan } = fixture(t);
  post('one.md', 'slug: hello');
  post('two.mdx', 'slug: hello');
  await assert.rejects(scan(), /slug.*hello.*one\.md.*two\.mdx/);
  post('two.mdx', 'slug: hello\ndraft: true');
  await assert.rejects(scan(), /slug.*hello.*one\.md.*two\.mdx/);
  post('two.mdx', 'slug: other');
  assert.deepEqual(
    (await scan()).sources.map((p) => p.route),
    ['posts/hello', 'posts/other']
  );
});

test('未指定 slug 时也检测目录 index 与同名文章', async (t) => {
  const { post, scan } = fixture(t);
  post('写作 Note.md');
  post('写作 Note/index.md');
  await assert.rejects(scan(), /重复的 slug "写作-note"/);
});

test('不同 ID 的最终路径冲突，或相对路径越界都报错', async (t) => {
  const { post, scan } = fixture(t);
  post('one.md', 'slug: note\ncategory: Life');
  post('two.md', 'slug: life/note');
  await assert.rejects(
    scan(profile({ post: { permalink: '/articles/%category%/%id%' } })),
    /路径冲突.*one\.md.*two\.md/
  );
  post('two.md', 'slug: ../note');
  await assert.rejects(scan(), /two.md.*slug/);
});

test('使用真实的文章匹配规则，忽略演示目录、草稿及关闭的口令页', async (t) => {
  const { post, scan } = fixture(t);
  const minimal = ['**/*.{md,mdx}', '!examples/**'];
  post('examples/sample.md', 'slug: note');
  post('note.md');
  post('hidden.md', 'draft: true');
  post('locked.md', 'password: secret');
  const results = await scan(profile(), minimal);
  assert.deepEqual(
    results.sources.map((p) => p.id),
    ['locked', 'note']
  );
  assert.doesNotMatch(JSON.stringify(results.sources), /hidden|secret/);
  assert.deepEqual(
    (await scan({ ...profile(), includeProtected: false }, minimal)).sources.map((p) => p.id),
    ['note']
  );
  for (const off of [{ isEnabled: false }, { post: { isEnabled: false } }])
    assert.deepEqual((await scan(profile(off), minimal)).sources, []);
});

test('跨年、夏令时和午夜的路径由站点时区决定', async (t) => {
  const { write, scan } = fixture(t);
  write('a.md', '---\npublished: 2026-01-01T00:30:45+08:00\n---');
  write('b.md', '---\npublished: "2026-01-01"\nupdated: 2026-01-02\n---');
  const plan = await scan(profile({ post: { permalink: '/notes/%year%/%month%/%day%/%hour%%minute%%second%/%id%' } }));
  assert.deepEqual(
    plan.sources.map((p) => p.route),
    ['notes/2026/01/01/003045/a', 'notes/2026/01/01/000000/b']
  );
  const [timed, bare] = [...plan.dates.values()];
  assert.equal(calendarDay(timed.published, 'UTC'), '2025-12-31');
  assert.equal(calendarDay(timed.published, site.timeZone), '2026-01-01');
  assert.equal(calendarDay(bare.published, 'America/Los_Angeles', bare.publishedDay), '2026-01-01');
  assert.equal(bare.updatedDay, true);
  assert.equal(calendarParts(new Date('2026-03-08T10:00:00Z'), 'America/Los_Angeles').hour, '03');
});

test('元数据和 HTML 同时漏掉一篇也能发现，文章路径必须对应', () => {
  const posts = [{ file: 'hello.md', id: 'hello', route: 'posts/hello' }];
  assert.throws(() => checkArticles(posts, [], new Map()), /hello.md.*未收录[\s\S]*缺少文章页/);
  assert.throws(() => checkArticles(posts, posts, new Map([['hello', 'old/hello/index.html']])), /old\/hello/);
  assert.throws(() => checkArticles([], posts, new Map()), /未列入/);
  assert.throws(() => checkArticles(posts, [...posts, ...posts], new Map()), /重复/);
  assert.doesNotThrow(() => checkArticles(posts, posts, new Map([['hello', 'posts/hello/index.html']])));
});

test('按浏览器规则查子路径、相对链接、中文锚点和响应式图片，跳过外站', (t) => {
  const { root, write } = fixture(t);
  write(
    'index.html',
    '<a href="./a/#%E7%AB%A0">章节</a><a href="https://other.cn/">外链</a><a href="/wiki/help/">Wiki</a>'
  );
  write(
    'a/index.html',
    '<h2 id=章>Hi</h2><picture><source srcset="../a.jpg 1x, /notes/b.jpg 2x"><img src="../a.jpg"></picture><a href="#章">Hi</a>'
  );
  write('a.jpg', 'a');
  write('b.jpg', 'b');
  assert.deepEqual(checkOutput(root, site, ['/wiki/']), { pages: 2, references: 5, posts: 0 });
  assert.throws(() => checkOutput(root, site), /缺少站点前缀/);
});

test('一个页面同时列出坏链接、无效锚点、缺图及无效编码', (t) => {
  const { root, write } = fixture(t);
  write(
    'index.html',
    '<a href="./missing/">404</a><a href="#lost">Lost</a><img srcset="data:image/gif;base64,QQ== 1x, ./bad.jpg 2x"><video poster="./bad.png"></video><a href="./%ff">Err</a>'
  );
  assert.throws(() => checkOutput(root, site), /missing[\s\S]*#lost[\s\S]*bad.jpg[\s\S]*bad.png[\s\S]*编码无效/);
});
