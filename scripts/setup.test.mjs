import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { planSetup } from './setup.mjs';
import { planAppearance } from './appearance.mjs';
import { accents, appearanceYaml, fontStacks } from '../src/utils/appearance.ts';
import { load } from 'js-yaml';
import configBuilder from '../vendor/integration/utils/configBuilder.ts';

const source = [
  '# settings',
  'site:',
  '  name: Awai',
  '  author: "" # 署名',
  '  site: https://example.org',
  '  base: /',
  '  timeZone: UTC',
  '  preset: demo',
  '  sections: [about] # 栏目',
  'metadata:',
  '  description: "我的简介"',
  'apps:',
  '  blog:',
  '    postsPerPage: 7 # custom',
  '',
].join('\r\n');

function fixture(t, initial = source) {
  const root = mkdtempSync(join(tmpdir(), 'awai setup 空站 '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'site'));
  const file = join(root, 'site/config.yaml');
  writeFileSync(file, initial);
  function run(args, input = '') {
    const cmd = fileURLToPath(new URL('./setup.mjs', import.meta.url));
    const result = spawnSync(process.execPath, [cmd, ...args], { cwd: root, input, encoding: 'utf8', timeout: 15000 });
    if (result.error) throw result.error;
    return { code: result.status, log: result.stdout + result.stderr };
  }
  return { root, run, current: () => readFileSync(file, 'utf8') };
}

test('English setup sets the blog language only after confirmation and preserves comments', (t) => {
  const initial = source + 'i18n:\r\n  language: zh-CN # keep\r\n  locales: []\r\n';
  const { run, current } = fixture(t, initial);
  const args = [
    '--language',
    'en',
    '--name',
    'Lazy Sunday',
    '--author',
    'Lee',
    '--description',
    'Notes',
    '--url',
    'https://example.org/sea/',
    '--sections',
    'projects,about',
  ];
  const dry = run([...args, '--dry-run']);
  assert.equal(dry.code, 0, dry.log);
  assert.match(dry.log, /Dry run/);
  assert.ok(!/[\u3400-\u9fff]/u.test(dry.log), dry.log);
  assert.equal(current(), initial);
  assert.equal(run(args, 'n\n').code, 0);
  assert.equal(current(), initial);
  const saved = run(args, 'yes\n');
  assert.equal(saved.code, 0, saved.log);
  assert.match(saved.log, /Save site settings/);
  assert.match(saved.log, /npm run new-post -- hello "First post"\n.*npm run dev:drafts/);
  assert.doesNotMatch(saved.log, /Preview public posts/);
  assert.equal(load(current()).i18n.language, 'en');
  assert.match(current(), / # keep\r\n/);
  const invalid = run(['--language', '../test', '--yes']);
  assert.notEqual(invalid.code, 0);
  assert.equal(load(current()).i18n.language, 'en');
});

test('向导只更新选中的单行值，保留中文、特殊字符、注释、换行与其他栏目的配置', () => {
  const name = '春日: #42 "星"';
  const values = {
    name,
    author: '2025-04-01',
    description: 'true',
    url: 'https://blog.awai.cn/diary',
    sections: '2,动态、gallery',
    'time-zone': 'Asia/Tokyo',
  };
  const { config, after } = planSetup(source, values);
  assert.deepEqual(config.site, {
    name,
    author: values.author,
    site: 'https://blog.awai.cn',
    base: '/diary/',
    timeZone: 'Asia/Tokyo',
    preset: 'minimal',
    sections: ['projects', 'dynamic', 'gallery'],
  });
  assert.equal(config.metadata.description, 'true');
  assert.ok(after.includes(' # 署名\r\n') && after.includes(' # 栏目\r\n'));
  assert.ok(after.endsWith('    postsPerPage: 7 # custom\r\n'));
  assert.equal(planSetup(after, values).after, after);
});
test('未指定的个人设置保留，可关闭全部栏目，切回 demo 不改个人列表', () => {
  const { config, after } = planSetup(source, { sections: 'none' });
  assert.deepEqual(config.site.sections, []);
  assert.equal(config.metadata.description, '我的简介');
  assert.deepEqual(configBuilder(config).SITE.sections, []);
  assert.deepEqual(planSetup(after, {}).fields, []);
  assert.equal(configBuilder({ ...config, site: { ...config.site, preset: 'demo' } }).SITE.preset, 'demo');
});
test('手改配置时校验预设、栏目名和重复栏目，兼容旧站省略两个新键', () => {
  assert.throws(() => configBuilder({ site: { preset: 'miminal' } }), /site.preset/);
  for (const sections of ['about', ['galery'], ['__proto__'], ['about', 'about'], [null]])
    assert.throws(() => configBuilder({ site: { sections } }), /site.sections/);
  assert.equal(configBuilder({ site: { name: '旧站' } }).SITE.name, '旧站');
});
test('无效地址、时区、栏目、空站名和多行配置都不会被静默覆盖', () => {
  for (const url of [
    'test.cn',
    '/blog',
    'ftp://blog.awai.cn/',
    'https://a:b@awai.cn',
    'https://awai.cn/?p',
    'https://awai.cn/a#h',
    'https://awai.cn//abc',
    'https://awai.cn/a/../b',
  ])
    assert.throws(() => planSetup(source, { url }));
  for (const settings of [{ name: ' ' }, { sections: '100' }, { sections: '1,about' }, { 'time-zone': 'Moon/Crater' }])
    assert.throws(() => planSetup(source, settings));
  assert.throws(
    () => planSetup(source.replace('"我的简介"', '|\r\n    一行\r\n    下行'), { description: '覆盖' }),
    /单行值/
  );
});
test('交互取消、输入结束、只预览均不写文件', (t) => {
  const { root, run, current } = fixture(t);
  const input = '我的博客\n署名\n简介\n\n1,2\n';
  assert.match(run([], input + 'n\n').log, /已取消/);
  assert.match(run([], input).log, /已取消/);
  assert.match(run(['--dry-run', '--name', '另一个站']).log, /仅预览/);
  assert.equal(current(), source);
  assert.ok(!existsSync(join(root, '.astro')));
});
test('交互确认后可查看原始配置，重复运行不新增备份', (t) => {
  const { root, run, current } = fixture(t);
  const first = run([], '小站\n小明\n\nhttp:/\nhttps://blog.awai.cn/notes/\n不存在\n2,3\n是\n');
  assert.equal(first.code, 0, first.log);
  assert.match(first.log, /npm run new-post .*\n.*npm run dev:drafts/);
  const { config } = planSetup(current(), {});
  assert.deepEqual(config.site.sections, ['projects', 'dynamic']);
  assert.equal(config.site.site, 'https://blog.awai.cn');
  assert.equal(config.site.name, '小站');
  const second = run(['--yes', '--name', '小站']);
  assert.match(second.log, /无需修改/);
  const dir = join(root, '.astro/setup');
  assert.equal(readdirSync(dir).length, 1);
  assert.equal(readFileSync(join(dir, readdirSync(dir)[0]), 'utf8'), source);
});
test('旧站升级后没有向导配置时，保留原有站点，避免切错预设', (t) => {
  const legacy = source.replace('  preset: demo\r\n', '');
  const { run, current } = fixture(t, legacy);
  const result = run(['--yes', '--name', '不要覆盖']);
  assert.notEqual(result.code, 0);
  assert.match(result.log, /旧站/);
  assert.equal(current(), legacy);
});

const style = appearanceYaml({ layout: 'grid', font: 'serif', icons: true, accent: 'jade', cover: 'left' });
test('导入只调整外观，保留新增字段以前的配置、注释、换行和预设', (t) => {
  const initial = source + 'ui:\r\n  theme: dark # 自选\r\n  fonts: { body: inter, subset: false }\r\n';
  const { root, run, current } = fixture(t, initial);
  writeFileSync(join(root, '试排.yaml'), style);
  const args = ['--appearance', '试排.yaml'];
  assert.match(run([...args, '--dry-run']).log, /ui.accent/);
  assert.match(run(args, 'n\n').log, /已取消/);
  assert.equal(current(), initial);
  const result = run(args, '是\n');
  assert.equal(result.code, 0, result.log);
  assert.match(current(), /theme: dark # 自选/);
  assert.ok(!/(?:^|[^\r])\n/.test(current()));
  const saved = load(current());
  assert.deepEqual(saved.site, load(initial).site);
  assert.equal(saved.ui.fonts.subset, false);
  assert.equal(saved.ui.fonts.body, 'serif');
  assert.equal(saved.ui.navIcons, true);
  assert.equal(saved.apps.blog.list.layout, 'grid');
  assert.equal(saved.apps.blog.postsPerPage, 7);
  assert.ok(current().includes('postsPerPage: 7 # custom'));
  assert.match(run([...args, '--yes']).log, /无需修改/);
  const dir = join(root, '.astro/setup');
  assert.equal(readdirSync(dir).length, 1);
  assert.equal(readFileSync(join(dir, readdirSync(dir)[0]), 'utf8'), initial);
});
test('预览导出的所有组合均可构建；未选择封面时保留原来的方向', () => {
  const input = readFileSync(new URL('../site/config.yaml', import.meta.url), 'utf8');
  for (const [i, accent] of Object.keys(accents).entries()) {
    for (const [j, font] of Object.keys(fontStacks).entries()) {
      const layout = ['grid', 'list', 'columns'][j];
      const cover = ['none', 'left', 'right'][j];
      const icons = !!(i % 2);
      const fragment = appearanceYaml({ layout, cover, font, accent, icons });
      const { after } = planAppearance(input, fragment);
      const { UI, APP_BLOG } = configBuilder(load(after));
      assert.equal(UI.fonts.body, font);
      assert.equal(UI.accent, accent);
      assert.equal(UI.navIcons, icons);
      assert.equal(APP_BLOG.list.showCovers, cover !== 'none');
      assert.equal(APP_BLOG.list.layout, layout);
      assert.equal(APP_BLOG.list.coverPosition, cover === 'none' ? load(input).apps.blog.list.coverPosition : cover);
    }
  }
});
test('外观文件不能改变网址、发布范围、脚本、统计或读取任意字体文件', () => {
  for (const fragment of [
    'site: { preset: demo }',
    'ui: { accent: bad }',
    'ui: { navIcons: nope }',
    'ui: { fonts: {body: test.woff2} }',
    'analytics: true',
    'ui.accent: jade',
    'apps: {blog: {list: {showCovers: 1}}}',
    'ui: &loop { fonts: *loop }',
    '',
    style + 'site: {name: hacked}',
  ])
    assert.throws(() => planAppearance(source, fragment));
  const old = source.replace('  preset: demo\r\n', '');
  assert.equal(load(planAppearance(old, style).after).ui.accent, 'jade');
});
