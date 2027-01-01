import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { starterPath } from '../vendor/showcase.ts';

// Local equivalent of Vercel's locale negotiation. Only the bare home URL
// negotiates. Following a shared link must never change its language.
export function homeLocale(header = '') {
  let best = 0;
  let locale = 'en';
  for (const item of header.split(',')) {
    const [tag, weight] = item
      .trim()
      .toLowerCase()
      .split(/\s*;\s*q\s*=\s*/);
    const lang = tag.split('-')[0];
    const q = weight === undefined ? 1 : Number(weight);
    if ((lang === 'zh' || lang === 'en') && q > best && q <= 1) {
      locale = lang;
      best = q;
    }
  }
  return locale;
}

// Old Chinese links were unprefixed. Limit the compatibility rule to the
// paths built by the site, after trying shared files such as /setup/*.zip.
export function legacySource(out) {
  const names = readdirSync(join(out, 'zh'))
    .filter((name) => name !== 'index.html' && /^[a-zA-Z0-9_][\w.-]*$/.test(name))
    .map((name) => name.replaceAll('.', '\\.'));
  return '^/((?:' + names.join('|') + ')(?:/.*)?)$';
}

export const homeHeaders = { 'Cache-Control': 'private, no-store', Vary: 'Accept-Language' };

// Markdown on GitHub can keep a single URL across releases.
export const starterHeaders = { Location: starterPath, 'Cache-Control': 'no-store' };

export function siteRoutes(out, kind) {
  const home = '^/(?:index[.]html)?$';
  // Vercel may choose a q=0 tag when no other locale matches.
  // Negotiate only when Chinese is acceptable. Otherwise fall through to English.
  const acceptsChinese =
    /^(?:.*,)?\s*[zZ][hH](?:-[a-zA-Z0-9-]+)?(?:\s*;\s*[qQ]\s*=\s*(?:1(?:\.0*)?|0?\.0*[1-9]\d*))?\s*(?:,.*)?$/;
  const has = [{ type: 'header', key: 'accept-language', value: acceptsChinese.source }];
  // Vercel matches complete tags. Some browsers send only a regional tag.
  const redirect = {};
  for (const tag of [
    'zh',
    'zh-CN',
    'zh-TW',
    'zh-HK',
    'zh-SG',
    'zh-MO',
    'zh-MY',
    'zh-Hans',
    'zh-Hant',
    'zh-Hans-CN',
    'zh-Hans-SG',
    'zh-Hant-TW',
    'zh-Hant-HK',
    'zh-Hant-MO',
    'en',
    'en-US',
    'en-GB',
    'en-AU',
    'en-CA',
    'en-IN',
    'en-NZ',
    'en-SG',
    'en-HK',
  ]) {
    redirect[tag] = '/' + tag.slice(0, 2) + '/';
  }
  return [
    { src: home, headers: homeHeaders, continue: true },
    { src: home, has, locale: { redirect }, continue: true },
    { src: home, status: 307, headers: { Location: '/en/' } },
    { src: '^/(en|zh)$', status: 308, headers: { Location: '/$1/' } },
    {
      src: '^/(?:en|zh)/_astro/(.*)$',
      headers: { 'Cache-Control': 'public, max-age=31536000, immutable' },
      continue: true,
    },
    ...(kind === 'demo'
      ? [
          { src: '^/setup/awai[.]zip$', status: 307, headers: starterHeaders },
          {
            src: '^/setup/awai-upgrade[.]mjs$',
            headers: { 'Content-Disposition': 'attachment; filename="awai-upgrade.mjs"', 'Cache-Control': 'no-cache' },
            continue: true,
          },
          {
            src: '^/setup/awai-main[.]zip$',
            headers: { 'Cache-Control': 'no-cache', 'Content-Disposition': 'attachment' },
            continue: true,
          },
          {
            src: '^/setup/awai-v[^/]+[.]zip$',
            headers: { 'Access-Control-Allow-Origin': '*', 'Content-Disposition': 'attachment' },
            continue: true,
          },
        ]
      : []),
    { handle: 'filesystem' },
    { src: legacySource(out), status: 308, headers: { Location: '/zh/$1' } },
    { src: '^/zh/(.*)$', status: 404, dest: '/zh/404.html' },
    { src: '^/(.*)$', status: 404, dest: '/en/404.html' },
  ];
}
