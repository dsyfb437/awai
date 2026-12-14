import { demoComments } from './sections';
import * as profile from './services';
import { resolveServices, type Services, type Counter } from '../src/utils/comment-services';
const { commentOrder, randomCoverProviders, twikoo, giscus } = profile;
const services: Partial<Services> & { viewCounter?: Counter | 'auto' | 'none' } = profile;

// 这里设置文章页末的默认许可。单篇可以用 licenseName 和 licenseUrl 覆盖。
export const license = {
  enable: true,
  name: 'CC BY-NC-SA 4.0',
  url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
};

export type { CommentService } from '../src/utils/comment-services';
// Older profiles only defined Twikoo and Giscus. Missing optional services stay off.
const { services: commentServices, views: postViewService } = resolveServices(
  commentOrder,
  {
    twikoo,
    giscus,
    waline: services.waline ?? { serverURL: '' },
    artalk: { server: services.artalk?.server ?? '', site: services.artalk?.site ?? '' },
    disqus: services.disqus ?? { shortname: '' },
  },
  services.viewCounter ?? 'auto'
);
export { commentServices, postViewService };
export const commentsEnabled = commentServices.length > 0 || demoComments;

export function coverSources(cover: string, id: string): string[] {
  if (cover !== 'api') return [];
  const seed = Math.abs(id.split('').reduce((hash, char) => (Math.imul(hash, 31) + char.charCodeAt(0)) | 0, 0));
  return randomCoverProviders.map((source) => {
    const url = new URL(source);
    if (seed) url.searchParams.set('v', String(seed));
    return url.href;
  });
}

// false 会将有口令的文章从发布集合中移除。true 时标题、摘要和提示是公开的。
export const includeProtectedPosts = true;
