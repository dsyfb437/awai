import { dev } from 'astro';
import { readFileSync } from 'node:fs';
import { load } from 'js-yaml';

process.env.AWAI_DRAFTS = '1';
const server = await dev({ server: { host: '127.0.0.1', port: 4326 }, cacheDir: './.astro/draft-preview' });
const { site } = load(readFileSync('site/config.yaml', 'utf8'));
const { origin } = new URL(server.resolvedUrls.local[0] ?? 'http://127.0.0.1:' + server.address.port);
const base = (site?.base ?? '/').split('/').filter(Boolean);
console.log('草稿入口  ' + [origin, ...base, '__drafts', ''].join('/'));
