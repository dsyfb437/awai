import { existsSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import sitemap from '@astrojs/sitemap';

// Astro's sitemap integration gets route names, not the final robots metadata.
// Check the generated page so per-post overrides and private pages are respected.
export function siteMapIntegrations(filter?: (url: string) => boolean): AstroIntegration[] {
  let output = '';
  let base = '';
  return [
    {
      name: 'awai:sitemap-paths',
      hooks: {
        'astro:config:done': ({ config }) => {
          output = fileURLToPath(config.outDir);
          base = config.base.replace(/\/$/, '');
        },
      },
    },
    sitemap({
      filter(url) {
        if (filter && !filter(url)) return false;
        const pathname = new URL(url).pathname;
        if (base && pathname !== base && !pathname.startsWith(base + '/')) return false;
        const slug = decodeURIComponent(pathname.slice(base.length));
        const file = join(output, slug, slug.endsWith('.html') ? '' : 'index.html');
        if (relative(output, file).startsWith('..') || !existsSync(file)) return false;
        const head = readFileSync(file, 'utf8').split('</head>', 1)[0];
        return !/<meta\b(?=[^>]*\bname=["']robots["'])(?=[^>]*\bcontent=["'][^"']*\bnoindex\b)/i.test(head);
      },
    }),
  ];
}
