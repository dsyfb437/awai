import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import sharp from 'sharp';
import { cacheCover } from '../src/utils/cover-cache.ts';

const providers = ['https://images.example.org/random?v=13', 'https://other.example.org/random?v=13'];
const picture = async (width = 1600, color = 'teal') => {
  const bytes = await sharp({ create: { width, height: 900, channels: 3, background: color } })
    .jpeg()
    .toBuffer();
  return new Response(bytes, { headers: { 'content-type': 'image/jpeg' } });
};
async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'awai-images-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const dir = join(root, 'private');
  return {
    dir,
    file: async () => join(dir, (await readdir(dir))[0]),
    build: (request, out = 'site', urls = providers) => cacheCover(urls, dir, join(root, out), request),
    read: (name, out = 'site') => readFile(join(root, out, name)),
  };
}

test('cache generates responsive WebP files and reuses them across output directories', async (t) => {
  const { build, read, file } = await fixture(t);
  const calls = [];
  const cached = await build((url, options) => {
    calls.push([url.href, options.redirect]);
    if (calls.length === 1) return new Response(null, { status: 302, headers: { location: '/cover.jpg' } });
    return picture();
  });
  assert.deepEqual(calls, [
    [providers[0], 'manual'],
    ['https://images.example.org/cover.jpg', 'manual'],
  ]);
  assert.deepEqual(
    cached.variants.map((v) => v.width),
    [320, 480, 640, 768, 960, 1184, 1440]
  );
  assert.match(cached.placeholder, /^data:image\/webp;base64,/);
  assert.doesNotMatch(await readFile(await file(), 'utf8'), /example\.org/);
  let hits = 0;
  const next = await build(() => {
    hits++;
  }, 'en');
  assert.equal(hits, 0);
  assert.deepEqual(cached, next);
  for (const { width, name } of cached.variants) {
    const body = await read(name);
    const image = await sharp(body).metadata();
    assert.equal(image.format, 'webp');
    assert.equal(image.width, width);
    assert.equal(image.height, Math.round((width * 9) / 16));
    assert.deepEqual(await read(name, 'en'), body);
  }
});

test('expiration keeps a working copy offline, refreshes on recovery and replaces a broken entry', async (t) => {
  const { dir, build, file } = await fixture(t);
  const first = await build(() => picture(400));
  assert.deepEqual(
    first.variants.map((v) => v.width),
    [320, 400]
  );
  const old = new Date(Date.now() - 8 * 86400_000);
  await utimes(await file(), old, old);
  const offline = await build(() => {
    throw new Error('offline');
  });
  assert.deepEqual(offline, first);
  const changed = await build(() => picture(400, 'red'));
  assert.notEqual(changed.variants[0].name, first.variants[0].name);
  assert.equal((await readdir(dir)).length, 1);
  await writeFile(await file(), '{');
  assert.deepEqual(await build(() => picture(400)), first);
});

test('invalid, oversized and cross-origin responses never become published covers', async (t) => {
  const { build } = await fixture(t);
  const attempts = [];
  const redirect = await build((url) => {
    attempts.push(url.href);
    if (url.href === providers[0]) return Response.redirect('https://untrusted.example.org/cover.jpg');
    return picture(200);
  });
  assert.deepEqual(attempts, providers);
  assert.deepEqual(
    redirect.variants.map((v) => v.width),
    [200]
  );
  const only = providers.slice(0, 1);
  const invalid = [
    () => new Response('missing', { status: 404 }),
    () => new Response('<svg/>', { headers: { 'content-type': 'image/png' } }),
    () => new Response('<html/>'),
    () => new Response(new Uint8Array(8 * 1024 * 1024 + 1), { headers: { 'content-type': 'image/webp' } }),
    () => new Response(null, { status: 302, headers: { location: '/loop' } }),
    async () => {
      throw new Error('network down');
    },
  ];
  for (const request of invalid) assert.equal(await build(request, 'site', only), undefined);
  let hits = 0;
  await build(
    () => {
      hits++;
    },
    'site',
    ['http://example.org/image', 'https://user:pass@example.org/image']
  );
  assert.equal(hits, 0);
});
