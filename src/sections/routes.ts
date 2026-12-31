import { showcase } from '../../vendor/showcase';
import path from 'node:path';
import type configBuilder from '../../vendor/integration/utils/configBuilder';
import { postRoutePrefix } from '../utils/blog-routes';
import type { AstroIntegration } from 'astro';
import { commentsEnabled } from '../../site/settings';
import { activity, enabledSections, type Section } from '../../site/sections';

export function articleRoutes(root: string, blog: ReturnType<typeof configBuilder>['APP_BLOG']): AstroIntegration {
  return {
    name: 'awai-articles',
    hooks: {
      'astro:config:setup': ({ injectRoute }) => {
        const listPath = blog.list.pathname.split('/').filter(Boolean).join('/');
        const hasList = blog.isEnabled && blog.list.isEnabled;
        if (hasList)
          injectRoute({
            pattern: '/' + [listPath, '[...page]'].filter(Boolean).join('/'),
            entrypoint: path.join(root, 'src/routes/PostList.astro'),
          });
        if (!hasList || listPath)
          injectRoute({ pattern: '/', entrypoint: path.join(root, 'src/routes/HomeRedirect.astro') });
        if (blog.isEnabled && blog.post.isEnabled)
          injectRoute({
            pattern: '/' + postRoutePrefix(blog.post.permalink) + '/[...slug]',
            entrypoint: path.join(root, 'src/routes/Post.astro'),
          });
      },
    },
  };
}

export function sectionRoutes(root: string): AstroIntegration {
  const routes: Partial<Record<Section, string[]>> = {
    guide: ['guide', 'guide/[chapter]'],
    projects: ['projects', 'projects/[...slug]'],
    gallery: ['gallery', 'gallery/[album]'],
    dynamic: ['dynamic', 'dynamic/comments', 'api/dynamic.json'],
  };
  const shared: Record<string, string> = { friends: 'directory', booknav: 'directory' };
  return {
    name: 'blog-sections',
    hooks: {
      'astro:config:setup': ({ injectRoute }) => {
        for (const endpoint of [
          'api/allPostMeta.json',
          'api/site-stats.json',
          'api/cards/[kind].svg',
          'llms.txt',
          'og/[...slug]',
        ])
          injectRoute({ pattern: '/' + endpoint, entrypoint: path.join(root, 'src/sections', endpoint + '.ts') });
        injectRoute({ pattern: '/404', entrypoint: path.join(root, 'src/sections/404.astro') });
        for (const section of enabledSections) {
          if (section === 'guide' && showcase) {
            injectRoute({
              pattern: '/api/awai-preview.json',
              entrypoint: path.join(root, 'src/sections/api/awai-preview.json.ts'),
            });
            injectRoute({ pattern: '/setup', entrypoint: path.join(root, 'src/sections/setup.astro') });
            injectRoute({
              pattern: '/guide/[...chapter]',
              entrypoint: path.join(root, 'src/sections/guide-redirect.astro'),
            });
            continue;
          }
          for (const pattern of routes[section] ?? [section]) {
            if (pattern === 'dynamic/comments' && (!activity.showComments || !commentsEnabled)) continue;
            const file = shared[pattern] ?? pattern;
            injectRoute({
              pattern: '/' + pattern,
              entrypoint: path.join(root, 'src/sections', file + (file.endsWith('.json') ? '.ts' : '.astro')),
            });
          }
        }
      },
    },
  };
}
