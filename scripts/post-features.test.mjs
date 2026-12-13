import assert from 'node:assert/strict';
import test from 'node:test';
import { listOrder, withPostLinks } from '../src/utils/post-navigation.ts';
import { codeGroups, imageGrids, articleResources, repositoryLinks } from '../src/utils/post-markup.ts';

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
  const apply = articleResources({ base: '/notes/' })();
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

test('外链不改本站和锚点，图片策略只匹配列出的域名', () => {
  const tag = (tagName, properties) => ({ type: 'element', tagName, properties, children: [] });
  const group = root(
    tag('a', { href: 'https://outside.example/README', rel: ['ugc'] }),
    tag('a', { href: 'https://example.org/about/' }),
    tag('a', { href: '#section' }),
    tag('a', { href: 'mailto:someone@example.org' }),
    tag('a', { href: '//cdn.example.org', target: '_self' }),
    tag('img', { src: 'https://a.img.example.org/post.png' }),
    tag('img', { src: 'https://img.example.org/post.png' }),
    tag('img', { src: 'https://badimg.example.org/post.png' }),
    tag('img', { src: 'https://cd.example.net/b.png', referrerPolicy: 'origin' }),
    tag('img', { src: '//cd.example.net/p.png' })
  );
  articleResources({
    site: 'https://example.org',
    externalLinksNewTab: true,
    noReferrerDomains: ['*.img.example.org', 'cd.example.net'],
  })()(group, article);
  const props = group.children.map((n) => n.properties);
  assert.deepEqual(
    props.slice(0, 5).map((p) => p.target),
    ['_blank', undefined, undefined, undefined, '_self']
  );
  assert.deepEqual(props[0].rel, ['ugc', 'noopener', 'noreferrer']);
  assert.deepEqual(
    props.slice(5).map((p) => p.referrerPolicy),
    ['no-referrer', undefined, undefined, 'origin', 'no-referrer']
  );
});

test('代码组可切换或平铺，保留代码节点，标签不能吞掉正文', () => {
  const first = { type: 'code', lang: 'sh', value: 'npm run dev', meta: 'title="dev"' };
  const second = { type: 'code', lang: 'sh', value: 'pnpm dev' };
  const head = paragraph(text('::: code-group labels=[npm, pnpm]'));
  const end = paragraph(text(':::'));
  for (const tabs of [true, false]) {
    const group = root(head, first, second, end, head, first, second, end);
    codeGroups(tabs)()(group, article);
    assert.equal(group.children.length, 2);
    const node = group.children[0];
    assert.equal(node.data.hName, tabs ? 'aw-code-group' : 'div');
    assert.deepEqual(node.children[0].children[1], tabs ? { ...first, meta: 'title="dev" nobadge' } : first);
    assert.deepEqual(node.children[1].children[1], tabs ? { ...second, meta: 'nobadge' } : second);
    assert.equal(first.meta, 'title="dev"');
    assert.equal(node.children[1].children[0].children[0].children[0].value, 'pnpm');
  }
  for (const contents of [
    [head, first, end],
    [head, first, paragraph(text('正文')), end],
    [head, first, second],
    [paragraph(text('::: code-group labels=[, pnpm]')), first, second, end],
  ]) {
    const tree = root(...contents);
    codeGroups(true)()(tree, article);
    assert.deepEqual(tree.children, contents);
  }
  const outside = root(head, first, second, end);
  codeGroups(true)()(outside, { path: 'docs/guide/writing.md' });
  assert.equal(outside.children[0], head);
});
