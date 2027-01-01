import { getPermalink, taxonomyPages, trimSlash } from './permalinks';

// Resolve by the actual destination. The menu title may be translated or renamed.
const routes = new Map<string, string>();
for (const name of [
  'archive',
  'search',
  'about',
  'friends',
  'dynamic',
  'projects',
  'bangumi',
  'series',
  'gallery',
  'sponsor',
  'guestbook',
  'booknav',
]) {
  routes.set(trimSlash(getPermalink(name)), name);
}
for (const { enabled, path, type } of taxonomyPages) {
  if (enabled) routes.set(trimSlash(getPermalink(path)), type);
}

export function sectionSymbol(href?: string) {
  return href && routes.get(trimSlash(href));
}
