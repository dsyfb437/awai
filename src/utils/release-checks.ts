import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parse, type DefaultTreeAdapterMap } from 'parse5';
import type { SourcePost } from './post-sources.ts';

interface Site {
  site?: string;
  base?: string;
  trailingSlash?: boolean;
}
type Page = { id?: string; anchors: Set<string>; references: string[]; base?: string };

// A comma can be part of a URL (including data: images). Only a trailing
// comma or a descriptor followed by a comma ends the current candidate.
function candidates(input: string) {
  const urls: string[] = [];
  for (const match of input.matchAll(/(?:^|[\s,]+)([^\s,]\S*)(?:\s+[\d.]+[wx])?/g))
    urls.push(match[1].replace(/,+$/, ''));
  return urls;
}

function inspect(html: string, skipLocaleLinks = false) {
  const page: Page = { anchors: new Set(), references: [] };
  function visit(node: DefaultTreeAdapterMap['node']) {
    if ('tagName' in node) {
      const tag = node.tagName;
      const attrs = Object.fromEntries(node.attrs.map((a) => [a.name, a.value]));
      if (attrs.id) page.anchors.add(attrs.id);
      if (tag === 'a' && attrs.name) page.anchors.add(attrs.name);
      if (tag === 'base' && attrs.href) page.base ??= attrs.href;
      if (tag === 'article' && attrs['data-post-id']) page.id = decodeURIComponent(attrs['data-post-id']);
      if (tag === 'a' || tag === 'area' || tag === 'link' || tag === 'image' || tag === 'use') {
        if (attrs.href && !(skipLocaleLinks && 'data-aw-locale' in attrs)) page.references.push(attrs.href);
      }
      if (['img', 'source', 'audio', 'video', 'iframe', 'script', 'track', 'input', 'embed'].includes(tag)) {
        if (attrs.src) page.references.push(attrs.src);
        if (attrs.poster) page.references.push(attrs.poster);
      }
      if (attrs.srcset || attrs.imagesrcset) page.references.push(...candidates(attrs.srcset || attrs.imagesrcset));
    }
    if ('childNodes' in node) node.childNodes.forEach(visit);
  }
  visit(parse(html));
  return page;
}

export function checkArticles(sources: SourcePost[], metadata: { id: string }[], pages: Map<string, string>) {
  const ids = new Set(metadata.map((post) => post.id));
  const expected = new Set(sources.map((post) => post.id));
  const errors: string[] = [];
  if (ids.size !== metadata.length) errors.push('api/allPostMeta.json 有重复 ID');
  for (const { id, file, route } of sources) {
    if (!ids.has(id)) errors.push(file + ' 未收录在 api/allPostMeta.json');
    const url = pages.get(id);
    if (url !== route + '/index.html')
      errors.push(file + ' 应生成 /' + route + '/，' + (url ? '实际生成 /' + url : '缺少文章页'));
  }
  for (const id of new Set([...ids, ...pages.keys()]))
    if (!expected.has(id)) errors.push('成品中出现未列入发布清单的文章 ' + id);
  if (errors.length) throw new Error(errors.join('\n'));
}

export function checkOutput(
  root: string,
  site: Site,
  hosted: string[] = [],
  sources?: SourcePost[],
  locales: string[] = [],
  skipLocaleLinks = false
) {
  const origin = new URL(site.site!).origin;
  const base = '/' + (site.base ?? '').split('/').filter(Boolean).join('/');
  const prefix = base === '/' ? '' : base;
  const files = new Set(
    readdirSync(root, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => relative(root, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
  );
  const pages = new Map<string, Page>();
  const articles = new Map<string, string>();
  const broken = new Set<string>();
  let checked = 0;
  for (const file of files) {
    if (!file.endsWith('.html')) continue;
    const page = inspect(readFileSync(join(root, file), 'utf8'), skipLocaleLinks);
    pages.set(file, page);
    if (page.id && !locales.includes(file.split('/')[0])) {
      if (articles.has(page.id)) throw new Error('重复文章页 ' + file + ' 和 ' + articles.get(page.id));
      articles.set(page.id, file);
    }
  }
  if (sources) checkArticles(sources, JSON.parse(readFileSync(join(root, 'api/allPostMeta.json'), 'utf8')), articles);
  for (const [file, page] of pages) {
    const path = (prefix + '/' + file.replace(/(^|\/)index\.html$/, '$1')).replace(
      /(.+)\/$/,
      site.trailingSlash ? '$1/' : '$1'
    );
    const here = new URL(path, origin);
    const parent = page.base ? new URL(page.base, here) : here;
    for (const reference of page.references) {
      const fail = (reason: string) => broken.add(path + ' → ' + reference.slice(0, 180) + '（' + reason + '）');
      const url = URL.parse(reference, parent);
      if (!url) {
        fail('地址无效');
        continue;
      }
      if (url.origin !== origin || !/^https?:$/.test(url.protocol)) continue;
      if (
        hosted.some((p) => url.pathname === p.replace(/\/$/, '') || url.pathname.startsWith(p.replace(/\/$/, '') + '/'))
      )
        continue;
      if (prefix && url.pathname !== prefix && !url.pathname.startsWith(prefix + '/')) {
        fail('缺少站点前缀 ' + prefix);
        continue;
      }
      let relative: string, fragment: string;
      try {
        relative = decodeURIComponent(url.pathname.slice(prefix.length)).replace(/^\//, '');
        fragment = decodeURIComponent(url.hash.slice(1)).split(':~:')[0];
      } catch {
        fail('网址编码无效');
        continue;
      }
      const target = files.has(relative) ? relative : (relative ? relative.replace(/\/?$/, '/') : '') + 'index.html';
      if (!files.has(target)) {
        fail('文件不存在');
        continue;
      }
      const to = pages.get(target);
      if (fragment && to && fragment.toLowerCase() !== 'top' && !to.anchors.has(fragment)) {
        fail('找不到锚点');
        continue;
      }
      checked++;
    }
  }
  if (broken.size)
    throw new Error('发现 ' + broken.size + ' 处站内链接或资源问题\n' + [...broken].slice(0, 30).join('\n'));
  return { pages: pages.size, references: checked, posts: articles.size };
}
