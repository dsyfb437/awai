import type { AstroComponentFactory } from 'astro/runtime/server/index.js';
import { I18N } from 'astrowind:config';
import { getAsset, getPermalink } from '~/utils/permalinks';

export interface Intro {
  Content: AstroComponentFactory;
  frontmatter: {
    title?: string;
    height?: 'none' | 'half' | 'full';
    avatar?: string;
    avatarLink?: string;
    background?: string;
    backgroundDark?: string;
    weather?: 'auto' | 'clear';
    opening?: 'compact' | 'split';
    subtitle?: string;
    illustration?: string;
    illustrationDark?: string;
    illustrationAlt?: string;
    description?: string;
    lang?: string;
    links?: Array<{ text: string; href: string; icon?: string }>;
    featured?: string[];
    hidden?: boolean;
  };
}
const openings = import.meta.glob<Intro>('~site/home*.md', { eager: true });
export const filename = 'home' + (I18N.folder ? '.' + I18N.folder : '') + '.md';
export const configuredHome = Object.entries(openings).find(([key]) => key.endsWith('/' + filename))?.[1];

const meta = configuredHome?.frontmatter;
export const height = meta?.hidden && meta.height !== undefined ? 'none' : meta?.height;
if (height !== undefined && height !== 'none' && height !== 'half' && height !== 'full') {
  throw new Error(filename + ' — height: none | half | full');
}
export const hasProfile = height === 'half' || height === 'full';

export function toHref(input: string) {
  const href = input.trim();
  if (/^(?:https?:\/\/|mailto:|#)/i.test(href)) return href;
  if (!href || /^(?:\/\/|[a-z][a-z\d+.-]*:)|\\|(?:^|\/)\.\.(?:\/|$)/i.test(href))
    throw new Error(filename + ' 链接无效 ' + href);
  const [path, suffix] = href.split(/(?=[?#])(.+)/);
  // A file such as /rss.xml uses the locale base but never a page's trailing slash.
  const target = /\.[a-z][a-z0-9]*$/i.test(path) ? getAsset(path) : getPermalink(path);
  return target + (suffix ?? '');
}
export function imagePath(value: string) {
  const path = typeof value === 'string' ? value.trim() : '';
  if (/^https:\/\/[^/]/i.test(path)) {
    const url = new URL(path);
    if (!url.username && !url.password) return url.href;
  }
  if (/^\/[^/]/.test(path) && !/[\\?#]|(?:^|\/)\.{1,2}(?:\/|$)/.test(decodeURIComponent(path))) return getAsset(path);
  throw new Error(filename + ' 中的图片请填写 / 开头的本地路径或 HTTPS 地址。');
}
