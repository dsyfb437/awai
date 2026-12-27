import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, stat, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const lifetime = 7 * 86400_000;
const maxBytes = 8 * 1024 * 1024;
const widths = [320, 480, 640, 768, 960, 1184, 1440];
const hash = (value: string | Buffer) => createHash('sha256').update(value).digest('hex').slice(0, 24);
type Picture = { width: number; data: string };
type Entry = { pictures: Picture[]; preview: string };

// Only the configured HTTPS endpoint may receive requests. Do not follow
// redirects to arbitrary hosts or interpret an article's image URL here.
async function download(source: string, request: typeof fetch) {
  const origin = new URL(source);
  if (origin.protocol !== 'https:' || origin.username || origin.password) throw new Error('Expected an HTTPS provider');
  let url = origin;
  const signal = AbortSignal.timeout(8000);
  for (let step = 0; step <= 3; step++) {
    const response = await request(url, { redirect: 'manual', signal });
    try {
      const location = response.headers.get('location');
      if (location && [301, 302, 303, 307, 308].includes(response.status)) {
        url = new URL(location, url);
        if (url.origin !== origin.origin || url.username || url.password) throw new Error('Untrusted redirect');
        continue;
      }
      if (
        !response.ok ||
        !response.body ||
        !/^image\/(?:png|jpeg|webp|avif)(?:;|$)/i.test(response.headers.get('content-type') ?? '')
      )
        throw new Error('Expected a static picture');
      if (Number(response.headers.get('content-length')) > maxBytes) throw new Error('Cover too large');
      const chunks: Uint8Array[] = [];
      let size = 0;
      for await (const chunk of response.body) {
        size += chunk.length;
        if (size > maxBytes) throw new Error('Cover too large');
        chunks.push(chunk);
      }
      return Buffer.concat(chunks);
    } finally {
      await response.body?.cancel().catch(() => {});
    }
  }
  throw new Error('Too many redirects');
}

async function encode(bytes: Buffer): Promise<Entry> {
  const { default: sharp } = await import('sharp');
  // Reject markup before invoking the image decoder, even with a forged MIME type.
  const magic = bytes.toString('ascii', 4, 12);
  if (
    !(bytes[0] === 0xff && bytes[1] === 0xd8) &&
    !bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) &&
    !(bytes.toString('ascii', 0, 4) === 'RIFF' && magic.endsWith('WEBP')) &&
    !magic.startsWith('ftypavif')
  )
    throw new Error('Expected a raster image');
  const input = sharp(bytes, { limitInputPixels: 36_000_000, failOn: 'error' });
  const metadata = await input.metadata();
  if (!['jpeg', 'png', 'webp', 'heif'].includes(metadata.format) || (metadata.pages || 1) > 1)
    throw new Error('Unsupported cover');
  const { width, height } = metadata.autoOrient;
  const max = Math.min(width, Math.floor((height * 16) / 9), widths.at(-1)!);
  if (max < 32) throw new Error('Cover too small');
  const resized = input.rotate().resize(max, Math.round((max * 9) / 16));
  const { data, info } = await resized.raw().toBuffer({ resolveWithObject: true });
  const base = sharp(data, { raw: info });
  const pictures: Picture[] = [];
  for (const width of [...widths.filter((w) => w < max), max]) {
    const encoded = await base.clone().resize(width).webp({ quality: 80 }).toBuffer();
    pictures.push({ width, data: encoded.toString('base64') });
  }
  const preview = await base.resize(24, 14).blur(1).webp({ quality: 45 }).toBuffer();
  return { pictures, preview: preview.toString('base64') };
}

// Use one replaceable entry per post/provider. Never persist the original,
// redirect location or provider URL, and don't scatter new cache files on each refresh.
async function readEntry(file: string) {
  try {
    const { mtimeMs, size } = await stat(file);
    if (size > 12 * 1024 * 1024) return;
    const entry: Entry = JSON.parse(await readFile(file, 'utf8'));
    if (
      !Array.isArray(entry.pictures) ||
      !entry.pictures.length ||
      entry.pictures.length > widths.length ||
      ![...entry.pictures, { width: 24, data: entry.preview }].every(
        ({ width, data }) =>
          Number.isInteger(width) &&
          width > 0 &&
          width <= 1440 &&
          typeof data === 'string' &&
          /^UklGR[A-Za-z0-9+/]+=*$/.test(data) &&
          Buffer.from(data, 'base64').toString('ascii', 8, 12) === 'WEBP'
      )
    )
      return;
    return { entry, fresh: Date.now() - mtimeMs < lifetime };
  } catch {
    return;
  }
}

async function update(file: string, entry: Entry) {
  const temp = file + '.' + randomUUID();
  try {
    await writeFile(temp, JSON.stringify(entry));
    await rename(temp, file);
  } finally {
    await unlink(temp).catch(() => {});
  }
}

export async function cacheCover(sources: string[], directory: string, output: string, request = fetch) {
  const file = join(directory, hash(JSON.stringify([widths, sources])) + '.json');
  const saved = await readEntry(file);
  let entry = saved?.entry;
  if (!saved?.fresh) {
    for (const source of sources.slice(0, 3)) {
      try {
        const picture = await encode(await download(source, request));
        entry = picture;
        await mkdir(directory, { recursive: true })
          .then(() => update(file, picture))
          .catch(() => undefined);
        break;
      } catch {
        // A previously verified picture is preferable to another remote request.
        if (entry) break;
      }
    }
  }
  if (!entry) return;
  const variants = [];
  await mkdir(output, { recursive: true });
  for (const { width, data } of entry.pictures) {
    const bytes = Buffer.from(data, 'base64');
    const name = 'cover-' + hash(bytes) + '.webp';
    await writeFile(join(output, name), bytes);
    variants.push({ width, name });
  }
  return { variants, placeholder: 'data:image/webp;base64,' + entry.preview };
}
