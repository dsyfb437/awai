import { publicDir } from 'astro:config/server';
import { readdir, readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { albums } from '~site/sections';

type Photo = { src: string; alt: string };

async function scannedPhotos(slug: string) {
  if (!/^[\p{L}\p{N}_-]+$/u.test(slug)) throw new Error('相册目录名不合法：' + slug);
  const root = await realpath(fileURLToPath(publicDir));
  const folder = await realpath(path.join(root, 'gallery', slug));
  if (!folder.startsWith(root + path.sep)) throw new Error('相册目录必须位于 public/ 内：' + slug);
  const files = (await readdir(folder, { withFileTypes: true }))
    .filter((item) => item.isFile())
    .map((item) => item.name);
  const cover = (name: string) => Number(/^cover\./i.test(name));
  const photos: Photo[] = files
    .filter((name) => !name.startsWith('.') && /\.(png|jpe?g|webp|gif|avif)$/i.test(name))
    .sort((a, b) => cover(b) - cover(a) || a.localeCompare(b, 'zh-CN', { numeric: true }))
    .map((name) => ({ src: 'gallery/' + slug + '/' + encodeURIComponent(name), alt: path.parse(name).name }));
  if (!files.includes('urls.txt')) return photos;

  const lines = (await readFile(path.join(folder, 'urls.txt'), 'utf8')).split(/\r?\n/);
  for (const [index, line] of lines.entries()) {
    const value = line.trim();
    if (!value || value.startsWith('#')) continue;
    const [src, ...caption] = value.split(/\s+/);
    if (!URL.canParse(src) || new URL(src).protocol !== 'https:') {
      throw new Error('gallery/' + slug + '/urls.txt 第 ' + (index + 1) + ' 行需要 HTTPS 图片网址。');
    }
    photos.push({ src, alt: caption.join(' ') });
  }
  return photos;
}

export function getAlbums() {
  return Promise.all(
    albums.map(async (album) => {
      const photos = [...(album.photos ?? []), ...(album.scan ? await scannedPhotos(album.slug) : [])];
      const seen = new Set<string>();
      return {
        ...album,
        photos: photos.filter((photo) => {
          if (seen.has(photo.src)) return false;
          seen.add(photo.src);
          return true;
        }),
      };
    })
  );
}
