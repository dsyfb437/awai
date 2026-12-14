// End-to-end release fixtures. Never run the wizard or updater in the checkout itself.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { sectionNames } from '../vendor/integration/utils/presets.ts';
import { migrate } from './migrate.mjs';
import { makeSource } from './migration/fixtures.mjs';

const root = process.cwd();
const previous = process.argv[2] && resolve(process.argv[2]);
const read = (dir, file) => readFileSync(join(dir, file), 'utf8');
const json = (dir, file) => JSON.parse(read(dir, file));
const write = (dir, file, content) => writeFileSync(join(dir, file), content);
const entryPaths = [
  'src',
  'site',
  'vendor',
  'licenses',
  'scripts',
  'docs',
  'public',
  'package.json',
  'package-lock.json',
  'tsconfig.json',
  'astro.config.ts',
  'eslint.config.js',
  '.prettierignore',
  '.prettierrc.mjs',
  'LICENSE.md',
];
const scratch = mkdtempSync(join(tmpdir(), 'Awai release '));
function copySite(source, name) {
  const dir = join(scratch, name);
  mkdirSync(dir);
  for (const key of entryPaths) cpSync(join(source, key), join(dir, key), { recursive: true });
  symlinkSync(join(root, 'node_modules'), join(dir, 'node_modules'), process.platform === 'win32' ? 'junction' : 'dir');
  return dir;
}
function files(dir, base = '') {
  const result = new Map();
  for (const file of readdirSync(join(dir, base), { withFileTypes: true })) {
    if (!base && ['.git', 'node_modules', '.astro', 'dist'].includes(file.name)) continue;
    const name = base + file.name;
    if (file.isDirectory()) {
      for (const [entry, bytes] of files(dir, name + '/')) result.set(entry, bytes);
    } else if (file.isFile()) result.set(name, readFileSync(join(dir, name)));
  }
  return result;
}
function hashes(dir) {
  return new Map([...files(dir)].map(([name, data]) => [name, createHash('sha256').update(data).digest('hex')]));
}
function run(dir, ...args) {
  try {
    return execFileSync(process.execPath, args, {
      cwd: dir,
      env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', TZ: 'UTC' },
      encoding: 'utf8',
      maxBuffer: 8 * 1024 * 1024,
      stdio: 'pipe',
    });
  } catch (error) {
    console.error(error.stdout?.slice(-2500), error.stderr?.slice(-2500));
    throw error;
  }
}
function build(dir) {
  const output = run(dir, 'scripts/doctor.mjs', '--production');
  console.log(output.split('\n').find((x) => x.includes('[awai-doctor]')) ?? 'Ready');
  return join(dir, 'dist');
}
const count = (dist) =>
  Object.values(json(dist, 'pagefind/pagefind-entry.json').languages).reduce((sum, entry) => sum + entry.page_count, 0);
const article = '---\ntitle: 清晨的车站\npublished: 2026-01-01T00:30:00+08:00\n---\n\n旅途从这里开始。\n';
const story = 'src/content/posts/first-note.md';

function checkStart() {
  const dir = copySite(root, '个人博客');
  const config = read(dir, 'site/config.yaml');
  const args = [
    'scripts/setup.mjs',
    '--yes',
    '--name',
    '窗边 #1',
    '--author',
    '开窗',
    '--url',
    'https://blog.awai.cn/notes/',
    '--description',
    '一份笔记',
  ];
  run(
    dir,
    ...args,
    '--sections',
    Object.keys(sectionNames)
      .filter((k) => k !== 'guide')
      .join(',')
  );
  const own = read(dir, 'site/config.yaml');
  run(dir, 'node_modules/prettier/bin/prettier.cjs', '--check', 'site/config.yaml');
  let dist = build(dir);
  assert.deepEqual(json(dist, 'api/allPostMeta.json'), []);
  assert.deepEqual(json(dist, 'api/dynamic.json'), []);
  assert.equal(count(dist), 0, '空站不应索引导航、页脚或示例');
  assert.match(read(dist, 'archive/index.html'), /暂时还没有文章/);
  for (const key of [
    'projects',
    'gallery',
    'dynamic',
    'booknav',
    'friends',
    'bangumi',
    'sponsor',
    'guestbook',
    'about',
  ]) {
    const html = read(dist, key + '/index.html');
    assert.doesNotMatch(html, /维基文库|示例相册|星际牛仔|Pagefind|以下收藏为演示|主题的问题和建议|<aw-demo-comments/);
    if (key !== 'about' && key !== 'guestbook' && key !== 'sponsor') assert.match(html, /class="section-empty"/);
  }
  assert.deepEqual(readdirSync(join(dist, 'projects')), ['index.html']);
  assert.deepEqual(readdirSync(join(dist, 'gallery')), ['index.html']);
  for (const f of ['index.html', 'llms.txt', 'sitemap-0.xml', 'rss.xml', 'atom.xml'])
    assert.doesNotMatch(read(dist, f), /markdown-extensions|index-cards|desk-and-window|rss-reader|示例相册/);
  assert.match(read(dist, 'index.html'), /href="\/notes\/gallery\/"/);
  run(dir, 'scripts/check-demo.mjs');
  console.log('空站、可选栏目和子目录通过');
  write(dir, 'src/content/projects/my-project.md', article.replace('清晨的车站', '蓝色列车'));
  dist = build(dir);
  assert.equal(count(dist), 1);
  assert.match(read(dist, 'projects/my-project/index.html'), /蓝色列车/);
  write(dir, story, article);
  write(dir, 'src/content/dynamic/today.md', article);
  write(dir, 'src/content/posts/hidden.md', article.replace('title:', 'draft: true\ntitle:'));
  dist = build(dir);
  assert.deepEqual(
    json(dist, 'api/allPostMeta.json').map((x) => x.id),
    ['first-note']
  );
  assert.deepEqual(
    json(dist, 'api/dynamic.json').map((x) => x.id),
    ['today']
  );
  assert.equal(count(dist), 2);
  assert.match(read(dist, 'rss.xml'), /清晨的车站/);
  assert.match(read(dist, 'atom.xml'), /清晨的车站/);
  assert.ok(!existsSync(join(dist, 'posts/hidden')));
  write(dir, 'site/config.yaml', config);
  run(dir, 'scripts/setup.mjs', '--yes', '--url', 'https://blog.awai.cn', '--sections', 'none');
  dist = build(dir);
  for (const section of Object.keys(sectionNames)) assert.ok(!existsSync(join(dist, section)), section);
  assert.ok(!existsSync(join(dist, 'api/dynamic.json')));
  assert.equal(count(dist), 1);
  assert.equal(read(dir, story), article);
  assert.notEqual(own, config);
  // A site that opts in to hosting the manual can have fewer public posts
  // than the demo. Render handbook titles in place of any private content.
  write(dir, 'site/config.yaml', read(dir, 'site/config.yaml').replace('sections: []', 'sections: [guide]'));
  write(dir, 'src/content/posts/hidden.md', article.replace('title: 清晨的车站', 'draft: true\ntitle: 尚未发表的游记'));
  const table = '| A | B |\n| --- | --- |\n| 1 | 2 |';
  write(dir, story, article + '\n' + table + '\n\n> ' + table.replaceAll('\n', '\n> ') + '\n');
  dist = build(dir);
  const post = read(dist, 'posts/first-note/index.html');
  assert.equal(post.match(/class="aw-table-scroll"/g)?.length, 2);
  assert.match(post, /href="#aw-main"/);
  const preview = read(dist, 'guide/preview/index.html');
  assert.match(preview, /公开文章不足三篇/);
  assert.match(preview, /id="title-getting-started"/);
  assert.doesNotMatch(preview, /尚未发表的游记|title-first-note|title-markdown-extensions/);
  assert.doesNotMatch(read(dist, 'index.html'), /<aw-(?:appearance|reference)\b/);
  console.log('项目单独搜索、个人稿件、隐藏草稿和关闭栏目通过');
}

async function checkMigrations() {
  const dir = copySite(root, '迁移站');
  run(dir, 'scripts/setup.mjs', '--yes', '--url', 'https://blog.awai.cn/notes/', '--sections', 'none');
  const before = hashes(dir);
  for (const from of ['hexo', 'firefly', 'fuwari']) {
    const source = join(scratch, 'old-' + from);
    const out = join(scratch, 'moved-' + from);
    makeSource(source, from);
    const original = hashes(source);
    const report = await migrate({ source, root: dir, from, out, check: true });
    assert.deepEqual([report.public, report.drafts, report.review, report.verified], [2, 1, 0, true]);
    assert.deepEqual(hashes(dir), before);
    assert.deepEqual(hashes(source), original);
    console.log(from + ' → Awai，文章地址、日期、草稿和订阅通过');
  }
}

async function checkUpgrade() {
  const dir = copySite(previous, '已有站点');
  const from = 'v' + json(dir, 'package.json').version;
  const next = 'v' + json(root, 'package.json').version;
  const base = files(dir);
  const upstream = new Map();
  for (const name of entryPaths) {
    if (['docs', 'public'].includes(name)) continue;
    if (['src', 'site', 'vendor', 'licenses', 'scripts'].includes(name)) {
      for (const [file, bytes] of files(root, name + '/')) upstream.set(file, bytes);
    } else upstream.set(name, readFileSync(join(root, name)));
  }
  const settings = 'site/config.yaml';
  write(
    dir,
    settings,
    read(dir, settings).replace('name: Awai', 'name: 旧博客').replace('https://example.org', 'https://old.awai.cn')
  );
  const hasSetup = existsSync(join(dir, 'scripts/setup.mjs'));
  if (hasSetup) {
    run(dir, 'scripts/setup.mjs', '--yes', '--sections', 'about');
    // The wizard excludes the optional manual. Enable the old copy in YAML to
    // verify that the upgraded renderer also works without the new chapters.
    write(dir, settings, read(dir, settings).replace('sections: [about]', 'sections: [guide, about]'));
    const manual = 'docs/guide/getting-started.md';
    write(dir, manual, read(dir, manual) + '\n\n这是旧博客自己补充的说明。\n');
  } else {
    const switcher = 'site/preset.ts';
    write(dir, switcher, read(dir, switcher).replace("= 'demo';", "= 'minimal';"));
  }
  write(dir, story, article);
  write(dir, 'public/note.txt', 'keep me');
  write(dir, '.env', 'AWAI_LOCAL_TEST=1\n');
  const before = hashes(dir);
  const options = {
    root: dir,
    stateBase: join(scratch, 'state'),
    log: () => {},
    reader: () => ({ base, upstream, next }),
  };
  // Use the *previous* updater to apply, and the installed one to roll back.
  const url = pathToFileURL(join(dir, 'scripts/upgrade.mjs')).href;
  const old = await import(url);
  const report = old.runUpgrade({ ...options, action: 'check' });
  assert.deepEqual(report.conflicts, []);
  assert.ok(report.changes.length > 0);
  old.runUpgrade({ ...options, action: 'apply' });
  assert.equal('v' + json(dir, 'package.json').version, next);
  const after = hashes(dir);
  for (const [key, value] of before)
    if (/^(site\/|src\/content\/|public\/|docs\/|\.env$)/.test(key)) assert.equal(after.get(key), value, key);
  const dist = build(dir);
  assert.match(read(dist, 'index.html'), /旧博客/);
  if (hasSetup) {
    assert.match(read(dist, 'guide/getting-started/index.html'), /旧博客自己补充的说明/);
    for (const slug of ['reference', 'preview']) {
      assert.equal(existsSync(join(dist, 'guide', slug, 'index.html')), base.has('docs/guide/' + slug + '.md'), slug);
    }
  }
  assert.deepEqual(
    json(dist, 'api/allPostMeta.json').map((x) => x.id),
    ['first-note']
  );
  const current = await import(url + '?installed');
  current.runUpgrade({ ...options, action: 'rollback' });
  assert.deepEqual(hashes(dir), before);
  console.log(from + ' → ' + next + ' → ' + from + '，配置、文章、静态资源和回退通过');
}
try {
  checkStart();
  await checkMigrations();
  if (previous) await checkUpgrade();
  else console.log('传入上一版的源码目录可以一并测试升级和回退。');
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
