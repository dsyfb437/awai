import type { I18NConfig } from './integration/utils/configBuilder';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { checkOutput } from '../src/utils/release-checks';
import { checkProductionAddress } from './integration/utils/config-keys';

export function releaseChecks(hosted: string[] = [], languages?: I18NConfig): AstroIntegration {
  let manifest: URL;
  let site: { site: string; base: string; trailingSlash: boolean };
  return {
    name: 'awai-doctor',
    hooks: {
      'astro:config:done': ({ config, logger }) => {
        manifest = new URL('awai-posts.json', config.cacheDir);
        const warning = checkProductionAddress(config.site, process.env.AWAI_PRODUCTION === '1');
        if (warning) logger.warn(warning);
        site = { site: config.site!, base: config.base, trailingSlash: config.trailingSlash === 'always' };
      },
      'astro:build:done': ({ dir, logger }) => {
        const sources = JSON.parse(readFileSync(manifest, 'utf8'));
        const result = checkOutput(
          fileURLToPath(dir),
          site,
          hosted,
          sources,
          languages?.folder ? [] : languages?.locales,
          !!languages?.folder
        );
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
