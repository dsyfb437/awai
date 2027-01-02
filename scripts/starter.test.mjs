import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import { load } from 'js-yaml';
import { readPost } from '../src/components/guide/tryout/parse.ts';
import { setEnglish } from '../src/components/guide/tryout/copy.ts';
import { makeBlog } from '../src/components/guide/tryout/starter.ts';
import { destination, listedPictures } from '../src/components/guide/tryout/files.ts';
import { accentPair, appearanceYaml } from '../src/utils/appearance.ts';
import build from '../vendor/integration/utils/configBuilder.ts';
import { planAppearance } from './appearance.mjs';
import { planSetup } from './setup.mjs';

const source = readFileSync('site/config.yaml', 'utf8');
const version = JSON.parse(readFileSync('package.json', 'utf8')).version;
const template = zipSync({
  'package.json': strToU8(JSON.stringify({ version })),
  'package-lock.json': strToU8('{}'),
  '.github/workflows/pages.yml': strToU8('name: Pages'),
  'site/config.yaml': strToU8(source),
  'src/components/blog/ProfileOpening.astro': strToU8('<header />'),
  'src/components/blog/Shoreline.astro': strToU8('<svg />'),
});
const reading = { width: 39, size: 20, leading: 2.05 };
const appearance = appearanceYaml({
  layout: 'list',
  cover: 'right',
  font: 'inter',
  icons: false,
  accent: '#39c5bb',
  reading,
});
const data = {
  name: '夏夜: "白"',
  author: 'ON',
  description: '第一行\n第二行',
  address: 'https://example.org/notes/',
  sections: ['about', 'friends'],
  appearance,
  posts: [],
  pictures: new Map(),
  publish: false,
  today: '2026-12-26',
};
const open = async (changes = {}) => unzipSync(await makeBlog(template, version, { ...data, ...changes }));
const config = (files) => strFromU8(files['awai/site/config.yaml']);

test('an empty download has no imported files and the CLI can keep editing its settings', async () => {
  const archive = await open();
  const yaml = config(archive);
  const settings = load(yaml);
  assert.equal(settings.site.name, data.name);
  assert.equal(settings.site.author, data.author);
  assert.equal(settings.site.preset, 'minimal');
  assert.equal(settings.site.base, '/notes/');
  assert.equal(settings.metadata.description, data.description);
  assert.deepEqual(settings.ui.reading, reading);
  assert.equal(build(settings).UI.accent, '#39c5bb');
  assert.ok(archive['awai/.github/workflows/pages.yml']);
  assert.ok(!Object.keys(archive).some((k) => k.includes('/src/content/')));
  assert.deepEqual(planSetup(yaml, { sections: 'friends', description: '只剩一行' }).config.site.sections, ['friends']);
  assert.deepEqual(load(config(await open({ sections: [], address: '' }))).site.sections, []);
});

test('START.md opens the right preview for empty sites, imports and published posts', async (t) => {
  const guide = async (changes) => strFromU8((await open(changes))['awai/START.md']);
  assert.match(await guide(), /npm run new-post -- hello "第一篇文章"/);
  setEnglish(true);
  t.after(() => setEnglish(false));

  const empty = await guide();
  assert.match(empty, /npm ci\nnpm run new-post -- hello "First post"\nnpm run dev:drafts/);
  assert.ok(empty.includes('src/content/posts/hello.md'));
  const note = readPost('note.md', '# Hello');
  const draft = readPost('NOTE.md', '---\ndraft: true\n---\n# Still writing');
  const imported = await guide({ posts: [note] });
  assert.match(imported, /npm ci\nnpm run dev:drafts/);
  assert.ok(imported.includes('src/content/posts/note/index.md'));
  const mixed = await guide({ posts: [note, draft], publish: true });
  assert.ok(mixed.includes('src/content/posts/note-2/index.md'));
  assert.match(mixed, /npm run dev:drafts/);
  const published = await guide({ posts: [note], publish: true });
  assert.match(published, /npm ci\nnpm run dev\n/);
  assert.doesNotMatch(published, /dev:drafts|new-post|__drafts/);
});

test('only checked Markdown and referenced images travel with the blog, drafts stay drafts', async () => {
  const picture = new File(['PHOTO'], 'a.png');
  const pictures = new Map([
    ['a.png', picture],
    ['unused.jpg', new File(['UNUSED'], 'unused.jpg')],
  ]);
  const main = readPost('day.md', '---\ntags: [旅行]\nimage: ./img/a.png\n---\n# 车站\n\n![a](./img/a.png)\n');
  const draft = readPost('DAY.markdown', '---\ndraft: true\n---\n    indented code');
  const posts = [main, draft];
  const manifest = listedPictures(posts, pictures);
  assert.deepEqual([...manifest.selected.keys()], ['a.png']);
  const archive = await open({ pictures, posts, publish: true, avatar: picture });
  const folder = 'awai/src/content/posts/';
  const first = strFromU8(archive[folder + 'day/index.md']);
  const second = strFromU8(archive[folder + 'day-2/index.md']);
  assert.match(first, /draft: false/);
  assert.match(first, /旅行/);
  assert.doesNotMatch(first, /# 车站/);
  assert.match(second, /draft: true/);
  assert.ok(second.includes('\n    indented code'));
  assert.equal(strFromU8(archive[folder + 'day/img/a.png']), 'PHOTO');
  assert.equal(strFromU8(archive['awai/public/images/avatar.png']), 'PHOTO');
  assert.equal(load(config(archive)).ui.avatar, 'images/avatar.png');
  assert.ok(!Object.keys(archive).some((k) => k.includes('unused.jpg')));
  const closed = await open({ pictures, posts });
  assert.match(strFromU8(closed[folder + 'day/index.md']), /draft: true/);
  assert.match(strFromU8(closed['awai/START.md']), /dev:drafts/);
});

test('unsupported documents, missing pictures, malformed paths and incompatible templates are refused', async () => {
  for (const post of [
    readPost('x.mdx', '# hi'),
    readPost('x.md', '<video>'),
    readPost('x.md', '---\npassword: pass\n---\nhi'),
    readPost('x.md', '![a](missing.png)'),
    readPost('x.md', '![a](../a.png)'),
    readPost('x.md', '---\ndate: 2024-02-31\n---\nhi'),
  ]) {
    await assert.rejects(open({ posts: [post], pictures: new Map([['a.png', new File(['photo'], 'a.png')]]) }));
  }
  for (const address of [
    'file:///tmp',
    'https://user@example.org',
    'https://example.org/a?private=1',
    'https://example.org/../b',
    'https://example.org//b',
  ]) {
    assert.throws(() => destination(address));
  }
  await assert.rejects(makeBlog(template, '0.0.0', data), /版本/);
  await assert.rejects(makeBlog(strToU8('<html>oops</html>'), version, data), /模板/);
});

test('new colour and reading values work in old configs without rewriting the author’s settings', () => {
  const old = 'site:\n  name: My blog # keep\nui:\n  theme: dark\n';
  const result = planAppearance(old, appearance);
  assert.match(result.after, /name: My blog # keep/);
  assert.equal(load(result.after).ui.theme, 'dark');
  assert.deepEqual(load(result.after).ui.reading, reading);
  assert.equal(planAppearance(result.after, appearance).after, result.after);
  for (const color of ['#ffffff', '#000000', '#39C5BB', '#66ccff']) {
    const [day, night] = accentPair(color);
    assert.notEqual(day, night);
    assert.match(day, /^#[\da-f]{6}$/);
    assert.match(night, /^#[\da-f]{6}$/);
  }
  for (const reading of [{ width: 12 }, { leading: 1.875 }, { size: 32 }, { height: 23 }]) {
    assert.throws(() => build({ ui: { reading } }));
  }
  for (const bad of ['accent: red', 'accent: "#abc"', 'reading: {width: 53}', 'avatar: images/photo.jpg']) {
    assert.throws(() => planAppearance(source, 'ui:\n  ' + bad + '\n'));
  }
  for (const avatar of ['https://invalid.example/a.jpeg', '/img/a.gif', '../a.jpg', 'avatar.svg']) {
    assert.throws(() => build({ ui: { avatar } }));
  }
});

test('home options are mutually exclusive and do not leak a sample author or portrait', async () => {
  const intro = async (opening, changes = {}) => {
    const contents = await open({ opening, ...changes });
    assert.equal(load(config(contents)).apps.blog.list.showDescription, false);
    const page = contents['awai/site/home.md'];
    return page && load(strFromU8(page).split('---')[1]);
  };
  const { author: title, description } = data;
  assert.equal(await intro('none', { background: 'sea' }), undefined);
  assert.deepEqual(await intro('compact'), { title, description });
  assert.deepEqual(await intro('shoreline'), { title, description, illustration: 'shoreline' });
  for (const height of ['half', 'full']) {
    assert.deepEqual(await intro(height, { author: '', background: 'plain' }), {
      title: data.name,
      description,
      height,
    });
    for (const background of ['sea', 'sky']) {
      const avatar = new Blob(['avatar']);
      assert.deepEqual(await intro(height, { avatar, background }), {
        title,
        description,
        height,
        background,
        avatar: '/images/avatar.png',
      });
    }
  }
  const old = unzipSync(template);
  delete old['src/components/blog/ProfileOpening.astro'];
  await assert.rejects(makeBlog(zipSync(old), version, { ...data, opening: 'full' }), /个人首屏|profile headers/);
});

test('custom profile images use fixed local paths and stay out of other layouts', async () => {
  const image = new Blob(['DAY'], { type: 'image/webp' });
  const dark = new Blob(['NIGHT'], { type: 'image/png' });
  const home = (out) => load(strFromU8(out['awai/site/home.md']).split('---')[1]);
  const single = await open({ opening: 'half', background: { image } });
  assert.equal(home(single).background, '/images/home.webp');
  assert.equal(home(single).backgroundDark, undefined);
  assert.equal(strFromU8(single['awai/public/images/home.webp']), 'DAY');
  const pair = await open({ opening: 'full', background: { image, dark } });
  assert.equal(home(pair).backgroundDark, '/images/home-dark.png');
  assert.equal(strFromU8(pair['awai/public/images/home-dark.png']), 'NIGHT');
  for (const opening of ['compact', 'none', 'shoreline']) {
    const files = await open({ opening, background: { image, dark } });
    assert.ok(!Object.keys(files).some((key) => key.startsWith('awai/public/images/home')));
    if (opening !== 'none') assert.equal(home(files).background, undefined);
  }
});
