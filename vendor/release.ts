import { showcase, handbook } from './showcase';
import type { I18NConfig } from './integration/utils/configBuilder';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { checkOutput } from '../src/utils/release-checks';
import { checkProductionAddress } from './integration/utils/config-keys';

export function releaseChecks(hosted: string[] = [], languages?: I18NConfig, checkPosts = true): AstroIntegration {
  const english = /^en(?:-|$)/i.test(languages?.language ?? '');
  let manifest: URL;
  let site: { site: string; base: string; trailingSlash: boolean };
  return {
    name: 'awai-doctor',
    hooks: {
      'astro:config:done': ({ config, logger }) => {
        manifest = new URL('awai-posts.json', config.cacheDir);
        const warning = checkProductionAddress(config.site, process.env.AWAI_PRODUCTION === '1', english);
        if (warning) logger.warn(warning);
        site = { site: config.site!, base: config.base, trailingSlash: config.trailingSlash === 'always' };
      },
      'astro:build:done': ({ dir, logger }) => {
        const sources = checkPosts ? JSON.parse(readFileSync(manifest, 'utf8')) : undefined;
        const result = checkOutput(
          fileURLToPath(dir),
          site,
          hosted,
          sources,
          languages?.folder ? [] : languages?.locales,
          // The official builds verify alternate links together in check:showcase.
          !!languages?.folder || showcase || handbook
        );
        if (english) {
          logger.info(
            `Checks passed for ${result.posts} ${result.posts === 1 ? 'post' : 'posts'}, ${result.pages} pages and ${result.references} internal links and assets.`
          );
          return;
        }
        logger.info(
          result.posts +
            ' 篇文章与源稿一致，' +
            result.pages +
            ' 个页面、' +
            result.references +
            ' 个站内链接和资源引用通过检查。'
        );
      },
    },
  };
}
