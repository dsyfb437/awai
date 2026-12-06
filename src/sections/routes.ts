import path from 'node:path';
import configBuilder, { type Config } from '../../vendor/integration/utils/configBuilder';
import loadConfig from '../../vendor/integration/utils/loadConfig';
import { postRoutePrefix } from '../utils/blog-routes';
import type { AstroIntegration } from 'astro';
import { commentsEnabled } from '../../site/settings';
import { activity, enabledSections, type Section } from '../../site/sections';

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
      'astro:config:setup': async ({ injectRoute }) => {
        const config = (await loadConfig(path.join(root, 'site/config.yaml'))) as Config;
        const { APP_BLOG: blog } = configBuilder(config);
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
        for (const section of enabledSections) {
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
