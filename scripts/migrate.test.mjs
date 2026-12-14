import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { load } from 'js-yaml';
import { migrate } from './migrate.mjs';
import { makeSource, put } from './migration/fixtures.mjs';

const read = (root, file) => readFileSync(path.join(root, file), 'utf8');
const files = (root) =>
  Object.fromEntries(
    readdirSync(root, { recursive: true, withFileTypes: true })
      .filter((x) => x.isFile())
      .map((x) => [path.relative(root, path.join(x.parentPath, x.name)), readFileSync(path.join(x.parentPath, x.name))])
  );
function fixture(t, from = 'firefly') {
  const dir = mkdtempSync(path.join(tmpdir(), 'Awai migration '));
  t.after(() => rmSync(dir, { force: true, recursive: true }));
  const options = { source: path.join(dir, '旧博客'), root: path.join(dir, '我的博客'), from };
  mkdirSync(options.source);
  put(
    options.root,
    'site/config.yaml',
    'site:\n  name: 新站\n  base: /notes/\n  timeZone: Asia/Shanghai\n  trailingSlash: true\napps:\n  blog:\n    isEnabled: true\n'
  );
  const add = (name, front, body = '正文。\n') =>
    put(
      options.source,
      (from === 'hexo' ? 'source/_posts/' : 'src/content/posts/') + name + '.md',
      '---\n' + front + '\n---\n' + body
    );
  return { options, add, out: path.join(dir, '迁移结果') };
}

for (const from of ['hexo', 'firefly', 'fuwari']) {
  test(from + ' 预检、中文路径、日期、封面、附件、跨文链接与草稿', async (t) => {
    const { options, out } = fixture(t, from);
    makeSource(options.source, from);
    const original = files(options.source),
      current = files(options.root);
    const before = readdirSync(path.dirname(out));
    const plan = await migrate(options);
    assert.deepEqual(readdirSync(path.dirname(out)), before);
    assert.deepEqual([plan.total, plan.public, plan.drafts, plan.review], [3, 2, 1, 0], JSON.stringify(plan));
    const result = await migrate({ ...options, out });
    assert.deepEqual(result, plan);
    assert.deepEqual(files(options.source), original);
    assert.deepEqual(files(options.root), current);
    const first = result.entries.find((row) => row.newPath === '/notes/posts/窗/');
    assert.equal(first.oldPath, from === 'hexo' ? '/diary/2026/01/01/窗/' : '/posts/窗/');
    const text = read(out, first.output);
    const meta = load(text.split('---\n')[1]);
    assert.equal(meta.published, '2025-12-31T16:30:00.000Z');
    assert.equal(meta.comment, false);
    assert.equal(meta.category, from === 'hexo' ? '生活/出行' : '生活');
    assert.deepEqual(meta.tags, ['旅途', '日记']);
    if (from === 'firefly') {
      assert.equal(meta.pinned, true);
      assert.equal(meta.seriesOrder, 1);
    }
    assert.ok(text.includes('![车窗](' + meta.image + ')'));
    assert.match(text, /\[下载\]\(\/notes\/awai-files\/[\da-f]+\.pdf\)/);
    assert.ok(text.includes('[下一篇](' + encodeURI('/notes/posts/手记/路上/') + '#清晨 "原来的标题")'));
    assert.ok(text.includes('`[下一篇](not-a-post.md)`'));
    assert.ok(text.includes('```md\n![原样](missing.png)\n```'));
    assert.doesNotMatch(text, /\{%/);
    assert.equal(first.assets.length, 2);
    const next = read(out, 'src/content/posts/手记/路上/index.md');
    assert.ok(next.includes(encodeURI('/notes/posts/窗/')));
    assert.equal(load(next.split('---\n')[1]).published, '2025-12-31');
    assert.ok(load(read(out, 'src/content/posts/未写完/index.md').split('---\n')[1]).draft);
    const saved = files(out);
    await assert.rejects(migrate({ ...options, out }), /尚不存在/);
    assert.deepEqual(files(out), saved);
  });
}

const valid = 'title: 启程\npublished: 2026-04-02';
test('公式中的数组和括号原样保留，不解析成链接', async (t) => {
  const { options, add, out } = fixture(t);
  const math = '考虑 $a[i]-a[i-1](a[i]>a[i-1])$。\n\n$$\na[n](demo.md)\n$$\n';
  add('math', valid, math);
  const {
    entries: [post],
  } = await migrate({ ...options, out });
  assert.deepEqual(post.errors, []);
  assert.deepEqual(post.notes, []);
  assert.ok(read(out, post.output).endsWith(math));
});
test('口令、私密和无法判断的稿件不写出，报告不包含口令、正文或解析器摘录', async (t) => {
  const { options, add, out } = fixture(t);
  for (const [name, value] of Object.entries({
    secured: 'password: TOPSECRET',
    private: 'private: true',
    unknown: 'draft: "false"',
    bad: 'x: [TOPSECRET',
    maybe: 'visibility: unlisted',
    no: 'encrypted: true',
  })) {
    add(name, valid + '\n' + value, 'NEVER_WRITE_THIS');
  }
  add('bad-date', 'title: 三月\npublished: 2025-02-29');
  put(options.source, 'src/content/posts/card.mdx', valid);
  const report = await migrate({ ...options, out });
  assert.equal(report.review, 8);
  assert.deepEqual(readdirSync(out), ['migration-report.json']);
  assert.doesNotMatch(read(out, 'migration-report.json'), /TOPSECRET|NEVER_WRITE_THIS/);
});
test('可见性字段的拼写变体、未知状态和草稿下载附件不能进入公开目录', async (t) => {
  const { options, add, out } = fixture(t);
  add('a', valid + '\npassWord: topsecret');
  add('b', valid + '\nstatus: hidden');
  add('c', valid + '\nis_draft: true');
  add('d', valid + '\nstatus: draft', '[附件](/private.pdf)');
  add('e', valid + '\nstatus: draft');
  add('f', 'title: 以后再发\npublished: 2999-12-31');
  add('g', 'title: 待发表\npublished: 2999-12-31T00:00:00Z');
  put(options.source, 'public/private.pdf', 'draft-file');
  const report = await migrate({ ...options, out });
  assert.deepEqual([report.public, report.drafts, report.review], [0, 1, 6]);
  assert.deepEqual(readdirSync(out).sort(), ['migration-report.json', 'src']);
  assert.doesNotMatch(JSON.stringify(report), /topsecret/);
});
test('带链接的缩略图可以分别指向本地图片和另一篇文章', async (t) => {
  const { options, add, out } = fixture(t);
  add('start', valid, '[![查看](thumb.png)](target.md "下一篇")');
  add('target', valid);
  put(options.source, 'src/content/posts/thumb.png', 'image');
  const { entries } = await migrate({ ...options, out });
  assert.match(
    read(out, entries[0].output),
    /\[!\[查看\]\(\.\/media\/\w+\.png\)\]\(\/notes\/posts\/target\/ "下一篇"\)/
  );
});
test('两个来源同名、覆盖当前站和指向待处理文章的引用全部保留待查', async (t) => {
  const { options, add, out } = fixture(t);
  add('a', valid + '\nslug: Essay');
  add('b', valid + '\nslug: essay');
  add('c', valid, '[引用](a.md)');
  add('d', valid, '[引用](c.md)');
  add('old', valid);
  put(options.root, 'src/content/posts/old.md', '---\n' + valid + '\n---\n旧文');
  const report = await migrate({ ...options, out });
  assert.equal(report.review, 5);
  assert.match(JSON.stringify(report), /冲突/);
  assert.deepEqual(readdirSync(out), ['migration-report.json']);
});
test('原站目录、目标站、越界路径、链接目录和缺少的图片均不写入', async (t) => {
  const { options, add, out } = fixture(t);
  const other = path.join(path.dirname(out), 'other');
  put(other, 'pic.png', 'never');
  symlinkSync(other, path.join(options.source, 'public'), process.platform === 'win32' ? 'junction' : 'dir');
  add('a', valid, '![图](/pic.png)');
  add('b', valid, '![图](../../../../other/pic.png)');
  add('c', valid, '![图](missing.png)');
  add('d', valid + '\nslug: ../escape');
  for (const base of [options.source, options.root])
    await assert.rejects(migrate({ ...options, out: path.join(base, 'child') }), /目录/);
  const report = await migrate({ ...options, out });
  assert.equal(report.review, 4);
  assert.deepEqual(readdirSync(out), ['migration-report.json']);
});
test('Hexo 关闭发布、多个分类树和未知的固定链接规则', async (t) => {
  const { options, add, out } = fixture(t, 'hexo');
  const head = 'title: 日期\ndate: 2026-01-01';
  add('hidden', head + '\npublished: false');
  add('mixed', head + '\npublished: "false"');
  add('two', head + '\ncategories: [[a, b], [c, d]]');
  add('rule', head + '\npermalink: :hash.html');
  add('gap', 'title: 换时制\ndate: 2026-03-08 02:30:00');
  const report = await migrate({ ...options, out, timezone: 'America/New_York' });
  assert.deepEqual([report.public, report.drafts, report.review], [1, 1, 3]);
  assert.equal(report.entries.find((entry) => entry.status === 'public').oldPath, null);
  assert.match(JSON.stringify(report), /无法推导/);
});
test('非默认固定链接、引用式图片、同名附件和不支持的 Hexo 标签', async (t) => {
  const { options, add, out } = fixture(t, 'hexo');
  const head = 'title: 文件\ndate: 2026-01-01';
  add('first', head + '\npermalink: first.html', '![图][a]\n\n[a]: <./图 片.png> "图"\n\n{% unsupported zz %}\n');
  add('last', head, '![图](/图.png)');
  put(options.source, 'source/_posts/图 片.png', 'one');
  put(options.source, 'source/图.png', 'two');
  const report = await migrate({ ...options, out });
  assert.equal(report.public, 2);
  assert.notEqual(report.entries[0].assets[0].dest, report.entries[1].assets[0].dest);
  const first = report.entries.find((entry) => entry.oldPath === '/first.html');
  assert.match(read(out, first.output), /\[a\]: <\.\/media\/[\da-f]+\.png> "图"/);
  assert.match(first.notes.join(), /unsupported/);
});
