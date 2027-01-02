import { copyText } from './copy.ts';
import type { TrialPost } from './parse';

export type SourcePost = Omit<TrialPost, 'tokens'>;
export interface Starter {
  name: string;
  language?: string;
  author: string;
  description: string;
  address: string;
  sections: string[];
  opening?: 'none' | 'compact' | 'shoreline' | 'half' | 'full';
  background?: 'sea' | 'sky' | 'plain' | { image: Blob; dark?: Blob };
  avatar?: Blob;
  appearance: string;
  posts: SourcePost[];
  pictures: Map<string, File>;
  publish: boolean;
  today: string;
}

export const imagePattern = /\.(?:jpe?g|png|webp|gif|avif)$/i;

// Matching is limited to files that the reader picked. A URL is never a file name.
export function imageName(path: string) {
  if (!path || /^(?:[a-z][\w+.-]*:|[\\/]{2})/i.test(path.trim())) return '';
  const name = path.split(/[?#]/)[0].split(/[\\/]/).pop() || '';
  try {
    return decodeURIComponent(name).toLowerCase();
  } catch {
    return name.toLowerCase();
  }
}

export function listedPictures(posts: SourcePost[], pictures: Map<string, File>) {
  const selected = new Map<string, File>();
  const missing = new Set<string>();
  for (const post of posts) {
    for (const href of [post.image, ...post.pictures.map((i) => i.href)]) {
      const name = imageName(href);
      if (!name) continue;
      const file = pictures.get(name);
      if (file) selected.set(name, file);
      else missing.add(name);
    }
  }
  return { selected, missing: [...missing] };
}

export function destination(value: string) {
  if (!value.trim()) return { site: 'https://example.org', base: '/' };
  const message = copyText(
    '请填完整的 http 或 https 网址，可带子目录。暂时没有可以留空。',
    'Enter a complete HTTP or HTTPS URL, including any subdirectory, or leave this blank.'
  );
  let link: URL;
  try {
    link = new URL(value.trim());
  } catch {
    throw new Error(message);
  }
  if (
    !/^https?:\/\/[^/]/i.test(value) ||
    link.username ||
    link.password ||
    /[?\\#\s]/.test(value) ||
    /(?:^|\/)\.{1,2}(?:\/|$)/.test(value) ||
    /\/\/|%2f|%5c|%2e/i.test(link.pathname)
  )
    throw new Error(message);
  return { site: link.origin, base: link.pathname.replace(/\/?$/, '/') };
}
