// Run this against the unmodified starter, before CI supplies the Pages URL.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { dump, load } from 'js-yaml';
import build from '../vendor/integration/utils/configBuilder.ts';
import { sitePreset } from '../vendor/integration/utils/presets.ts';
import { calloutThemes } from '../src/utils/callout-options.ts';

const template = load(readFileSync('site/config.yaml', 'utf8'));
const reference = readFileSync('docs/guide/reference.md', 'utf8');
const preview = readFileSync('docs/guide/preview.md', 'utf8');

test('the Markdown indexes and the demo use the same chapter names, descriptions, groups and order', () => {
  const orders = ['docs', 'docs/en'].map((dir) => {
    const chapters = readdirSync(dir + '/guide')
      .filter((file) => file.endsWith('.md'))
      .map((file) => {
        const source = readFileSync(dir + '/guide/' + file, 'utf8');
        return { file, ...load(source.split(/^---\s*$/m)[1]) };
      })
      .sort((a, b) => a.order - b.order);
    const index = readFileSync(dir + '/guide.md', 'utf8');
    let group;
    const entries = [];
    for (const line of index.split(/\r?\n/)) {
      if (line.startsWith('## ')) group = line.slice(3);
      const chapter = line.match(/^- \[([^\]]+)\]\((?:\.\/)?guide\/([\w-]+\.md)\) — (.+)$/);
      if (chapter) entries.push({ group, title: chapter[1], file: chapter[2], description: chapter[3] });
    }
    assert.deepEqual(
      entries,
      chapters.map(({ group, title, file, description }) => ({ group, title, file, description })),
      dir
    );
    return chapters.map(({ file }) => file);
  });
  assert.deepEqual(orders[0], orders[1]);
});

function flatten(object, prefix = '') {
  return Object.entries(object).flatMap(([name, value]) => {
    const key = prefix + name;
    return value && typeof value === 'object' && !Array.isArray(value) ? flatten(value, key + '.') : [[key, value]];
  });
}

test('every starter YAML field has one reference row with its actual value and fallback', () => {
  const rows = new Map();
  for (const [, key, raw, help] of reference.matchAll(/^\|\s*`([\w.]+)`\s*\|\s*`([^`]+)`\s*\|(.+)\|\s*$/gm)) {
    assert.ok(!rows.has(key), '配置速查重复 ' + key);
    assert.ok(help.trim(), '缺少用途 ' + key);
    rows.set(key, { value: load(raw), help });
  }
  const entries = flatten(template);
  assert.deepEqual(
    [...rows.keys()].sort(),
    entries.map(([key]) => key).sort(),
    '配置速查与 site/config.yaml 的键名不一致'
  );

  const omitted = defaults();
  for (const [key, value] of entries) {
    const { value: documented, help } = rows.get(key);
    assert.deepEqual(documented, value, '模板值已变化 ' + key);
    const fallback = omitted.get(key);
    const note = isDeepStrictEqual(value, fallback)
      ? undefined
      : fallback === undefined
        ? '省略时未设置。'
        : '省略时为 `' + dump(fallback, { flowLevel: 0, lineWidth: -1 }).trim() + '`。';
    assert.equal(help.match(/省略时[^。]*。/)?.[0], note, '省略时的行为已变化 ' + key);
  }
});

function defaults() {
  const base = build({});
  return new Map(
    flatten({
      site: { ...base.SITE, ...sitePreset() },
      i18n: base.I18N,
      ui: base.UI,
      metadata: base.METADATA,
      apps: { blog: base.APP_BLOG },
      analytics: base.ANALYTICS,
    })
  );
}

test('1.x still accepts the original configuration keys with their documented defaults', () => {
  const keys = new Map(flatten(template));
  const omitted = defaults();
  const baseline = load(readFileSync('scripts/config-v1.yaml', 'utf8'));
  for (const [key, { fallback }] of Object.entries(baseline)) {
    assert.ok(keys.has(key), '找不到旧配置名 ' + key);
    assert.deepEqual(omitted.get(key), fallback, '改变了旧站省略配置时的行为 ' + key);
  }
});

test('the layouts and callouts named in the guide can be combined in site/config.yaml', () => {
  for (const layout of ['list', 'grid', 'columns']) {
    for (const calloutTheme of calloutThemes) {
      for (const value of [layout, calloutTheme]) assert.ok(preview.includes('`' + value + '`'), value);
      const { APP_BLOG } = build({ apps: { blog: { list: { layout }, post: { calloutTheme } } } });
      assert.equal(APP_BLOG.list.layout, layout);
      assert.equal(APP_BLOG.post.calloutTheme, calloutTheme);
    }
  }
});
