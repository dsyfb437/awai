import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { APP_BLOG, I18N, SITE } from 'astrowind:config';
import { includeProtectedPosts } from '~site/settings';
import { languageOf, languages, localizedContent, prefixFor, type Locale } from '../i18n/locales';
import { scanPosts } from './post-sources';
import { editionPath, handbook, showcase } from '../../vendor/showcase';

async function edition(folder: string) {
  const dir = resolve(localizedContent('posts', folder));
  const routes = new Map<string, string>();
  const keys = new Map<string, string>();
  if (existsSync(dir)) {
    const pattern = '**/*.{md,mdx}';
    const { sources } = await scanPosts(dir, SITE.preset === 'minimal' ? [pattern, '!examples/**'] : pattern, {
      site: SITE,
      blog: APP_BLOG,
      includeProtected: includeProtectedPosts,
    });
    for (const post of sources) {
      const key = post.translationKey ?? post.id;
      if (routes.has(key)) throw new Error(dir + ': duplicate translationKey "' + key + '"');
      routes.set(key, post.route);
      keys.set(post.route, key);
      if (post.seriesSlug) {
        const route = 'series/' + post.seriesSlug;
        keys.set(route, '\u0000' + route);
        routes.set('\u0000' + route, route);
      }
    }
  }
  return { routes, keys };
}

// Never put the full translation index in the browser. A visitor needs only
// the other publicly available versions of the page they are reading.
const tables = new Map<string, ReturnType<typeof edition>>();
function index(folder: string) {
  if (!tables.has(folder)) tables.set(folder, edition(folder));
  return tables.get(folder)!;
}
export async function languageLinks(pathname: string) {
  // Dev serves one edition at a time. Cross-edition links work in the static preview.
  if (import.meta.env.DEV || !I18N.locales?.length) return [];
  const current = I18N.folder || '';
  const base = prefixFor(SITE.base || '');
  const path = decodeURI(
    pathname === base ? '' : pathname.startsWith(base + '/') ? pathname.slice(base.length) : pathname
  ).replace(/^\/+|\/+$/g, '');
  const key = handbook ? undefined : (await index(current)).keys.get(path);
  const defaultLanguage = languageOf(I18N.primary || I18N.language);
  const folders: Array<Locale | ''> = ['', ...I18N.locales];
  return Promise.all(
    folders.map(async (folder) => {
      const tag = folder || defaultLanguage;
      const same = folder === current;
      let route: string | undefined = path;
      // Pagination, projects and drafts need not exist in other editions.
      if (!same) {
        if (key) route = (await index(folder)).routes.get(key);
        else if (/(?:^|\/)\d+$|^(?:projects|series|drafts|__drafts)\/|^404(?:\.html)?$/.test(path)) route = undefined;
      }
      const target = prefixFor(I18N.rootBase || '', [editionPath(folder), route].filter(Boolean).join('/'));
      const href = target + (SITE.trailingSlash && target !== '/' ? '/' : '');
      const label = languages[tag];
      const home = { en: 'Home', 'zh-CN': '首页', 'zh-TW': '首頁', ja: 'ホーム' }[tag];
      return {
        tag,
        label,
        href,
        current: same,
        match: route !== undefined,
        primary: handbook || showcase ? tag === 'en' : !folder,
        title: route === undefined ? label + ' · ' + home : label,
      };
    })
  );
}
