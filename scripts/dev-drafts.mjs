import { dev } from 'astro';
import { readFileSync } from 'node:fs';
import { load } from 'js-yaml';

process.env.AWAI_DRAFTS = '1';
const server = await dev({ server: { host: '127.0.0.1', port: 4326 }, cacheDir: './.astro/draft-preview' });
const { site, i18n } = load(readFileSync('site/config.yaml', 'utf8'));
const { origin } = new URL(server.resolvedUrls.local[0] ?? 'http://127.0.0.1:' + server.address.port);
const base = (site?.base ?? '/').split('/').filter(Boolean);
const label = /^en(?:-|$)/i.test(i18n?.language ?? '') ? 'Drafts' : '草稿入口';
console.log(label + '  ' + [origin, ...base, '__drafts', ''].join('/'));
