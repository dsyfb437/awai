import assert from 'node:assert/strict';
import test from 'node:test';
import integration from '../vendor/integration/index.ts';
import buildConfig from '../vendor/integration/utils/configBuilder.ts';
import { guideLinks } from '../src/utils/guide-links.ts';
import { publishedContent } from '../src/utils/published-content.ts';
import { emailLinks } from '../src/utils/email-links.ts';
import { eligiblePosts, rankPosts } from '../src/utils/post-recommendations.ts';
import { reverseLinks } from '../src/utils/references.ts';
import { seriesCatalog, topicSlug } from '../src/utils/series.ts';
import { listOrder, withPostLinks } from '../src/utils/post-navigation.ts';
import { indexWikiPosts, resolveWikiLinks } from '../src/utils/wiki-links.ts';
import { mermaidDiagrams, diagramPlugin } from '../src/utils/mermaid.ts';
import { resolveServices } from '../src/utils/comment-services.ts';
import { countView } from '../src/utils/view-counter.ts';
import { pageGlyphs, fontAssets } from '../src/utils/local-fonts.ts';
import { fileURLToPath } from 'node:url';
import {
  wikiLinks,
  mdxTabs,
  codeGroups,
  imageGrids,
  articleResources,
  articleReferences,
  repositoryLinks,
} from '../src/utils/post-markup.ts';

test('引用来自已渲染的正文，忽略代码、草稿和口令内容', () => {
  const meta = {};
  const ref = (name) => ({
    type: 'element',
    tagName: 'aw-ref',
    properties: { dataWiki: 'i' + Buffer.from(name).toString('base64url') },
    children: [],
  });
  const anchor = (href) => ({ type: 'element', tagName: 'a', properties: { href }, children: [] });
  const tree = root(anchor('../east/'), anchor('#section'), ref('west#part|side'), {
    type: 'element',
    tagName: 'code',
    properties: {},
    children: [anchor('../code'), ref('code')],
  });
  const collect = (frontmatter) => articleReferences()(tree, { ...article, data: { astro: { frontmatter } } });
  collect(meta);
  assert.deepEqual(meta.awaiReferences, { links: ['../east/'], wiki: ['west'] });
  for (const hidden of [{ password: 'x' }, { draft: true }]) {
    collect(hidden);
    assert.equal(hidden.awaiReferences, undefined);
  }
});
test('站内引用按目标去重，尊重子目录、自定义地址和可见性', () => {
  const post = (id, attrs = {}) => ({ id, title: id, permalink: 'notes/2024/' + id, ...attrs });
  const url = (p) => new URL('https://blog.test/base/' + p.permalink + '/');
  const source = post('from', {
    outgoing: {
      links: [
        '../to/?q=a#top',
        'https://blog.test/base/notes/2024/to',
        '../from',
        'https://other.test/base/notes/2024/foo/',
        '/notes/2024/foo',
        '../locked/',
      ],
      wiki: ['to', 'bar', 'locked', 'draft', 'from'],
    },
  });
  const hidden = { outgoing: { links: [], wiki: ['foo'] } };
  const list = [
    source,
    post('to'),
    post('foo'),
    post('bar'),
    post('draft', { ...hidden, draft: true }),
    post('locked', { ...hidden, protection: { password: 'x' } }),
  ];
  const refs = reverseLinks(list, url);
  assert.deepEqual([...refs.keys()].sort(), ['bar', 'to']);
  for (const links of refs.values()) assert.deepEqual(links, [{ title: 'from', permalink: source.permalink }]);
});
test('系列按顺序排列，公开元数据保持一致，分类和标签地址可区分同音、符号和大小写', () => {
  const row = {
    title: '旅途',
    publishDate: new Date('2025-01-01'),
    series: '旅行',
    seriesSlug: 'travel',
    seriesDescription: '短途',
    seriesOrder: 2,
  };
  const catalog = seriesCatalog([
    row,
    { series: '旅行', seriesOrder: 1 },
    { ...row, seriesSlug: 'other', draft: true },
    { ...row, seriesSlug: 'hidden', protection: {} },
  ]);
  const group = catalog.get('旅行');
  assert.equal(group.slug, 'travel');
  assert.deepEqual(
    group.posts.map((p) => p.seriesOrder),
    [1, 2]
  );
  assert.throws(() => seriesCatalog([row, { ...row, series: '其他' }]), /地址重复/);
  assert.throws(() => seriesCatalog([row, { ...row, seriesDescription: '远行' }]), /不一致/);
  const names = ['C', 'C++', 'C#', 'c', '海', '亥', '🍵', 'tea'];
  assert.equal(new Set(names.map(topicSlug)).size, names.length);
  assert.equal(topicSlug('tea'), 'tea');
  for (const name of names) assert.match(topicSlug(name), /^[a-z\d_-]+$/);
  assert.throws(() => buildConfig({ apps: { blog: { feed: { topics: 'false' } } } }), /topics/);
});

const options = { showNavigation: true, showSeries: true };
const article = { path: 'src/content/posts/example.md' };
const paragraph = (...children) => ({ type: 'paragraph', children });
const text = (value) => ({ type: 'text', value });
const image = (alt) => ({ type: 'image', url: './' + alt + '.webp', alt });
const root = (...children) => ({ type: 'root', children });

test('配置监听使用原生路径，保留 Windows 盘符、空格和井号', async () => {
  const root = new URL('../示例%20%231/', import.meta.url);
  const expected = fileURLToPath(new URL('site/config.yaml', root));
  for (const config of ['site/config.yaml', expected]) {
    const plugin = integration({ config, settings: buildConfig({}) });
    const watched = [];
    await plugin.hooks['astro:config:setup']({
      config: { root, image: { endpoint: { route: '/_image' } } },
      logger: { fork: () => ({ info: () => undefined }) },
      updateConfig: () => undefined,
      addWatchFile: (file) => watched.push(file instanceof URL ? fileURLToPath(file) : file),
    });
    assert.deepEqual(watched, [expected]);
  }
});

test('文章新增开关、提示块样式和字体输入在构建前校验', () => {
  const config = buildConfig({});
  for (const key of [
    'plantuml',
    'diagramControls',
    'sharePoster',
    'codeLanguageIcons',
    'pythonAdmonitions',
    'showBacklinks',
    'showProject',
  ]) {
    assert.equal(config.APP_BLOG.post[key], true);
    assert.equal(buildConfig({ apps: { blog: { post: { [key]: false } } } }).APP_BLOG.post[key], false);
    assert.throws(() => buildConfig({ apps: { blog: { post: { [key]: 'false' } } } }), new RegExp(key));
  }
  for (const name of ['github', 'obsidian', 'vitepress', 'docusaurus'])
    assert.equal(buildConfig({ apps: { blog: { post: { calloutTheme: name } } } }).APP_BLOG.post.calloutTheme, name);
  assert.throws(() => buildConfig({ apps: { blog: { post: { calloutTheme: 'other' } } } }), /calloutTheme/);
  for (const body of ['../../unused.ttf', 'https://site.test/file.woff', '<style>', 'bad.txt', 'inherit', true]) {
    assert.throws(() => buildConfig({ ui: { fonts: { body } } }), /ui.fonts.body/);
  }
  assert.throws(() => buildConfig({ ui: { fonts: { subset: 'false' } } }), /ui.fonts.subset/);
  assert.equal(buildConfig({ ui: { fonts: { heading: '标题字.woff2' } } }).UI.fonts.body, 'inter');
});

test('PlantUML 在本地生成明暗两份静态图，外部文件指令回退，日志不含正文', async (t) => {
  const warn = t.mock.method(console, 'warn', () => {});
  const sequence = {
    type: 'code',
    lang: 'plantuml',
    meta: 'title="阅读器"',
    value: '@startuml\n阅读器 -> 博客 : 请求\n@enduml',
  };
  const second = { type: 'code', lang: 'puml', value: 'class Reader\nclass Article\nReader --> Article' };
  const invalid = { type: 'code', lang: 'puml', value: '!include PRIVATE_FILE\nA -> B: hi' };
  const other = { type: 'code', lang: 'mermaid', value: 'graph TD; A --> B' };
  const tree = root(sequence, other, second, invalid);
  const compile = diagramPlugin({ plantuml: true, mermaid: false })();
  await compile(tree, { ...article, basename: 'post.md' });
  for (const i of [0, 2]) {
    const { hName, hChildren, hProperties } = tree.children[i].data;
    assert.equal(hName, 'figure');
    assert.equal(hProperties['data-diagram'], 'plantuml');
    assert.equal(hChildren.length, 2);
    const sources = hChildren.map((item) => item.children[0].properties.src);
    assert.notEqual(sources[0], sources[1]);
    const decoded = Buffer.from(sources[0].split(',')[1], 'base64').toString();
    assert.match(decoded, /^<svg\b/);
    assert.doesNotMatch(decoded, /<script|<foreignObject|(?:href|src)=/i);
  }
  assert.equal(tree.children[0].data.hChildren[0].children[0].properties.alt, '阅读器');
  assert.equal(tree.children[2].data.hProperties.id, 'aw-plantuml-2');
  assert.equal(tree.children[1], other);
  assert.equal(tree.children[3], invalid);
  assert.equal(warn.mock.callCount(), 1);
  assert.ok(!JSON.stringify(warn.mock.calls).includes('PRIVATE_FILE'));
  const disabled = root(sequence);
  await diagramPlugin({ mermaid: true, plantuml: false })()(disabled, article);
  await compile(disabled, { path: 'docs/guide/extensions.md' });
  assert.equal(disabled.children[0], sequence);
});

test('评论顺序去重，跳过空配置，阅读量只启用一项', () => {
  const config = {
    twikoo: { envId: '  ' },
    giscus: { repo: 'owner/name', repoId: '', category: 'all', categoryId: '2' },
    waline: { serverURL: 'https://comments.example.org/' },
    artalk: { server: 'https://example.org/comments', site: 'Notes' },
    disqus: { shortname: 'my-notes' },
  };
  const order = ['giscus', 'waline', 'artalk', 'twikoo', 'waline', 'disqus'];
  const { services, views } = resolveServices(order, config, 'auto');
  assert.deepEqual(services, ['waline', 'artalk', 'disqus']);
  assert.equal(views.kind, 'waline');
  assert.equal(resolveServices(order, config, 'artalk').views.site, 'Notes');
  assert.equal(resolveServices(['disqus'], config, 'auto').views, undefined);
  assert.equal(resolveServices(['waline'], config, 'artalk').views, undefined);
  assert.equal(resolveServices(order, config, 'none').views, undefined);
  config.twikoo.envId = 'cloudbase';
  assert.equal(resolveServices(['twikoo', 'waline'], config, 'auto').views.server, 'cloudbase');
  config.disqus.shortname = 'site.invalid/a';
  assert.throws(() => resolveServices(order, config, 'auto'), /shortname/);
  config.waline.serverURL = '/bad';
  assert.throws(() => resolveServices(['waline'], config, 'auto'), /waline/);
  assert.throws(() => resolveServices(['bad'], config, 'auto'), /commentOrder/);
});

test('Twikoo、Waline 和 Artalk 保留部署子路径，阅读量无效时不显示数字', async (t) => {
  const requests = [];
  const replies = [
    { result: { time: 0 } },
    { errno: 0, data: [{ time: 17 }] },
    { pv: 4 },
    { errno: 1, data: [{ time: 123 }] },
    { time: '5' },
    { pv: -1 },
  ];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    requests.push([url, JSON.parse(options.body)]);
    return Response.json(replies.shift());
  });
  const server = 'https://example.org/comments';
  const path = '/notes/posts/test';
  const controller = new AbortController();
  const run = (kind) =>
    countView({ kind, server, site: 'Notes' }, path, 'https://example.org' + path, 'Title', 'en', controller.signal);
  assert.equal(await run('twikoo'), 0);
  assert.equal(await run('waline'), 17);
  assert.equal(await run('artalk'), 4);
  assert.equal(requests[0][1].event, 'COUNTER_GET');
  assert.deepEqual(requests[1], [server + '/api/article?lang=en', { path, type: 'time', action: 'inc' }]);
  assert.deepEqual(requests[2], [
    server + '/api/v2/pages/pv',
    { page_key: path, page_title: 'Title', site_name: 'Notes' },
  ]);
  for (const type of ['waline', 'twikoo', 'artalk']) assert.equal(await run(type), undefined);
});

test('自托管字体取公开页面用字，跳过脚本、样式和密文', async () => {
  const chars = new Set();
  pageGlyphs(
    '<style>.a{content:"秘"}</style><script>const msg="藏"</script><h1>星</h1><img alt="海"/><template>密</template><div data-cipher="文"></div>',
    chars
  );
  assert.deepEqual([...chars], ['星', '海']);
  const profile = new URL('../src/assets/', import.meta.url);
  const body = 'inter-latin-wght-normal.woff2';
  const assets = await fontAssets(fileURLToPath(profile), { body, heading: body, subset: true });
  assert.equal(assets.size, 2);
  assert.match(assets.get('fonts.css').data.toString(), /Awai heading/);
});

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
