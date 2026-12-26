import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { AstroIntegration } from 'astro';

// Optional entry points belong to the site's profile. A stock blog needs
// neither a client runtime nor placeholder files for this feature.
export function siteExtensions(profile: string): AstroIntegration {
  return {
    name: 'awai-site-extensions',
    hooks: {
      'astro:config:setup'({ injectScript }) {
        const entries = [];
        for (const name of ['client', 'post']) {
          const files = [name + '.js', name + '.ts'].filter((file) => existsSync(join(profile, 'extensions', file)));
          if (files.length > 1) throw new Error('site/extensions/ 中请只保留一份 ' + name + '.js 或 ' + name + '.ts');
          if (files.length) entries.push(name + ': () => import("~site/extensions/' + files[0] + '")');
        }
        if (entries.length)
          injectScript(
            'page',
            'import { install } from "~/scripts/site-extensions";\ninstall({' + entries.join(',') + '});'
          );
      },
    },
  };
}
