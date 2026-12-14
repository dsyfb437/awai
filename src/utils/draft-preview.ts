import type { AstroIntegration } from 'astro';
import path from 'node:path';

// Draft routes are registered by the development server only. No public
// collection, feed, sitemap or search index should ever need a draft flag.
export function draftPreview(root: string): AstroIntegration {
  return {
    name: 'awai-draft-preview',
    hooks: {
      'astro:config:setup': ({ command, config, injectRoute, updateConfig }) => {
        if (command !== 'dev' || process.env.AWAI_DRAFTS !== '1') return;
        const host = config.server.host;
        if (host && host !== 'localhost' && host !== '127.0.0.1') {
          throw new Error('草稿预览只允许本机访问。');
        }
        updateConfig({ server: { host: '127.0.0.1' } });
        injectRoute({ pattern: '/__drafts/[...draft]', entrypoint: path.join(root, 'src/routes/Drafts.astro') });
      },
    },
  };
}
