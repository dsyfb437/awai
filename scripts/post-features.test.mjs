import assert from 'node:assert/strict';
import test from 'node:test';
import { listOrder, withPostLinks } from '../src/utils/post-navigation.ts';
import { imageGrids, publicImages, repositoryLinks } from '../src/utils/post-markup.ts';

const options = { showNavigation: true, showSeries: true };
const article = { path: 'src/content/posts/example.md' };
const paragraph = (...children) => ({ type: 'paragraph', children });
const text = (value) => ({ type: 'text', value });
const image = (alt) => ({ type: 'image', url: './' + alt + '.webp', alt });
const root = (...children) => ({ type: 'root', children });

test('首页置顶、时间顺序和系列编号彼此独立', () => {
  const posts = [3, 2, 1].map((n) =>
    Object.freeze({
      title: String(n),
      permalink: 'posts/' + n,
      publishDate: new Date(2020, 0, n),
      pinned: n !== 3,
      series: '笔记',
      seriesOrder: n === 3 ? undefined : n,
    })
  );
  Object.freeze(posts);
  assert.deepEqual(
    listOrder(posts).map((p) => p.title),
    ['2', '1', '3']
  );
  const pages = withPostLinks(posts, options);
  assert.deepEqual(
    pages.map((p) => p.title),
    ['3', '2', '1']
  );
  assert.equal(pages[1].previous.title, '1');
  assert.equal(pages[1].next.title, '3');
  assert.equal(pages[0].next, undefined);
  assert.equal(pages[2].previous, undefined);
  assert.deepEqual(
    pages[0].seriesPosts.map((p) => p.title),
    ['1', '2', '3']
  );
  assert.deepEqual(Object.keys(pages[0].seriesPosts[0]).sort(), ['permalink', 'title']);
  const disabled = withPostLinks(posts, { showNavigation: false, showSeries: false });
  assert.ok(disabled.every((p) => !p.seriesPosts && !p.previous && !p.next));
});

test('单篇和空博客不会留下空白导航', () => {
  assert.deepEqual(withPostLinks([], options), []);
  const [only] = withPostLinks([{ title: '序', permalink: 'intro', series: '随笔' }], options);
  assert.ok(!only.previous && !only.next && !only.seriesPosts);
});

test('组图保留图片节点、图片链接和未闭合的普通段落', () => {
  const first = image('one');
  const second = { type: 'link', url: 'https://example.org/', children: [image('two')] };
  const tail = paragraph(text('[grid]'));
  const tree = root(
    paragraph(text('[grid]\n'), first),
    paragraph(second, text('\n[/grid]')),
    tail,
    paragraph(text('完整的句子'))
  );
  imageGrids()(tree, article);
  assert.equal(tree.children[0].data.hProperties.dataColumns, 2);
  assert.equal(tree.children[0].children[0].children[0], first);
  assert.equal(tree.children[0].children[1].children[0], second);
  assert.equal(tree.children[1], tail);
  assert.equal(tree.children[2].children[0].value, '完整的句子');
});

test('子目录只补一次，不改远程图片或其他栏目', () => {
  const sources = ['/media/a.webp', '/notes/media/b.webp', '//images.example.org/c.webp', './d.webp'];
  const tree = root(...sources.map((src) => ({ type: 'element', tagName: 'img', properties: { src }, children: [] })));
  const apply = publicImages('/notes/')();
  const urls = () => tree.children.map((node) => node.properties.src);
  apply(tree, { path: 'src/content/projects/notes.md' });
  assert.deepEqual(urls(), sources);
  apply(tree, article);
  apply(tree, article);
  assert.deepEqual(urls(), ['/notes/media/a.webp', ...sources.slice(1)]);
});

test('仓库卡关闭时保留链接，非法仓库名不能变成链接', () => {
  const repo = (name) => ({ type: 'element', tagName: 'github', properties: { repo: name }, children: [] });
  for (const on of [true, false]) {
    const tree = root(repo('owner/blog'), repo('owner/..'), repo('example.com/path?query'));
    repositoryLinks(on)()(tree, article);
    const link = on ? tree.children[0] : tree.children[0].children[0];
    assert.equal(link.properties.href, 'https://github.com/owner/blog');
    assert.deepEqual(
      tree.children.slice(1).map((node) => node.tagName),
      ['code', 'code']
    );
  }
});
