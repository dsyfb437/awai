import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractFrontmatter, parseFrontmatter } from '@astrojs/markdown-remark';
import { slug } from 'github-slugger';
import { load, CORE_SCHEMA } from 'js-yaml';
import { glob } from 'tinyglobby';
import type { Loader } from 'astro/loaders';
import type { AppBlogConfig, SiteConfig } from '../../vendor/integration/utils/configBuilder';
import { postPermalink } from './blog-routes.ts';

type Policy = {
  site: SiteConfig;
  blog: AppBlogConfig;
  includeProtected: boolean;
};
export interface SourcePost {
  file: string;
  id: string;
  route: string;
  translationKey?: string;
  seriesSlug?: string;
}
type Dates = { published: Date; publishedDay: boolean; updated?: Date; updatedDay: boolean };

function dateField(value: unknown, key: string) {
  if (value instanceof Date && Number.isFinite(+value)) return value;
  if (typeof value === 'string') {
    const input = value.trim();
    // A date without an offset must not inherit the build machine's zone.
    const local = /^\d{4}-\d\d-\d\d[T ]\d\d:\d\d(?::\d\d(?:\.\d+)?)?$/i.test(input);
    const date = new Date(local ? input.replace(' ', 'T') + 'Z' : input);
    if (
      /^\d{4}-\d\d-\d\d(?:[T ]|$)/i.test(input) &&
      Number.isFinite(+date) &&
      (input.length !== 10 || date.toISOString().startsWith(input))
    )
      return date;
  }
  throw new Error(key + ' 请填写日期或带时区的时间，例如 2026-01-01 或 2026-01-01T00:30:00+08:00');
}

export async function readSource(file: string) {
  try {
    const text = await readFile(file, 'utf8');
    // The normal YAML timestamp schema loses the distinction between a bare
    // date and 00:00Z. Read those scalars as strings, keeping Astro's TOML support.
    const meta = (
      /^\s*\+\+\+/.test(text)
        ? parseFrontmatter(text).frontmatter
        : (load(extractFrontmatter(text) ?? '', { schema: CORE_SCHEMA }) ?? {})
    ) as Record<string, unknown>;
    const dateOnly = (value: unknown) => typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value.trim());
    const dates: Dates = {
      published: dateField(meta.published, 'published'),
      publishedDay: dateOnly(meta.published),
      updated: meta.updated === undefined ? undefined : dateField(meta.updated, 'updated'),
      updatedDay: dateOnly(meta.updated),
    };
    return { meta, dates };
  } catch (error) {
    throw new Error(file + ' — ' + (error instanceof Error ? error.message : String(error)), { cause: error });
  }
}

// Read the same include/exclude patterns as the collection before its store
// can discard collisions. Never serialize body text, passwords or draft names.
export async function scanPosts(dir: string, pattern: string | string[], policy: Policy) {
  const sources: SourcePost[] = [];
  const dates = new Map<string, Dates>();
  const ids = new Map<string, string>();
  const routes = new Map<string, string>();
  const { site, blog, includeProtected } = policy;
  const files = await glob(pattern, { cwd: dir, expandDirectories: false });
  for (const file of files.sort()) {
    const full = path.resolve(dir, file);
    const { meta, dates: fields } = await readSource(full);
    dates.set(full, fields);
    // Match Astro's glob loader, including directory/index.md and nested paths.
    const id = meta.slug
      ? String(meta.slug)
      : file
          .replace(/\.mdx?$/i, '')
          .split('/')
          .map((part) => slug(part))
          .join('/')
          .replace(/\/index$/, '');
    if (!id || /[\\?#%]|(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/$|\/\/|\s/.test(id))
      throw new Error(file + ' 的 slug 无效，请使用不含空格、网址参数或相对路径的文章标识');
    if (ids.has(id))
      throw new Error(
        '重复的 slug "' + id + '"，请分别检查 ' + ids.get(id) + ' 和 ' + file + '。草稿也需要独立的 slug。'
      );
    ids.set(id, file);
    if (!blog.isEnabled || !blog.post.isEnabled || meta.draft === true || (meta.password && !includeProtected))
      continue;
    const route = postPermalink(blog.post.permalink, site.timeZone, id, {
      ...fields,
      category: typeof meta.category === 'string' ? meta.category : '',
    });
    const key = route.normalize('NFC').toLowerCase();
    if (routes.has(key)) throw new Error('文章路径冲突 /' + route + '，请检查 ' + routes.get(key) + ' 和 ' + file);
    routes.set(key, file);
    const translationKey = typeof meta.translationKey === 'string' ? meta.translationKey.trim() : '';
    const seriesSlug =
      meta.series && !meta.password && typeof meta.seriesSlug === 'string' ? meta.seriesSlug.trim() : '';
    sources.push({
      file,
      id,
      route,
      ...(translationKey ? { translationKey } : {}),
      ...(seriesSlug ? { seriesSlug } : {}),
    });
  }
  return { dates, sources };
}

export function checkedArticles(loader: Loader, base: string, pattern: string | string[], policy: Policy): Loader {
  return {
    ...loader,
    async load(context) {
      const dir = fileURLToPath(new URL(base, context.config.root));
      const plan = context.watcher ? undefined : await scanPosts(dir, pattern, policy);
      await loader.load({
        ...context,
        async parseData(props) {
          if (props.filePath) {
            const dates = plan?.dates.get(props.filePath) ?? (await readSource(props.filePath)).dates;
            Object.assign(props.data, dates);
          }
          return context.parseData(props);
        },
      });
      if (!plan) return;
      await mkdir(context.config.cacheDir, { recursive: true });
      await writeFile(new URL('awai-posts.json', context.config.cacheDir), JSON.stringify(plan.sources));
    },
  };
}
