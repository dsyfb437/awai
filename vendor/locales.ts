import { spawnSync } from 'node:child_process';
import { existsSync, appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import type { AstroIntegration } from 'astro';
import type configBuilder from './integration/utils/configBuilder';
import { languageOf, prefixFor, type Locale } from '../src/i18n/locales.ts';

type Config = ReturnType<typeof configBuilder>;

// Each locale is a real static build. Keeping the collection and Pagefind
// stores apart also keeps previews and drafts out of a sibling edition.
export function selectEdition({ SITE, I18N, METADATA }: Config) {
  const folder = process.env.AWAI_EDITION;
  if (folder && !I18N.locales.includes(folder as Locale)) throw new Error('Unknown i18n.locales entry: ' + folder);
  I18N.rootBase = prefixFor(SITE.base || '');
  I18N.primary = I18N.language;
  if (folder) {
    I18N.folder = folder as Locale;
    I18N.language = folder;
    SITE.base = prefixFor(I18N.rootBase, folder);
  }
  for (const image of METADATA.openGraph?.images ?? []) {
    if (typeof image.url === 'string') image.url = image.url.replaceAll('{lang}', languageOf(I18N.language));
  }
  if (SITE.preset === 'demo' && METADATA.description === '用 Markdown 和 MDX 写作。') {
    METADATA.description = {
      'zh-CN': 'Awai 是一款基于 Astro 的个人博客主题，支持多语言写作和全文搜索。可以在建站向导里用自己的文章试排。',
      en: 'Awai is an Astro theme for personal blogs with multilingual publishing and full-text search. Preview your own posts in the setup wizard.',
      ja: 'Awai は多言語での執筆と全文検索に対応した個人ブログ向けの Astro テーマです。セットアップウィザードでご自分の記事のレイアウトを試せます。',
      'zh-TW': 'Awai 是一款以 Astro 打造的個人部落格主題，支援多語言寫作和全文搜尋。可以在建站精靈中用自己的文章試排。',
    }[languageOf(I18N.language)];
  }
  return folder;
}

export function localeBuild({ I18N, SITE }: Config): AstroIntegration {
  return {
    name: 'awai:languages',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        if (I18N.folder || !I18N.locales.length) return;
        const root = fileURLToPath(dir);
        for (const folder of I18N.locales) {
          const output = join(root, folder);
          if (existsSync(output)) throw new Error('Reserved language path /' + folder + '/ is already in use');
          logger.info('Building ' + folder);
          const cli = resolve('node_modules/astro/bin/astro.mjs');
          const result = spawnSync(process.execPath, [cli, 'build', '--force', '--outDir', output], {
            stdio: 'inherit',
            env: { ...process.env, AWAI_EDITION: folder },
          });
          if (result.error) throw result.error;
          if (result.status !== 0) throw new Error('Failed to build ' + folder);
          const index = join(output, 'sitemap-index.xml');
          if (!existsSync(index)) continue;
          const url = new URL(prefixFor(SITE.base || '', folder) + '/sitemap-index.xml', SITE.site).href;
          appendFileSync(join(root, 'robots.txt'), '\nSitemap: ' + url + '\n');
          const original = join(root, 'sitemap-index.xml');
          const entries = readFileSync(index, 'utf8').match(/<sitemap>[\s\S]*?<\/sitemap>/g) ?? [];
          if (entries.length && existsSync(original)) {
            const source = readFileSync(original, 'utf8');
            writeFileSync(
              original,
              source.replace('</sitemapindex>', () => entries.join('') + '</sitemapindex>')
            );
          }
        }
      },
    },
  };
}
