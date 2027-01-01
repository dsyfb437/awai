// The official sites have distinct origins. A template user's build doesn't
// depend on these environment variables or publish either site's settings.
import pkg from '../package.json' with { type: 'json' };

export type Target = 'demo' | 'docs';
export const target = process.env.AWAI_SHOWCASE;
export const handbook = target === 'docs';
export const showcase = target === 'demo';

// The official guestbook and view counters were created under /awai/ on Pages.
// Twikoo keys retain the original /awai/ and /awai/en/ paths.
export const threadPrefix = showcase && process.env.AWAI_DEMO_TWIKOO?.trim() ? '/awai' : '';

export function showcaseAnalytics(kind: Target, env = process.env) {
  if (env.VERCEL_ENV && env.VERCEL_ENV !== 'production') return;
  const key = kind === 'docs' ? 'AWAI_DOCS_UMAMI' : 'AWAI_DEMO_UMAMI';
  const raw = env[key]?.trim();
  if (!raw) return;
  const { scriptUrl, websiteId } = JSON.parse(raw);
  const url = new URL(scriptUrl);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash)
    throw new Error(key + ' expects a public HTTPS script URL');
  if (typeof websiteId !== 'string' || !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(websiteId))
    throw new Error(key + ' expects a valid Umami website ID');
  return { scriptUrl: url.href, websiteId, excludeSearch: true, keepCampaigns: true, doNotTrack: true };
}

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

// The primary edition lives in src/content. Only the two official sites
// publish it below /zh/ instead of the owner's configured base.
export function editionPath(folder = process.env.AWAI_EDITION) {
  return folder || (handbook || showcase ? 'zh' : '');
}

export function siteLink(kind: Target, route = '', locale = editionPath()) {
  const parts = [locale, route]
    .filter(Boolean)
    .join('/')
    .replace(/^\/+|\/+$/g, '');
  return siteOrigin(kind) + '/' + (parts ? parts + '/' : '');
}

// The wizard and handbook already served this revision as awai-v1.11.0.zip.
// Updating the two sites must not replace the contents of a published download.
export const publishedStarter = pkg.version === '1.11.0' ? '535872dd53e5b69212ddb39ee9a0eda79ec6b6e4' : '';

// Both locales use the same unconfigured archive as the setup wizard.
export const starterPath = '/setup/awai-v' + pkg.version + '.zip';
export function starterLink() {
  return siteOrigin('demo') + starterPath;
}

// GitHub renders the public URLs. Local builds point the same examples at
// their sibling site, retaining deep links (including the setup wizard).
export function exampleLink(href: string) {
  if (!handbook && !showcase) return href;
  if (href === 'https://awai-demo.vercel.app/setup/awai.zip') return starterLink();
  for (const kind of ['demo', 'docs'] as const) {
    const base = 'https://awai-' + kind + '.vercel.app/';
    if (href.startsWith(base)) return siteOrigin(kind) + href.slice(base.length - 1);
  }
  return href;
}
