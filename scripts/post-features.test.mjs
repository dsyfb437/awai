import assert from 'node:assert/strict';
import test from 'node:test';
import buildConfig from '../vendor/integration/utils/configBuilder.ts';
import { guideLinks } from '../src/utils/guide-links.ts';
import { publishedContent } from '../src/utils/published-content.ts';
import { emailLinks } from '../src/utils/email-links.ts';
import { eligiblePosts, rankPosts } from '../src/utils/post-recommendations.ts';
import { listOrder, withPostLinks } from '../src/utils/post-navigation.ts';
import { indexWikiPosts, resolveWikiLinks } from '../src/utils/wiki-links.ts';
import { mermaidDiagrams } from '../src/utils/mermaid.ts';
import {
  wikiLinks,
  mdxTabs,
  codeGroups,
  imageGrids,
  articleResources,
  repositoryLinks,
} from '../src/utils/post-markup.ts';

const options = { showNavigation: true, showSeries: true };
const article = { path: 'src/content/posts/example.md' };
const paragraph = (...children) => ({ type: 'paragraph', children });
const text = (value) => ({ type: 'text', value });
const image = (alt) => ({ type: 'image', url: './' + alt + '.webp', alt });
const root = (...children) => ({ type: 'root', children });

test('构建前移除草稿的图片和 MDX 导入，保留本机预览、公开文章和口令文章', async () => {
  const loader = publishedContent({
    name: 'fixture',
    async load({ store }) {
      for (const [id, data] of [
        ['private', { draft: true }],
        ['public', { draft: false }],
        ['locked', { password: 'demo' }],
      ]) {
        store.set(id, { data, assetImports: [id + '.png'], deferredRender: true });
      }
    },
  });
  const store = new Map([['cached', { data: { draft: true }, assetImports: ['cached.png'] }]]);
  await loader.load({ store, watcher: {} });
  assert.deepEqual([...store.keys()], ['cached', 'private', 'public', 'locked']);
  await loader.load({ store });
  assert.deepEqual([...store.keys()], ['public', 'locked']);
  assert.deepEqual(
    [...store.values()].flatMap((entry) => entry.assetImports),
    ['public.png', 'locked.png']
  );
});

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

test('手册链接保留小节并跟随部署路径，普通文章的附件链接不变', () => {
  const link = (href) => ({ type: 'element', tagName: 'a', properties: { href }, children: [] });
  for (const [base, trailingSlash, target] of [
    ['/awai/', true, '/awai/guide/writing/#小节'],
    ['/', false, '/guide/writing#小节'],
  ]) {
    const tree = root(link('./writing.md#小节'), link('https://example.org/writing.md'), link('#当前'));
    const rewrite = guideLinks({ base, trailingSlash })();
    rewrite(tree, article);
    assert.equal(tree.children[0].properties.href, './writing.md#小节');
    rewrite(tree, { path: 'docs/guide/deployment.md' });
    assert.deepEqual(
      tree.children.map((item) => item.properties.href),
      [target, 'https://example.org/writing.md', '#当前']
    );
  }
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

test('仓库统计独立开关，保留手写简介且不在构建时联系 GitHub', () => {
  const card = (description) => ({
    type: 'element',
    tagName: 'github',
    properties: { repo: 'example/project', description },
    children: [],
  });
  for (const [enabled, stats] of [
    [false, true],
    [true, false],
    [true, true],
  ]) {
    const tree = root(card('作者简介'), card(''));
    repositoryLinks(enabled, stats)()(tree, article);
    const fields = tree.children.map((node) =>
      node.children[0].children?.find((child) => child.tagName === 'aw-repo-stats')
    );
    if (enabled && stats) {
      assert.equal(fields[0].properties.dataRepo, 'example/project');
      assert.equal(fields[0].properties.dataDescribed, '');
      assert.equal(fields[1].properties.dataDescribed, undefined);
      assert.equal(fields[1].properties.hidden, true);
    } else assert.deepEqual(fields, [undefined, undefined]);
  }
});

test('邮件链接编码保留中文主题、嵌套标签和无脚本提示，示例代码不变', () => {
  const make = (href, label) => ({
    type: 'element',
    tagName: 'a',
    properties: { href },
    children: [{ type: 'element', tagName: 'b', properties: {}, children: [text(label)] }],
  });
  const mail = 'mailto:user+blog@example.org?subject=来信%20A';
  const tree = root(
    make(mail, 'user+blog@example.org'),
    make(mail, '写信'),
    make('/about', '站内链接'),
    make('mailto:%FF', '无效地址'),
    { type: 'element', tagName: 'code', properties: {}, children: [text(mail)] }
  );
  emailLinks()(tree, article);
  const [visible, named, local, bad, code] = tree.children;
  assert.equal(visible.properties.href, undefined);
  assert.equal(Buffer.from(visible.properties['data-awai-mail'], 'base64').toString('utf8'), mail);
  assert.equal(visible.children[0].children[0].value, 'user+blog [at] example.org');
  assert.equal(named.children.at(-1).children[0].value, '（user+blog [at] example.org）');
  assert.equal(local.properties.href, '/about');
  assert.equal(bad.properties.href, 'mailto:%FF');
  assert.equal(code.children[0].value, mail);
  const doc = root(make(mail, '说明'));
  emailLinks()(doc, { path: 'docs/guide/page.md' });
  assert.equal(doc.children[0].properties.href, mail);
});

test('相关推荐优先同标签和相似标题，跳过草稿、加密文章及完全无关的新文章', () => {
  const now = Date.UTC(2026, 11, 14);
  const entry = (id, title, category, tags = [], days = 0) => ({
    id,
    title,
    category: category && { title: category },
    tags: tags.map((title) => ({ title })),
    publishDate: new Date(now - days * 86400000),
  });
  const current = entry('current', '使用 Astro 构建博客', '随笔', ['Web']);
  const pool = [
    current,
    entry('topic', '构建 ＡＳＴＲＯ 页面', '技术', ['web'], 900),
    entry('new', '去成都', '随笔'),
    entry('old', '去杭州', '随笔', [], 1000),
    entry('nothing', '钓鱼', '日常'),
    entry('title', 'Astro themes', '技术'),
    { ...current, id: 'draft', draft: true },
    { ...current, id: 'private', protection: { password: 'example' } },
  ];
  assert.deepEqual(
    eligiblePosts(pool, current).map((x) => x.id),
    ['topic', 'new', 'old', 'nothing', 'title']
  );
  const smart = rankPosts(pool, current, 10, 'smart', now).map((x) => x.id);
  assert.equal(smart[0], 'topic');
  assert.ok(smart.includes('title'));
  assert.ok(smart.indexOf('new') < smart.indexOf('old'));
  assert.deepEqual([...smart].sort(), ['new', 'old', 'title', 'topic']);
  assert.deepEqual(
    rankPosts(pool, current, 10, 'taxonomy', now).map((x) => x.id),
    ['new', 'old']
  );
  assert.deepEqual(rankPosts(pool, current, 0, 'smart', now), []);
  assert.deepEqual(rankPosts([entry('abc', '完全无关', '未分类')], current, 3, 'smart', now), []);
});

test('首页选项有默认值，拒绝模糊布尔值、非法布局和无效数量', () => {
  const config = (blog) => buildConfig({ apps: { blog } }).APP_BLOG;
  const defaults = config({});
  assert.equal(defaults.randomPostsCount, 0);
  assert.equal(defaults.list.mobileLayout, 'inherit');
  assert.equal(defaults.list.allowLayoutSwitch, false);
  assert.equal(defaults.post.githubCardStats, false);
  assert.equal(defaults.post.emailProtection, false);
  for (const option of [
    { layout: 'mixed' },
    { mobileLayout: 'any' },
    { coverPosition: 'side' },
    { descriptionLines: -1 },
    { tagCount: 1.5 },
    { showCovers: 'true' },
  ]) {
    assert.throws(() => config({ list: option }), /apps.blog.list/);
  }
  assert.throws(() => config({ randomPostsCount: -1 }), /randomPostsCount/);
  assert.throws(() => config({ relatedPostsMode: 'time' }), /relatedPostsMode/);
  assert.throws(() => config({ post: { emailProtection: 'false' } }), /emailProtection/);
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

test('旧站可沿用默认写作扩展，开关类型和用户名配置有误时拒绝构建', () => {
  const post = (overrides) => buildConfig({ apps: { blog: { post: overrides } } }).APP_BLOG.post;
  const defaults = post({});
  for (const key of ['wikiLinks', 'postCards', 'mermaid', 'mdxComponents']) {
    assert.equal(defaults[key], true);
    assert.equal(post({ [key]: false })[key], false);
    assert.throws(
      () => post({ [key]: 'false' }),
      (error) => error.message.includes('apps.blog.post.' + key)
    );
  }
  assert.equal(defaults.githubUser, '');
  assert.equal(post({ githubUser: 'example-user' }).githubUser, 'example-user');
  assert.throws(() => post({ githubUser: '../x' }), /githubUser/);
});

test('Wiki 链接用发布集合解析，优先 slug，重名、草稿和路径越界不生成链接', () => {
  const post = { id: 'hello', sourcePath: 'books/diary.md', title: '台灯', publishDate: new Date('2026-11-21') };
  const sameName = { ...post, id: 'other', sourcePath: 'other/diary.mdx', title: '扉页' };
  const find = indexWikiPosts([
    post,
    sameName,
    { ...post, id: 'hidden', sourcePath: 'hidden.md', title: '草稿', draft: true },
  ]);
  for (const name of ['hello', '台灯', 'books/diary.md', '/posts/books/diary', './books/diary'])
    assert.equal(find(name), post);
  for (const name of ['../hello', 'diary', 'hidden', '草稿', 'https://example.org', 'javascript:hello', ''])
    assert.equal(find(name), undefined);
  const collision = { ...sameName, id: 'books/diary' };
  assert.equal(indexWikiPosts([post, collision])('books/diary'), collision);
  assert.equal(indexWikiPosts([post, { ...sameName, title: '台灯' }])('台灯'), undefined);
});

function renderRef(value, settings) {
  const tree = root(paragraph(text(value)));
  wikiLinks()(tree, article);
  const marked = tree.children[0].children.find((child) => child.data?.hName === 'aw-ref');
  if (!marked) return value;
  const encoded = marked.data.hProperties['data-wiki'];
  return resolveWikiLinks('<aw-ref data-wiki="' + encoded + '">label</aw-ref>', settings);
}

test('Wiki 小节、独立卡片、别名、封面和加密目标分别处理', () => {
  const target = {
    id: 'memo',
    sourcePath: 'notes/memo.md',
    title: '六月 & 七月',
    publishDate: new Date('2025-01-01'),
    excerpt: '文章摘要',
    image: { src: '/base/img.jpg' },
    imageFallbacks: ['https://covers.example.org/other.jpg'],
    category: { title: '旅行' },
    tags: [{ title: '海边' }],
  };
  const sealed = {
    ...target,
    id: 'locked',
    sourcePath: 'locked.md',
    title: '日记',
    protection: { password: 'secret' },
  };
  const options = { find: indexWikiPosts([target, sealed]), url: (post) => '/base/log/' + post.id + '/', cards: true };
  const card = renderRef('[[notes/memo|memo]]', options);
  for (const part of ['post-reference', '/base/log/memo/', '六月', '文章摘要', '/base/img.jpg', '旅行', '#海边'])
    assert.ok(card.includes(part), part);
  assert.match(card, /data-cover-fallbacks="https:\/\/covers\.example\.org\/other\.jpg"/);
  assert.match(renderRef('[[memo|那年夏天]]', options), /<strong>那年夏天<\/strong>/);
  assert.equal(renderRef('[[memo|引用]]', { ...options, cards: false }), '<a href="/base/log/memo/">引用</a>');
  assert.equal(renderRef('在[[memo#Day 1|第一天]]', options), '<a href="/base/log/memo/#day-1">第一天</a>');
  assert.equal(renderRef('[[#行程]]', options), '<a href="#行程">行程</a>');
  assert.equal(renderRef('[[missing|无此文]]', options), '无此文');
  assert.equal(renderRef('![[memo]]', options), '![[memo]]');
  assert.doesNotMatch(renderRef('[[locked]]', options), /文章摘要|img\.jpg|covers\.example|secret/);
  assert.doesNotMatch(renderRef('[[memo|<script>]]', options), /<script>/);
  assert.equal(renderRef('[[memo|别名]]', { ...options, url: () => 'javascript:alert(1)' }), '别名');
});

test('Wiki 链接不接管普通链接、代码、转义文本和文档示例', () => {
  const tree = root(
    paragraph(
      text('见 [[a]] 及 [[b]]。'),
      { type: 'link', url: '/ok', children: [text('[[a]]')] },
      { type: 'inlineCode', value: '[[b]]' }
    )
  );
  const outside = structuredClone(tree);
  wikiLinks()(outside, { path: 'docs/guide/extensions.md' });
  assert.deepEqual(outside, tree);
  wikiLinks()(tree, article);
  const items = tree.children[0].children;
  assert.equal(items.filter((x) => x.data?.hName === 'aw-ref').length, 2);
  assert.equal(items.at(-2).children[0].value, '[[a]]');
  assert.equal(items.at(-1).value, '[[b]]');
  const escaped = root(paragraph({ ...text('[[a]]'), position: { start: { offset: 0 }, end: { offset: 6 } } }));
  wikiLinks()(escaped, { ...article, value: '\\[[a]]' });
  assert.equal(escaped.children[0].children[0].type, 'text');
});

test('HTML 手写链接和代码内部不嵌套 Wiki 链接，闭合后照常解析', () => {
  const html = (value) => ({ type: 'html', value });
  const tree = root(
    paragraph(
      html('<a href="/old">'),
      { type: 'strong', children: [text('[[inside]]')] },
      html('</a>'),
      html('<code>'),
      text('[[code]]'),
      html('</code>'),
      text('读 [[outside]]')
    )
  );
  wikiLinks()(tree, article);
  const items = tree.children[0].children;
  assert.equal(items[1].children[0].value, '[[inside]]');
  assert.equal(items[4].value, '[[code]]');
  assert.equal(items.at(-1).data.hName, 'aw-ref');
});

test('只移除兼容入口 TabGroup 的旧 client:load 指令', () => {
  const group = (name) => ({
    type: 'mdxJsxFlowElement',
    name,
    attributes: [
      { type: 'mdxJsxAttribute', name: 'labels' },
      { type: 'mdxJsxAttribute', name: 'client:load' },
    ],
    children: [],
  });
  const declaration = {
    type: 'ImportDeclaration',
    source: { value: '@/components/firefly-mdx' },
    specifiers: [
      { type: 'ImportSpecifier', imported: { type: 'Identifier', name: 'TabGroup' }, local: { name: 'Tabs' } },
    ],
  };
  const tree = root({ type: 'mdxjsEsm', data: { estree: { body: [declaration] } } }, group('Tabs'), group('TabGroup'));
  mdxTabs()(tree, article);
  assert.deepEqual(
    tree.children[1].attributes.map((a) => a.name),
    ['labels']
  );
  assert.equal(tree.children[2].attributes.length, 2);
});

test('Mermaid 构建时生成两套可独立显示的 SVG，语法错误保留原始代码', async (t) => {
  const ok = { type: 'code', lang: 'mermaid', value: 'flowchart LR\n  accTitle: 这是一张图\n  A[草稿] --> B[发布]' };
  const invalid = { type: 'code', lang: 'mermaid', value: 'PRIVATE_MARKER_INVALID' };
  const tree = root(ok, invalid, { ...ok, lang: 'js' });
  const warn = t.mock.method(console, 'warn', () => {});
  await mermaidDiagrams()(tree, { ...article, basename: 'hello.mdx' });
  const figure = tree.children[0].data;
  assert.equal(figure.hName, 'figure');
  assert.equal(figure.hChildren.length, 2);
  const images = figure.hChildren.map((span) => span.children[0].properties);
  assert.notEqual(images[0].src, images[1].src);
  for (const img of images) {
    assert.equal(img.alt, '这是一张图');
    assert.match(img.src, /^data:image\/svg\+xml;base64,/);
    assert.match(Buffer.from(img.src.split(',')[1], 'base64').toString('utf8'), /<svg\b[^>]*viewBox=/);
  }
  assert.equal(tree.children[1], invalid);
  assert.equal(tree.children[2].type, 'code');
  assert.equal(warn.mock.callCount(), 1);
  assert.ok(!String(warn.mock.calls[0].arguments).includes('PRIVATE_MARKER_INVALID'));
});
