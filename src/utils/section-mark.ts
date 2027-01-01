import { getHomePermalink, getPermalink, taxonomyPages, trimSlash } from './permalinks';

// These pages have a matching route even if the site owner renames a menu item.
const sections = [
  'archive',
  'series',
  'search',
  'about',
  'projects',
  'dynamic',
  'gallery',
  'bangumi',
  'booknav',
  'friends',
  'guestbook',
  'sponsor',
] as const;
const routes = new Map<string, NavigationIcon>();
for (const name of sections) {
  routes.set(trimSlash(getPermalink(name)), name);
}
for (const { enabled, path, type } of taxonomyPages) {
  if (enabled) routes.set(trimSlash(getPermalink(path)), type);
}

export function sectionSymbol(href?: string) {
  return href ? routes.get(trimSlash(href)) : undefined;
}

// The picker and the header share the same names, independent of enabled sections.
export const navigationIcons = [
  'home',
  'posts',
  'category',
  'tag',
  ...sections,
  'memo',
  'code',
  'book',
  'door',
  'settings',
  'mail',
  'rss',
  'github',
] as const;
export type NavigationIcon = (typeof navigationIcons)[number];

export function navigationSymbol(icon?: string, href?: string) {
  if (!icon) return href === getHomePermalink() ? 'home' : sectionSymbol(href);
  if (!icon.startsWith('awai:')) return;
  const name = navigationIcons.find((name) => icon === 'awai:' + name);
  if (!name) throw new Error(`Unknown navigation icon "${icon}". Choose an awai: icon from docs/guide/icons.md.`);
  return name;
}
