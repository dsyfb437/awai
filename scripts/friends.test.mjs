import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { directoryEntries } from '../src/utils/friends.ts';

const source = [
  { title: 'A', group: ' Maps ', tags: ['Maps', 'Writing', ''], weight: 0 },
  { title: 'B', group: 'Hidden', hidden: true, weight: 100 },
  { title: 'C', tags: ['Photos', 'Writing'], weight: 20 },
  { title: 'D', group: 'Maps' },
  { title: 'E', weight: -1 },
];
const script = readFileSync(new URL('../src/components/sections/friend-order.js', import.meta.url), 'utf8');

test('group and tags combine without duplicates, missing labels or hidden entries', () => {
  const { items, choices, clientOrder } = directoryEntries(source);
  assert.equal(clientOrder, undefined);
  assert.deepEqual(
    items.map((i) => i.title),
    ['C', 'A', 'D', 'E']
  );
  assert.deepEqual(items[1].tags, ['Maps', 'Writing']);
  assert.deepEqual(items[3].tags, []);
  assert.deepEqual(choices, ['Maps', 'Writing', 'Photos']);
  assert.deepEqual(directoryEntries(source, false, ['Photos', 'Unknown', 'Photos']).choices, [
    'Photos',
    'Maps',
    'Writing',
  ]);
  assert.deepEqual(directoryEntries(source, false, false).choices, []);
  assert.deepEqual(directoryEntries([], 'daily').choices, []);
});

test('old true and build shuffle only peers, keep filter order and do not change the source array', () => {
  const saved = structuredClone(source);
  for (const mode of [true, 'build']) {
    const { items, choices, clientOrder } = directoryEntries(source, mode);
    assert.equal(clientOrder, undefined);
    assert.deepEqual(
      items.map((s) => s.weight),
      [20, 0, 0, -1]
    );
    assert.deepEqual(items.map((s) => s.title).sort(), ['A', 'C', 'D', 'E']);
    assert.deepEqual(choices, ['Maps', 'Writing', 'Photos']);
  }
  assert.deepEqual(source, saved);
  assert.throws(() => directoryEntries(source, 'sometimes'), /shuffleFriends/);
});

const seen = new Map();
function render({ mode = 'daily', day = 28, seed = 0.4, storage = seen, path = '/friends/', items = 25 } = {}) {
  const inputs = Array.from({ length: items }, (_, n) => ({ title: n, weight: n < 3 ? 10 : n < 20 ? 0 : -1 }));
  const { clientOrder, items: ordered } = directoryEntries(inputs, mode);
  const links = ordered.map(({ title, weight }) => ({ title, getAttribute: () => String(weight) }));
  let result = links;
  const list = {
    children: links,
    getAttribute: () => clientOrder,
    replaceChildren: (...sorted) => {
      result = sorted;
    },
  };
  class Today extends Date {
    constructor() {
      super(2026, 11, day, 12);
    }
  }
  const math = Object.create(Math);
  math.random = () => seed;
  runInNewContext(script, {
    document: { currentScript: { previousElementSibling: list } },
    location: { pathname: path },
    Date: Today,
    Math: math,
    localStorage: { getItem: (k) => storage.get(k), setItem: (k, v) => storage.set(k, v) },
  });
  return result.map((item) => item.title);
}
test('daily shuffle survives reloads, isolates site subpaths and replaces yesterday’s key', () => {
  seen.clear();
  const a = render();
  assert.deepEqual(a, render({ seed: 0.6, path: '/friends' }));
  assert.notDeepEqual(a, render({ seed: 0.6, path: '/other/friends/' }));
  assert.notDeepEqual(a, render({ seed: 0.6, day: 29 }));
  assert.deepEqual(a, render({ storage: new Map() }));
  assert.equal(seen.size, 2);
  assert.deepEqual(a.slice(0, 3).sort(), [0, 1, 2]);
  assert.deepEqual(a.slice(20).sort(), [20, 21, 22, 23, 24]);
  assert.deepEqual(
    a.slice().sort((x, y) => x - y),
    Array.from({ length: 25 }, (_, i) => i)
  );
});
test('private storage fallback, malformed settings, visit mode, an empty list and a single link', () => {
  const storage = {
    get() {
      throw new Error('storage blocked');
    },
  };
  assert.deepEqual(render({ storage }), render({ storage, seed: 0.3 }));
  assert.notDeepEqual(render({ storage }), render({ storage, day: 29 }));
  assert.deepEqual(render({ storage: { get: () => 'corrupt', set: () => {} } }), render({ storage: new Map() }));
  assert.notDeepEqual(render({ mode: 'visit', seed: 0.3, storage }), render({ mode: 'visit', seed: 0.9, storage }));
  assert.deepEqual(render({ items: 1 }), [0]);
  assert.deepEqual(render({ items: 0 }), []);
});
