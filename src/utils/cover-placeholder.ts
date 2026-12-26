import { publicDir, root } from 'astro:config/server';
import { realpath } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const previews = new Map<string, Promise<string | undefined>>();

async function preview(file: string) {
  const { default: sharp } = await import('sharp');
  const data = await sharp(file).rotate().resize(24, 14).blur(1).webp({ quality: 45 }).toBuffer();
  return 'data:image/webp;base64,' + data.toString('base64');
}

// Only read an existing raster file inside public/ or the posts collection.
// Remote covers never incur a second request for a placeholder.
export async function coverPlaceholder(source: string | undefined, cover: string) {
  if (!/^(?:\/(?!\/)|\.\.?\/)/.test(cover) || !/\.(png|jpe?g|webp|avif|gif)$/i.test(cover)) return;
  try {
    let base: string;
    let target: string;
    if (cover.startsWith('/')) {
      base = fileURLToPath(publicDir);
      target = path.resolve(base, '.' + decodeURIComponent(cover));
    } else {
      if (!source) return;
      const post = path.resolve(fileURLToPath(root), source).replaceAll('\\', '/');
      const directoryMatch = post.match(/^(.*\/src\/content\/(?:locales\/[^/]+\/)?posts)\//);
      if (!directoryMatch) return;
      base = directoryMatch[1];
      target = path.resolve(path.dirname(post), decodeURIComponent(cover));
    }
    const [directory, file] = await Promise.all([realpath(base), realpath(target)]);
    const relative = path.relative(directory, file);
    if (relative.startsWith('..') || path.isAbsolute(relative)) return;
    if (!previews.has(file)) previews.set(file, preview(file));
    return await previews.get(file);
  } catch {
    // A missing optional preview must not prevent the original from loading.
    return;
  }
}
