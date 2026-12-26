import { dev } from 'astro';
import { languages } from '../src/i18n/locales.ts';

const locale = process.argv[2];
if (process.argv.length !== 3 || !Object.hasOwn(languages, locale)) {
  throw new Error('npm run dev:locale -- <en|ja|zh-CN|zh-TW>');
}
process.env.AWAI_EDITION = locale;
await dev({ server: { host: '127.0.0.1', port: 4327 }, cacheDir: './.astro/preview-' + locale });
