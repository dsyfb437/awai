import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { planSetup } from './setup.mjs';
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
