import { getCollection, type CollectionEntry } from 'astro:content';
import type { APIContext } from 'astro';
import type { FontDetails } from 'takumi-js';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import * as fs from 'node:fs';
import { calendarDay } from '~/utils/post-date';
import { SITE, APP_BLOG, UI } from 'astrowind:config';
import { accentPair } from '~/utils/appearance';
import shore from '~/assets/shore.svg?raw';
import sharp from 'sharp';
import { generateOgImages } from '~site/sections';
const OG_FONT_FAMILY = 'Noto Sans SC';
const siteRoot = process.cwd();
// Resolve the native renderer in the site package when a separate theme builds this route.
const rendererURL = pathToFileURL(createRequire(`${siteRoot}/package.json`).resolve('takumi-js/response')).href;
const OG_FONT_DIR = `${siteRoot}/node_modules/@fontsource-variable/noto-sans-sc`;
let ogFonts: FontDetails[] | undefined;

const loadOgFonts = (): FontDetails[] => {
  if (ogFonts) return ogFonts;

  const unicodeRanges: Record<string, string> = JSON.parse(fs.readFileSync(`${OG_FONT_DIR}/unicode.json`, 'utf-8'));

  const fonts: FontDetails[] = Object.entries(unicodeRanges).map(([chunk, range]) => {
    // 键格式不统一：数字分片是 "[4]"，具名子集是裸的 "latin"，而文件名一律不带方括号
    const name = chunk.replace(/^\[|\]$/g, '');
    // rank 取该分片覆盖的最小码位，与 Takumi loadGoogleFonts 内部的取值方式一致
    const starts = range
      .split(',')
      .map((r) => Number.parseInt(r.trim().replace(/^U\+/i, ''), 16))
      .filter((n) => Number.isFinite(n));
    return {
      name,
      data: fs.readFileSync(`${OG_FONT_DIR}/files/noto-sans-sc-${name}-wght-normal.woff2`),
      subsetOf: OG_FONT_FAMILY,
      subsetRank: starts.length > 0 ? Math.min(...starts) : 0,
    };
  });

  ogFonts = fonts;
  return fonts;
};

export async function getStaticPaths() {
  if (!generateOgImages || !APP_BLOG.isEnabled || !APP_BLOG.post.isEnabled) return [];
  return (await getCollection('posts', ({ data }) => !data.draft && !data.password)).map((post) => ({
    params: { slug: post.id + '.png' },
    props: { post },
  }));
}
// Use only the local public image validated by configBuilder. Rasterize once per build.
let mark: Promise<string> | undefined;
async function loadMark() {
  const source = UI.avatar ? siteRoot + '/public/' + UI.avatar : Buffer.from(shore);
  const picture = await sharp(source, { density: 288 }).rotate().resize(144, 144).png().toBuffer();
  return 'data:image/png;base64,' + picture.toString('base64');
}

export async function GET({ props }: APIContext) {
  const { post } = props as { post: CollectionEntry<'posts'> };
  const { ImageResponse } = (await import(/* @vite-ignore */ rendererURL)) as typeof import('takumi-js/response');
  const brand = UI.avatar || SITE.preset === 'demo' ? await (mark ??= loadMark()) : '';
  const [accent] = accentPair(UI.accent);
  const line = (children: string, style: Record<string, string | number>) => ({
    type: 'div',
    props: { style, children },
  });
  return new ImageResponse(
    {
      type: 'div',
      props: {
        style: {
          width: '100%',
          height: '100%',
          padding: 64,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#f5f9fb',
          borderBottom: '12px solid ' + accent,
          color: '#253a4b',
          fontFamily: 'Noto Sans SC',
        },
        children: [
          {
            type: 'div',
            props: {
              style: { display: 'flex', alignItems: 'center', gap: 19 },
              children: [
                ...(brand
                  ? [{ type: 'img', props: { src: brand, width: 68, height: 68, style: { borderRadius: 34 } } }]
                  : []),
                line(SITE.name, { fontSize: 35, color: accent }),
              ],
            },
          },
          line(post.data.title, { fontSize: post.data.title.length > 46 ? 48 : 68, fontWeight: 700 }),
          line(
            [
              post.data.category,
              post.data.author || SITE.author || SITE.name,
              calendarDay(post.data.published, SITE.timeZone, post.data.publishedDay),
            ]
              .filter(Boolean)
              .join('   ·   '),
            { fontSize: 28 }
          ),
        ],
      },
    },
    { width: 1200, height: 630, fonts: loadOgFonts() }
  );
}
