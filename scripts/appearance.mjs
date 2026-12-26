import { isDeepStrictEqual } from 'node:util';
import { dump, load, JSON_SCHEMA } from 'js-yaml';
import { isMap, isScalar, parseDocument } from 'yaml';
import { isAccent, isMeasure, metrics, fontStacks } from '../src/utils/appearance.ts';
import configBuilder from '../vendor/integration/utils/configBuilder.ts';

// A style file is a small allow-list, never a replacement site config.
const choices = {
  'ui.navIcons': [true, false, 'inherit'],
  'ui.fonts.body': Object.keys(fontStacks),
  'ui.fonts.heading': ['inherit', ...Object.keys(fontStacks)],
  'apps.blog.list.layout': ['list', 'grid', 'columns'],
  'apps.blog.list.mobileLayout': ['list', 'grid', 'columns', 'inherit'],
  'apps.blog.list.showCovers': [true, false],
  'apps.blog.list.coverPosition': ['left', 'right'],
};

function readOptions(group, prefix = '') {
  if (!group || typeof group !== 'object' || Array.isArray(group) || !Object.keys(group).length)
    throw new Error('外观设置不能为空。');
  return Object.entries(group).flatMap(([key, value]) => {
    const field = prefix + key;
    if (!key || key.includes('.')) throw new Error('外观文件需要分层填写。');
    if (field === 'ui.accent' && isAccent(value)) return [[field, value]];
    if (field === 'ui.reading') return readOptions(value, field + '.');
    if (prefix === 'ui.reading.' && Object.hasOwn(metrics, key) && isMeasure(key, value)) return [[field, value]];
    if (Object.hasOwn(choices, field) && choices[field].includes(value)) return [[field, value]];
    if (Object.keys(choices).some((name) => name.startsWith(field + '.'))) return readOptions(value, field + '.');
    throw new Error('不支持的外观设置或取值 ' + field);
  });
}

export function planAppearance(source, fragment) {
  if (fragment.length > 16384) throw new Error('请选择试排导出的 awai-style.yaml。');
  const fields = readOptions(load(fragment, { schema: JSON_SCHEMA }));
  const expected = load(source);
  const doc = parseDocument(source);
  if (doc.errors.length) throw doc.errors[0];
  const changes = [];
  const additions = new Map();
  const edits = [];
  for (const [name, value] of fields) {
    const path = name.split('.');
    const key = path.pop();
    let obj = expected;
    const parent = [];
    for (const step of path) {
      if (obj[step] === undefined) {
        const node = doc.getIn(parent, true);
        obj[step] = {};
        if (node) add(node, step, obj[step]);
      }
      obj = obj[step];
      parent.push(step);
    }
    if (obj[key] === value) continue;
    const node = doc.getIn([...path, key], true);
    if (node) {
      if (!isScalar(node) || node.anchor || !node.range || /[\r\n]/.test(source.slice(...node.range.slice(0, 2))))
        throw new Error('请手动设置 ' + name + '。');
      edits.push([node.range[0], node.range[1], dump(value, { lineWidth: -1 }).trimEnd()]);
    } else {
      const container = doc.getIn(path, true);
      if (container) add(container, key, value);
    }
    obj[key] = value;
    changes.push(name + '  →  ' + value);
  }
  // Include keys introduced since older 1.x templates. Keep all other bytes,
  // including the author's own comments, blank lines and line endings.
  function add(node, key, value) {
    if (!isMap(node) || node.anchor) throw new Error('请手动添加外观设置 ' + key);
    if (!additions.has(node)) additions.set(node, {});
    additions.get(node)[key] = value;
  }
  const newline = source.includes('\r\n') ? '\r\n' : '\n';
  for (const [node, entries] of additions) {
    if (node.flow) {
      const start = node.range[0] + 1;
      edits.push([start, start, dump(entries, { flowLevel: 0 }).trim().slice(1, -1) + (node.items.length ? ', ' : '')]);
    } else {
      const start = node.items[0].key.range[0];
      const indent = source.slice(source.lastIndexOf('\n', start) + 1, start);
      edits.push([start, start, dump(entries).replaceAll('\n', newline + indent)]);
    }
  }
  let after = source;
  for (const [start, end, text] of edits.sort((a, b) => b[0] - a[0]))
    after = after.slice(0, start) + text + after.slice(end);
  const parsed = load(after);
  if (!isDeepStrictEqual(parsed, expected)) throw new Error('请手动应用外观设置，原配置未改动。');
  configBuilder(parsed);
  return { after, changes };
}
