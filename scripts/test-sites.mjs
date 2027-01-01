// End-to-end release fixtures. Never run the wizard or updater in the checkout itself.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { load, dump } from 'js-yaml';
import { sectionNames } from '../vendor/integration/utils/presets.ts';
import { topicSlug } from '../src/utils/series.ts';
import { appearanceYaml } from '../src/utils/appearance.ts';
import { migrate } from './migrate.mjs';
import { makeSource } from './migration/fixtures.mjs';

const root = process.cwd();
const previous = process.argv[2] && resolve(process.argv[2]);
const read = (dir, file) => readFileSync(join(dir, file), 'utf8');
const json = (dir, file) => JSON.parse(read(dir, file));
const write = (dir, file, content) => writeFileSync(join(dir, file), content);
const entryPaths = [
  'src',
  'site',
  'vendor',
  'licenses',
  'scripts',
  'docs',
  'public',
  'package.json',
  'package-lock.json',
  'tsconfig.json',
  'astro.config.ts',
  'eslint.config.js',
  '.prettierignore',
  '.prettierrc.mjs',
  'LICENSE.md',
];
const scratch = mkdtempSync(join(tmpdir(), 'Awai release '));
function copySite(source, name) {
  const dir = join(scratch, name);
  mkdirSync(dir);
  for (const key of entryPaths) cpSync(join(source, key), join(dir, key), { recursive: true });
  symlinkSync(join(root, 'node_modules'), join(dir, 'node_modules'), process.platform === 'win32' ? 'junction' : 'dir');
  return dir;
}
function files(dir, base = '') {
  const result = new Map();
  for (const file of readdirSync(join(dir, base), { withFileTypes: true })) {
    if (!base && ['.git', 'node_modules', '.astro', 'dist'].includes(file.name)) continue;
    const name = base + file.name;
    if (file.isDirectory()) {
      for (const [entry, bytes] of files(dir, name + '/')) result.set(entry, bytes);
    } else if (file.isFile()) result.set(name, readFileSync(join(dir, name)));
  }
  return result;
}
function hashes(dir) {
  return new Map([...files(dir)].map(([name, data]) => [name, createHash('sha256').update(data).digest('hex')]));
}
function run(dir, ...args) {
  try {
    return execFileSync(process.execPath, args, {
      cwd: dir,
      env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', TZ: 'UTC' },
      encoding: 'utf8',
      maxBuffer: 8 * 1024 * 1024,
      stdio: 'pipe',
    });
  } catch (error) {
    console.error(error.stdout?.slice(-2500), error.stderr?.slice(-2500));
    throw error;
  }
}
function build(dir) {
  const output = run(dir, 'scripts/doctor.mjs', '--production');
  assert.doesNotMatch(output, /Error while highlighting code block using language "(?:md|markdown)"/);
  console.log(output.split('\n').find((x) => x.includes('[awai-doctor]')) ?? 'Ready');
  return join(dir, 'dist');
}
const count = (dist) =>
  Object.values(json(dist, 'pagefind/pagefind-entry.json').languages).reduce((sum, entry) => sum + entry.page_count, 0);
const article = '---\ntitle: 清晨的车站\npublished: 2026-01-01T00:30:00+08:00\n---\n\n旅途从这里开始。\n';
const story = 'src/content/posts/first-note.md';

function useTwikoo(dir) {
  const file = 'site/services.ts';
  write(dir, file, read(dir, file).replace("envId: ''", "envId: 'https://comments.example.org'"));
}

function twikooOptions(html) {
  const attributes = html.match(/<firefly-twikoo\b[^>]*\bdata-config="([^"]+)"/)?.[1];
  assert.ok(attributes, 'Missing Twikoo configuration');
  return JSON.parse(attributes.replaceAll('&quot;', '"'));
}

async function checkLanguages() {
  const dir = copySite(root, '译文');
  const file = 'site/config.yaml';
  const config = load(read(dir, file));
  Object.assign(config.site, {
    name: 'Window',
    site: 'https://journal.awai.cn',
    base: '/notes/',
    preset: 'minimal',
    sections: [],
    trailingSlash: false,
  });
  config.i18n = { language: 'zh-CN', textDirection: 'ltr', locales: ['en', 'ja', 'zh-TW'] };
  config.apps.blog.post.permalink = '/writing/%year%/%slug%';
  write(dir, file, dump(config));
  useTwikoo(dir);
  const services = 'site/services.ts';
  write(
    dir,
    services,
    read(dir, services)
      .replace("repo: ''", "repo: 'owner/comments'")
      .replace("repoId: ''", "repoId: 'R_test'")
      .replace("category: ''", "category: 'Comments'")
      .replace("categoryId: ''", "categoryId: 'DIC_test'")
      .replace("serverURL: ''", "serverURL: 'https://waline.example.org'")
      .replace("server: ''", "server: 'https://artalk.example.org'")
      .replace("shortname: ''", "shortname: 'example-comments'")
  );
  const commentHints = {
    'zh-CN': '写点什么吧…',
    en: 'Write a comment…',
    'ja-JP': 'コメントを書く…',
    'zh-TW': '寫點什麼吧…',
  };
  write(dir, 'public/home.svg', '<svg xmlns="http://www.w3.org/2000/svg" />');
  write(dir, 'public/night.svg', '<svg xmlns="http://www.w3.org/2000/svg" />');
  const entries = [
    ['', 'chuan', 2024, '下一班车'],
    ['en', 'crossing', 2025, 'Over the bridge'],
    ['ja', 'kawa', 2026, '川の向こう'],
    ['zh-TW', 'bus', 2025, '下一班車'],
  ];
  for (const [tag, slug, year, title] of entries) {
    write(
      dir,
      'site/home' + (tag ? '.' + tag : '') + '.md',
      '---\n' +
        dump({
          title: 'Home ' + slug,
          featured: [slug, 'extra'],
          ...(tag === 'zh-TW' && { opening: 'split' }),
          ...(tag === 'en' && {
            illustration: '/home.svg',
            illustrationDark: '/night.svg',
            illustrationAlt: 'At the river',
          }),
          ...(tag === 'ja' && {
            illustration: 'shoreline',
            subtitle: 'かわ',
            links: [{ text: '記録', href: '/archive/' }],
          }),
        }) +
        '---\n\n' +
        title +
        '\n'
    );
    const posts = join(dir, 'src/content', tag ? 'locales/' + tag : '', 'posts');
    mkdirSync(posts, { recursive: true });
    for (const [id, key, draft] of [
      [slug, 'river', false],
      ['extra', 'second', !!tag],
    ]) {
      const head = dump({
        title: draft ? 'Hidden draft 4821' : title,
        slug: id,
        translationKey: key,
        series: title,
        seriesSlug: 'river-notes',
        tags: ['boat', 'C#', 'C++'],
        published: year + '-08-01',
        draft,
      });
      write(posts, id + '.md', '---\n' + head + '---\n\n' + (draft ? 'Private text 3951' : title) + '\n');
    }
  }
  const dist = build(dir);
  for (const [tag, slug, year, title] of entries) {
    const edition = join(dist, tag);
    const html = read(edition, 'writing/' + year + '/' + slug + '/index.html');
    assert.ok(html.includes(title));
    const base = ['/notes', tag].filter(Boolean).join('/');
    const landing = read(edition, 'index.html');
    assert.ok(landing.includes('Home ' + slug) && landing.includes('data-featured'));
    assert.equal(landing.includes('class="showcase-opening"'), tag !== '');
    if (tag === 'zh-TW') {
      assert.match(landing, /data-art="none"/);
      assert.match(landing, /class="ripple"/);
      assert.doesNotMatch(landing, /class="shoreline"/);
    }
    if (tag === 'ja') {
      assert.match(landing, /class="shoreline"/);
      assert.ok(
        landing.includes('かわ') && landing.includes('川の向こう') && landing.includes('href="/notes/ja/archive"')
      );
    }
    if (tag === 'en') {
      assert.ok(landing.includes('alt="At the river"'));
      for (const img of ['home.svg', 'night.svg']) assert.ok(landing.includes('src="' + base + '/' + img + '"'), img);
    }
    const series = read(edition, 'series/river-notes/index.html');
    assert.ok(series.includes(title));
    for (const [folder] of entries)
      assert.ok(
        series.includes(
          'href="https://journal.awai.cn' + ['/notes', folder, 'series/river-notes'].filter(Boolean).join('/') + '"'
        )
      );
    for (const topic of ['boat', 'C#', 'C++'])
      for (const format of ['rss', 'atom']) {
        const file = 'feeds/tag/' + topicSlug(topic) + '/' + format + '.xml';
        const xml = read(edition, file);
        assert.ok(xml.includes('https://journal.awai.cn' + base + '/' + file));
        assert.ok(xml.includes('https://journal.awai.cn' + base + '/writing/' + year + '/' + slug));
        assert.ok(xml.includes(title) && xml.includes('?tag=' + encodeURIComponent(topic)));
        assert.ok(read(edition, 'tags/index.html').includes('href="' + base + '/' + file + '"'));
      }
    const options = twikooOptions(html);
    const lang = tag === 'ja' ? 'ja-JP' : tag || 'zh-CN';
    assert.equal(options.lang, lang);
    assert.equal(options.placeholder, commentHints[lang]);
    const language = tag || 'zh-CN';
    const menu = html.match(/<details\b[^>]*data-languages\b[\s\S]*?<\/details>/)?.[0];
    assert.ok(menu?.includes('tabler:language') && menu.includes('tabler:check'));
    const selected = menu.match(/<span\b[^>]*aria-current="true"[^>]*>/g);
    assert.equal(selected?.length, 1);
    assert.ok(selected[0].includes('lang="' + language + '"'));
    assert.equal((menu.match(/data-aw-locale\b/g) ?? []).length, 3);
    assert.ok(!menu.includes('hreflang="' + language + '"') && !menu.includes('<small'));
    assert.equal((html.match(/data-comment-tab=/g) ?? []).length, 5);
    assert.ok(html.match(/<giscus-widget\b[^>]+>/)?.[0].includes('lang="' + language + '"'));
    const providers = [...html.matchAll(/<aw-extra-comments\b[^>]+>/g)].map(([element]) =>
      JSON.parse(element.match(/data-options="([^"]+)"/)[1].replaceAll('&quot;', '"'))
    );
    assert.equal(providers.find((config) => config.serverURL)?.lang, tag === 'en' ? 'en-US' : lang);
    assert.equal(providers.find((config) => config.server)?.locale, language);
    for (const [locale, name, date] of entries) {
      const route = ['/notes', locale, 'writing', date, name].filter(Boolean).join('/');
      assert.ok(html.includes('href="https://journal.awai.cn' + route + '"'), route);
    }
    assert.ok(read(edition, 'rss.xml').includes(title));
    assert.equal(json(edition, 'api/allPostMeta.json').length, tag ? 1 : 2);
    assert.ok(count(edition) > 0);
  }
  const unpaired = read(dist, 'writing/2024/extra/index.html');
  assert.ok(!unpaired.includes('hreflang="x-default"'));
  assert.ok(unpaired.includes('href="/notes/en"'));
  if (process.env.AWAI_TEST_COMMENTS === '1') {
    const { checkCommentTabs } = await import('./test-comment-tabs.mjs');
    await checkCommentTabs(dist);
  }
  assert.equal((unpaired.match(/<small\b[^>]*>首页<\/small>/g) ?? []).length, 3);
  for (const [, body] of files(dist)) {
    assert.ok(!body.includes('Hidden draft 4821') && !body.includes('Private text 3951'));
  }
  run(dir, 'scripts/check-posts.mjs');
  console.log('简中、英文、日文和繁中，子路径、同篇异址、独立订阅、草稿隔离与无译文回退通过');

  // The same site can choose a different home layout for every language.
  config.apps.blog.postsPerPage = 1;
  write(dir, file, dump(config));
  const profiles = [
    ['', { height: 'full', background: 'sky', avatar: '/home.svg', avatarLink: '/archive/', featured: ['chuan'] }],
    ['en', { height: 'half', background: '/home.svg', backgroundDark: '/night.svg' }],
    ['ja', { height: 'none', illustration: 'shoreline' }],
  ];
  for (const [tag, layout] of profiles) {
    const meta = {
      ...layout,
      title: 'At the window',
      links: [
        { text: 'Archive', href: '/archive/', icon: 'awai:book' },
        { text: 'RSS', href: '/rss.xml', icon: 'awai:rss' },
      ],
    };
    write(dir, 'site/home' + (tag && '.' + tag) + '.md', '---\n' + dump(meta) + '---\n\nMorning air.\n');
  }
  const profilesDist = build(dir);
  const full = read(profilesDist, 'index.html');
  assert.match(full, /data-height="full"/);
  assert.match(full, /<aw-sky\b[^>]*data-climate="auto"/);
  assert.ok(full.includes('href="#posts"') && full.includes('src="/notes/home.svg"') && full.includes('data-featured'));
  assert.equal(full.split('Morning air.').length, 2);
  const second = read(profilesDist, '2/index.html');
  assert.doesNotMatch(second, /<aw-sky\b|At the window/);
  assert.match(second, /href="\/notes\/?#posts"/);
  const half = read(profilesDist, 'en/index.html');
  assert.match(half, /data-height="half"/);
  assert.doesNotMatch(half, /<aw-sky\b|href="#posts"/);
  assert.ok(half.includes('href="/notes/en/archive"') && half.includes('src="/notes/en/night.svg"'));
  assert.ok(half.includes('href="/notes/en/rss.xml"'));
  assert.doesNotMatch(read(profilesDist, 'ja/index.html'), /class="shoreline"|At the window|Morning air\./);
  assert.match(read(profilesDist, 'zh-TW/index.html'), /class="showcase-opening"/);
  console.log('首屏高度、分页返回、内置天空与自定义背景通过');
}

function checkStart() {
  const dir = copySite(root, '个人博客');
  const config = read(dir, 'site/config.yaml');
  const args = [
    'scripts/setup.mjs',
    '--yes',
    '--name',
    '窗边 #1',
    '--author',
    '开窗',
    '--url',
    'https://blog.awai.cn/notes/',
    '--description',
    '一份笔记',
  ];
  run(
    dir,
    ...args,
    '--sections',
    Object.keys(sectionNames)
      .filter((k) => k !== 'guide')
      .join(',')
  );
  const own = read(dir, 'site/config.yaml');
  const unlisted = own.replaceAll('index: true', 'index: false');
  assert.notEqual(unlisted, own);
  write(dir, 'site/config.yaml', unlisted);
  const noIndex = build(dir);
  assert.match(read(noIndex, 'sitemap-index.xml'), /<urlset[^>]+\/>/);
  assert.doesNotMatch(read(noIndex, 'sitemap-index.xml'), /<loc>/);
  write(dir, 'site/config.yaml', own);
  run(dir, 'node_modules/prettier/bin/prettier.cjs', '--check', 'site/config.yaml');
  let dist = build(dir);
  assert.deepEqual(json(dist, 'api/allPostMeta.json'), []);
  assert.doesNotMatch(read(dist, 'index.html'), /new-post -- hello|dev:drafts|\/__drafts\//);
  assert.doesNotMatch(read(dist, 'index.html'), /<details\b[^>]*data-languages\b/);
  assert.deepEqual(json(dist, 'api/dynamic.json'), []);
  assert.equal(count(dist), 0, '空站不应索引导航、页脚或示例');
  assert.match(read(dist, 'archive/index.html'), /暂时还没有文章/);
  for (const key of [
    'projects',
    'gallery',
    'dynamic',
    'booknav',
    'friends',
    'bangumi',
    'sponsor',
    'guestbook',
    'about',
  ]) {
    const html = read(dist, key + '/index.html');
    assert.doesNotMatch(html, /维基文库|示例相册|星际牛仔|Pagefind|以下收藏为演示|主题的问题和建议|<aw-demo-comments/);
    if (key !== 'about' && key !== 'guestbook' && key !== 'sponsor') assert.match(html, /class="section-empty"/);
  }
  assert.deepEqual(readdirSync(join(dist, 'projects')), ['index.html']);
  assert.deepEqual(readdirSync(join(dist, 'gallery')), ['index.html']);
  for (const f of ['index.html', 'llms.txt', 'sitemap-0.xml', 'rss.xml', 'atom.xml'])
    assert.doesNotMatch(
      read(dist, f),
      /markdown-extensions|index-cards|desk-and-window|rss-reader|by-the-sea|awai-sea|old-links|last-train|暂时想不出标题|给图片写 alt|示例相册/
    );
  assert.match(read(dist, 'index.html'), /href="\/notes\/gallery\/"/);
  run(dir, 'scripts/check-demo.mjs');
  console.log('空站、可选栏目和子目录通过');
  write(dir, 'src/content/projects/my-project.md', article.replace('清晨的车站', '蓝色列车'));
  dist = build(dir);
  assert.equal(count(dist), 1);
  assert.match(read(dist, 'projects/my-project/index.html'), /蓝色列车/);
  write(dir, story, article.replace('title:', 'project: my-project\ntitle:'));
  write(
    dir,
    'site/home.md',
    '---\ntitle: 周末\nfeatured: [first-note, hidden]\nlinks:\n  - { text: 在做什么, href: "/projects/?from=home#aw-main" }\n  - { text: RSS, href: "/rss.xml?from=home" }\n---\n\n坐车去海边。\n'
  );
  write(dir, 'src/content/dynamic/today.md', article);
  write(dir, 'src/content/posts/hidden.md', article.replace('title:', 'draft: true\ntitle:'));
  write(
    dir,
    'awai-style.yaml',
    appearanceYaml({
      layout: 'grid',
      cover: 'left',
      font: 'serif',
      accent: 'violet',
      icons: true,
    })
  );
  run(dir, 'scripts/setup.mjs', '--yes', '--appearance', 'awai-style.yaml');
  dist = build(dir);
  const styled = read(dist, 'index.html');
  assert.doesNotMatch(styled, /data-demo-privacy|data-website-id=|\/recorder\.js/);
  for (const expected of [
    '窗边 #1',
    'data-layout="grid"',
    'data-side="left"',
    'data-glyph="archive"',
    '--aw-font-sans:ui-serif',
    '--aw-link:light-dark(#7051a5',
    '清晨的车站',
  ])
    assert.ok(styled.includes(expected), expected);
  assert.ok(styled.includes('坐车去海边') && styled.includes('/notes/projects/?from=home#aw-main'));
  assert.ok(styled.includes('href="/notes/rss.xml?from=home"'));
  assert.ok(styled.includes('data-featured') && !styled.includes('posts/hidden'));
  assert.ok(read(dist, 'projects/my-project/index.html').includes('data-project-posts'));
  assert.ok(read(dist, 'posts/first-note/index.html').includes('data-post-project'));
  assert.doesNotMatch(styled, /TryLayout|parse\.worker/);
  assert.deepEqual(
    json(dist, 'api/allPostMeta.json').map((x) => x.id),
    ['first-note']
  );
  assert.deepEqual(
    json(dist, 'api/dynamic.json').map((x) => x.id),
    ['today']
  );
  assert.equal(count(dist), 2);
  assert.match(read(dist, 'rss.xml'), /清晨的车站/);
  assert.match(read(dist, 'atom.xml'), /清晨的车站/);
  assert.ok(!existsSync(join(dist, 'posts/hidden')));
  write(dir, 'site/config.yaml', config);
  write(dir, 'site/home.md', '---\nhidden: true\n---\n');
  run(dir, 'scripts/setup.mjs', '--yes', '--url', 'https://blog.awai.cn', '--sections', 'none');
  useTwikoo(dir);
  dist = build(dir);
  assert.ok(!read(dist, 'index.html').includes('data-intro'));
  assert.equal(twikooOptions(read(dist, 'posts/first-note/index.html')).placeholder, undefined);
  for (const section of Object.keys(sectionNames)) assert.ok(!existsSync(join(dist, section)), section);
  assert.ok(!existsSync(join(dist, 'api/dynamic.json')));
  assert.equal(count(dist), 1);
  assert.equal(read(dir, story), article.replace('title:', 'project: my-project\ntitle:'));
  assert.ok(!read(dist, 'posts/first-note/index.html').includes('data-post-project'));
  assert.notEqual(own, config);
  // A site that opts in to hosting the manual can have fewer public posts
  // than the demo. Render handbook titles in place of any private content.
  write(dir, 'site/config.yaml', read(dir, 'site/config.yaml').replace('sections: []', 'sections: [guide]'));
  write(dir, 'src/content/posts/hidden.md', article.replace('title: 清晨的车站', 'draft: true\ntitle: 尚未发表的游记'));
  const table = '| A | B |\n| --- | --- |\n| 1 | 2 |';
  const disabled = load(read(dir, 'site/config.yaml'));
  disabled.apps.blog.feed.topics = false;
  disabled.apps.blog.post.showBacklinks = false;
  write(dir, 'site/config.yaml', dump(disabled));
  write(dir, story, article + '\n' + table + '\n\n> ' + table.replaceAll('\n', '\n> ') + '\n');
  dist = build(dir);
  const post = read(dist, 'posts/first-note/index.html');
  assert.ok(!existsSync(join(dist, 'feeds')));
  assert.equal(post.match(/class="aw-table-scroll"/g)?.length, 2);
  assert.match(post, /href="#aw-main"/);
  const preview = read(dist, 'guide/preview/index.html');
  assert.match(preview, /公开文章不足三篇/);
  assert.match(preview, /id="title-getting-started"/);
  assert.doesNotMatch(preview, /尚未发表的游记|title-first-note|title-markdown-extensions/);
  assert.doesNotMatch(read(dist, 'index.html'), /<aw-(?:appearance|reference)\b/);
  console.log('项目单独搜索、个人稿件、隐藏草稿和关闭栏目通过');
}

// Build a small reader-owned site. Older URLs and imports should keep working
// even when the demo articles, the default navigation or the CSS change.
function checkCompatibility() {
  const dir = copySite(root, '1.x 旧文');
  run(dir, 'scripts/setup.mjs', '--yes', '--url', 'https://journal.awai.cn/notes/', '--sections', 'none');
  const components = `
<Badge type="tip">途中</Badge>

<Steps><StepItem title="出发">带上车票</StepItem></Steps>

<Timeline><TimelineItem date="09:20" title="到达">雨还没停</TimelineItem></Timeline>

<TabGroup labels={['去程', '回程']}>
  <p>走到书摊</p>
  <p>坐车回家</p>
</TabGroup>

<Showcase><ShowcaseItem title="文章归档" href="/archive/" /></Showcase>

<GithubStats user="withastro" compact />

~~~md
## 乘车须知
~~~
`;
  for (const [slug, entry] of [
    ['morning', '~/components/awai-mdx'],
    ['evening', '@/components/firefly-mdx'],
  ]) {
    write(
      dir,
      'src/content/posts/source-' + slug + '.mdx',
      `---
title: 车站 · ${slug}
slug: ${slug}
published: 2026-01-01T00:30:00+08:00
updated: 2026-01-02
description: 海边的早班车
draft: false
comment: false
pinned: true
lang: zh-CN
sourceLink: https://example.org/journal/
outdatedAfterDays: 0
imageCaptions: false
image: /favicon.svg
imageAlt: 站台
category: 旅行
tags: [火车]
series: 乘车记
seriesSlug: train
seriesDescription: 一路向南
seriesImage: /favicon.svg
seriesOrder: ${slug === 'morning' ? 1 : 2}
author: 小林
licenseName: CC0
licenseUrl: https://creativecommons.org/publicdomain/zero/1.0/
metadata:
  description: 从车站到海边
---

import { Badge, Steps, StepItem, Timeline, TimelineItem, TabGroup, Showcase, ShowcaseItem, GithubStats } from '${entry}';
${components}

${slug === 'morning' ? '[[evening]] 和 [去程](../evening/)' : '[返程](../morning/)'}
`
    );
  }
  write(dir, story, article.replace('title:', 'draft: true\ntitle:').replace('旅途从这里开始', 'AWAI_UNPUBLISHED'));
  write(
    dir,
    'src/content/posts/locked.md',
    article
      .replace(
        'title:',
        'password: temporary-key\npasswordHint: 月台\nseries: 乘车记\ntags: [火车, locked-only]\ntitle:'
      )
      .replace('旅途从这里开始', 'AWAI_LOCKED_BODY')
  );
  const dist = build(dir);
  for (const path of ['', 'archive/', 'search/', 'series/', 'categories/', 'tags/', 'rss/', 'atom/']) {
    assert.ok(existsSync(join(dist, path, 'index.html')), path);
  }
  const seriesPage = read(dist, 'series/train/index.html');
  assert.ok(seriesPage.includes('一路向南') && seriesPage.includes('/notes/favicon.svg'));
  assert.ok(
    seriesPage.indexOf('posts/morning/') >= 0 &&
      seriesPage.indexOf('posts/morning/') < seriesPage.indexOf('posts/evening/')
  );
  assert.ok(!seriesPage.includes('posts/locked/'));
  assert.ok(!existsSync(join(dist, 'feeds/tag/locked-only')));
  for (const format of ['rss', 'atom']) {
    const xml = read(dist, 'feeds/tag/' + topicSlug('火车') + '/' + format + '.xml');
    assert.ok(
      !xml.includes('/locked/') && xml.includes('/notes/posts/morning/') && xml.includes('/notes/posts/evening/')
    );
  }
  for (const name of ['morning', 'evening']) {
    const html = read(dist, 'posts/' + name + '/index.html');
    const inverse = html.match(/data-backlinks[^>]*>([\s\S]*?)<\/ul>/)?.[1] || '';
    assert.equal(inverse.match(/<a /g)?.length, 1, 'MDX backlink: ' + name);
    assert.ok(html.includes('/notes/series/train/'));
  }
  assert.equal(json(dist, 'api/site-stats.json').posts, 2);
  // Protected articles expose their titles, but never index the body.
  assert.equal(count(dist), 3);
  const fragments = readdirSync(join(dist, 'pagefind/fragment')).map((name) =>
    gunzipSync(readFileSync(join(dist, 'pagefind/fragment', name)))
      .toString()
      .replaceAll('\u200b', '')
  );
  assert.ok(fragments.some((text) => text.includes('/posts/locked/') && text.includes('清晨的车站')));
  assert.doesNotMatch(fragments.join('\n'), /AWAI_UNPUBLISHED|AWAI_LOCKED_BODY|temporary-key|first-note/);
  const posts = json(dist, 'api/allPostMeta.json');
  for (const slug of ['morning', 'evening']) {
    const url = 'https://journal.awai.cn/notes/posts/' + slug + '/';
    const html = read(dist, 'posts/' + slug + '/index.html');
    for (const text of [
      url,
      '从车站到海边',
      '乘车记',
      '途中',
      '带上车票',
      '雨还没停',
      '走到书摊',
      '坐车回家',
      '文章归档',
      'https://github.com/withastro',
    ]) {
      assert.ok(html.includes(text), slug + ' · ' + text);
    }
    const post = posts.find((item) => item.id === slug);
    assert.equal(post.published, Date.parse('2026-01-01T00:30:00+08:00'));
    assert.equal(post.category, '旅行');
    assert.equal(post.description, '海边的早班车');
    assert.ok(
      fragments.some((text) => text.includes('/posts/' + slug + '/') && text.includes(post.description)),
      slug + ' · 摘要应可搜索'
    );
    for (const file of ['atom.xml', 'rss.xml', 'sitemap-0.xml'])
      assert.ok(read(dist, file).includes(url), file + ' · ' + url);
  }
  assert.ok(!existsSync(join(dist, 'posts/first-note')));
  assert.match(read(dist, 'posts/locked/index.html'), /data-cipher=/);
  assert.doesNotMatch(read(dist, 'sitemap-0.xml'), /\/posts\/locked\//);
  for (const [name, content] of files(dist)) {
    if (/\.(?:html|xml|json|txt)$/.test(name))
      assert.doesNotMatch(content.toString(), /AWAI_UNPUBLISHED|AWAI_LOCKED_BODY|temporary-key/, name);
  }
  console.log('1.x 文章字段、两组 MDX 入口、默认网址、草稿和口令文章通过');
}

async function checkMigrations() {
  const dir = copySite(root, '迁移站');
  run(dir, 'scripts/setup.mjs', '--yes', '--url', 'https://blog.awai.cn/notes/', '--sections', 'none');
  const before = hashes(dir);
  for (const from of ['hexo', 'firefly', 'fuwari']) {
    const source = join(scratch, 'old-' + from);
    const out = join(scratch, 'moved-' + from);
    makeSource(source, from);
    const original = hashes(source);
    const report = await migrate({ source, root: dir, from, out, check: true });
    assert.deepEqual([report.public, report.drafts, report.review, report.verified], [2, 1, 0, true]);
    assert.deepEqual(hashes(dir), before);
    assert.deepEqual(hashes(source), original);
    console.log(from + ' → Awai，文章地址、日期、草稿和订阅通过');
  }
}

async function checkUpgrade() {
  const dir = copySite(previous, '已有站点');
  const from = 'v' + json(dir, 'package.json').version;
  const next = 'v' + json(root, 'package.json').version;
  const base = files(dir);
  const upstream = new Map();
  for (const name of entryPaths) {
    if (['docs', 'public'].includes(name)) continue;
    if (['src', 'site', 'vendor', 'licenses', 'scripts'].includes(name)) {
      for (const [file, bytes] of files(root, name + '/')) upstream.set(file, bytes);
    } else upstream.set(name, readFileSync(join(root, name)));
  }
  const settings = 'site/config.yaml';
  write(
    dir,
    settings,
    read(dir, settings).replace('name: Awai', 'name: 旧博客').replace('https://example.org', 'https://old.awai.cn')
  );
  const hasSetup = existsSync(join(dir, 'scripts/setup.mjs'));
  if (hasSetup) {
    run(dir, 'scripts/setup.mjs', '--yes', '--sections', 'about');
    // The wizard excludes the optional manual. Enable the old copy in YAML to
    // verify that the upgraded renderer also works without the new chapters.
    write(dir, settings, read(dir, settings).replace('sections: [about]', 'sections: [guide, about]'));
    const manual = 'docs/guide/getting-started.md';
    write(dir, manual, read(dir, manual) + '\n\n这是旧博客自己补充的说明。\n');
  } else {
    const switcher = 'site/preset.ts';
    write(dir, switcher, read(dir, switcher).replace("= 'demo';", "= 'minimal';"));
  }
  write(dir, story, article);
  write(dir, 'public/note.txt', 'keep me');
  write(dir, '.env', 'AWAI_LOCAL_TEST=1\n');
  // These are user files in the old checkout, not part of either upstream tag.
  mkdirSync(join(dir, 'site/extensions'), { recursive: true });
  write(dir, 'site/extensions/Footer.astro', '<p class="local-note">下一班车</p>\n');
  write(
    dir,
    'site/extensions/AfterPost.astro',
    '<button data-test-note={Astro.props.id}>{Astro.props.title}</button>\n'
  );
  write(dir, 'site/extensions/style.css', '.local-note { color: #357ac9; }\n');
  write(dir, 'site/extensions/post.js', 'export default ({article}) => { article.dataset.testVisit = "yes"; }\n');
  write(
    dir,
    'site/extensions/client.ts',
    'export default ({url}: {url: URL}) => { document.title += url.pathname; }\n'
  );
  const before = hashes(dir);
  const options = {
    root: dir,
    stateBase: join(scratch, 'state'),
    log: () => {},
    reader: () => ({ base, upstream, next }),
  };
  // Use the *previous* updater to apply, and the installed one to roll back.
  const url = pathToFileURL(join(dir, 'scripts/upgrade.mjs')).href;
  const old = await import(url);
  const manifest = json(dir, 'package.json');
  manifest.scripts.custom = 'echo local';
  write(dir, 'package.json', JSON.stringify(manifest));
  const edited = hashes(dir);
  assert.throws(() => old.runUpgrade({ ...options, action: 'apply' }), /未写入[\s\S]*package\.json/);
  assert.deepEqual(hashes(dir), edited);
  write(dir, 'package.json', base.get('package.json'));
  const report = old.runUpgrade({ ...options, action: 'check' });
  assert.deepEqual(report.conflicts, []);
  assert.ok(report.changes.length > 0);
  old.runUpgrade({ ...options, action: 'apply' });
  assert.equal('v' + json(dir, 'package.json').version, next);
  const after = hashes(dir);
  for (const [key, value] of before)
    if (/^(site\/|src\/content\/|public\/|docs\/|\.env$)/.test(key)) assert.equal(after.get(key), value, key);
  const dist = build(dir);
  assert.match(read(dist, 'index.html'), /旧博客/);
  assert.match(read(dist, 'index.html'), /下一班车/);
  assert.doesNotMatch(read(dist, 'index.html'), /data-test-note/);
  assert.match(read(dist, 'posts/first-note/index.html'), /data-test-note="first-note">清晨的车站/);
  assert.doesNotMatch(read(dist, 'rss.xml'), /下一班车|data-test-note/);
  assert.doesNotMatch(read(dist, 'atom.xml'), /下一班车|data-test-note/);
  const assets = readdirSync(join(dist, '_astro')).filter((file) => file.endsWith('.js'));
  assert.ok(assets.some((file) => read(dist, '_astro/' + file).includes('testVisit')));
  if (hasSetup) {
    assert.match(read(dist, 'guide/getting-started/index.html'), /旧博客自己补充的说明/);
    for (const slug of ['reference', 'preview']) {
      assert.equal(existsSync(join(dist, 'guide', slug, 'index.html')), base.has('docs/guide/' + slug + '.md'), slug);
    }
  }
  assert.deepEqual(
    json(dist, 'api/allPostMeta.json').map((x) => x.id),
    ['first-note']
  );
  const current = await import(url + '?installed');
  current.runUpgrade({ ...options, action: 'rollback', reader: () => assert.fail('离线回退不能依赖远程标签') });
  assert.deepEqual(hashes(dir), before);
  console.log(from + ' → ' + next + ' → ' + from + '，配置、文章、个人扩展、静态资源和回退通过');
}
try {
  checkCompatibility();
  checkStart();
  await checkLanguages();
  await checkMigrations();
  if (previous) await checkUpgrade();
  else console.log('传入上一版的源码目录可以一并测试升级和回退。');
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
