import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import sirv from 'sirv';
import type { AstroIntegration } from 'astro';
import { close, createIndex } from 'pagefind';

export default function siteSearch(hideSpoilers: boolean): AstroIntegration {
  return {
    name: 'site-search',
    hooks: {
      'astro:server:setup': ({ server }) => {
        // Reuse the last production index during local editing. Titles always come from live Markdown.
        server.middlewares.use('/pagefind', sirv(join(process.cwd(), 'dist', 'pagefind'), { dev: true }));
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
        } finally {
          await close();
        }
      },
    },
  };
}
