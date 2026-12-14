import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import sirv from 'sirv';
import type { AstroIntegration } from 'astro';
import { close, createIndex } from 'pagefind';

import type { Preset } from './integration/utils/presets';

export default function siteSearch(hideSpoilers: boolean, site: Preset): AstroIntegration {
  const version = site.preset && JSON.stringify([site.preset, site.sections]);
  return {
    name: 'site-search',
    hooks: {
      'astro:server:setup': ({ server }) => {
        // Reuse the last production index during local editing. Titles always come from live Markdown.
        const dir = join(process.cwd(), 'dist', 'pagefind');
        const serve = sirv(dir, { dev: true });
        server.middlewares.use('/pagefind', async (req, res, next) => {
          // A demo index must never show sample matches after switching to a personal site.
          if (version && (await readFile(join(dir, 'awai.json'), 'utf8').catch(() => '')) !== version) return next();
          serve(req, res, next);
        });
      },
      'astro:build:done': async ({ dir }) => {
        const root = fileURLToPath(dir);
        const excludeSelectors = ['.katex', '[data-pagefind-ignore]'];
        if (hideSpoilers) excludeSelectors.push('spoiler');
        const { index, errors } = await createIndex({ excludeSelectors });
        try {
          if (!index) throw new Error(errors.join('\n'));
          const added = await index.addDirectory({ path: root });
          if (added.errors.length) throw new Error(added.errors.join('\n'));
          const bundle = await index.getFiles();
          if (bundle.errors.length) throw new Error(bundle.errors.join('\n'));
          // Finish writing the entire bundle before stopping the indexer.
          for (const file of bundle.files) {
            const destination = join(root, 'pagefind', file.path);
            await mkdir(dirname(destination), { recursive: true });
            await writeFile(destination, file.content);
          }
          if (version) await writeFile(join(root, 'pagefind', 'awai.json'), version);
        } finally {
          await close();
        }
      },
    },
  };
}
