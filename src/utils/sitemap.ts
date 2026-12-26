import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import sitemap from '@astrojs/sitemap';

// Astro's sitemap integration gets route names, not the final robots metadata.
// Check the generated page so per-post overrides and private pages are respected.
export function siteMapIntegrations(filter?: (url: string) => boolean): AstroIntegration[] {
  let output = '';
  let base = '';
  let considered = 0;
  let included = 0;
  return [
    {
      name: 'awai:sitemap-paths',
      hooks: {
        'astro:build:start': () => {
          considered = 0;
          included = 0;
        },
        'astro:config:done': ({ config }) => {
          output = fileURLToPath(config.outDir);
          base = config.base.replace(/\/$/, '');
        },
      },
    },
    sitemap({
      filter(url) {
        considered++;
        if (filter && !filter(url)) return false;
        const pathname = new URL(url).pathname;
        if (base && pathname !== base && !pathname.startsWith(base + '/')) return false;
        const slug = decodeURIComponent(pathname.slice(base.length));
        const file = join(output, slug, slug.endsWith('.html') ? '' : 'index.html');
        if (relative(output, file).startsWith('..') || !existsSync(file)) return false;
        const head = readFileSync(file, 'utf8').split('</head>', 1)[0];
        const indexable = !/<meta\b(?=[^>]*\bname=["']robots["'])(?=[^>]*\bcontent=["'][^"']*\bnoindex\b)/i.test(head);
        if (indexable) included++;
        return indexable;
      },
    }),
    {
      name: 'awai:empty-sitemap',
      hooks: {
        'astro:build:done': ({ dir }) => {
          // @astrojs/sitemap skips writing a file when every page is noindex.
          // Keep the existing footer URL valid without listing any private routes.
          const index = new URL('sitemap-index.xml', dir);
          if (considered && !included && !existsSync(index)) {
            writeFileSync(
              index,
              '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"/>\n'
            );
          }
        },
      },
    },
  ];
}
