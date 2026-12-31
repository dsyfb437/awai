// The official sites have distinct origins. A template user's build doesn't
// depend on these environment variables or publish either site's settings.
import pkg from '../package.json' with { type: 'json' };

export type Target = 'demo' | 'docs';
export const target = process.env.AWAI_SHOWCASE;
export const handbook = target === 'docs';
export const showcase = target === 'demo';

export function siteOrigin(kind: Target) {
  const key = kind === 'demo' ? 'AWAI_DEMO_URL' : 'AWAI_DOCS_URL';
  const raw = process.env[key]?.trim();
  if (!raw && process.env.VERCEL) throw new Error('Set ' + key + ' to the public origin of the ' + kind + ' site.');
  const url = new URL(raw || 'http://127.0.0.1:' + (kind === 'demo' ? '4411' : '4412'));
  if (
    (url.protocol !== 'https:' &&
      !(url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname))) ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  )
    throw new Error(key + ' expects a bare HTTPS origin or local preview URL.');
  return url.origin;
}

export function siteLink(kind: Target, route = '', locale = process.env.AWAI_EDITION) {
  const parts = [locale, route]
    .filter(Boolean)
    .join('/')
    .replace(/^\/+|\/+$/g, '');
  return siteOrigin(kind) + '/' + (parts ? parts + '/' : '');
}

// Both locales use the same unconfigured archive as the setup wizard.
export function starterLink() {
  return siteLink('demo', 'setup', '') + 'awai-v' + pkg.version + '.zip';
}

// Published chapter sources also serve as Markdown on GitHub. Map their
// example links at render time, including links to the old setup page.
export function exampleLink(href: string) {
  if (handbook && href === 'https://github.com/dsyfb437/awai/archive/refs/heads/main.zip') return starterLink();
  const base = 'https://azusaaa.com/awai/';
  if ((!handbook && !showcase) || !href.startsWith(base)) return href;
  const url = new URL(href);
  const relative = url.pathname.slice('/awai/'.length);
  const lang = relative.startsWith('en/') ? 'en' : '';
  const slug = relative.replace(/^en\//, '').replace(/\/$/, '');
  const target =
    slug === 'guide/preview'
      ? siteLink('demo', 'setup', lang)
      : slug === 'guide' || slug.startsWith('guide/')
        ? siteLink('docs', slug.slice(6), lang)
        : siteLink('demo', slug, lang);
  return target + url.search + url.hash;
}
