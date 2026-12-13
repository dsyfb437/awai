import { demoComments } from './sections';
import { commentOrder, giscus, randomCoverProviders, twikoo } from './services';

// 这里设置文章页末的默认许可。单篇可以用 licenseName 和 licenseUrl 覆盖。
export const license = {
  enable: true,
  name: 'CC BY-NC-SA 4.0',
  url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
};

export type CommentService = 'twikoo' | 'giscus';
export const commentServices = [...new Set(commentOrder)].filter((service) =>
  service === 'twikoo'
    ? Boolean(twikoo.envId)
    : Boolean(giscus.repo && giscus.repoId && giscus.category && giscus.categoryId)
);
export const commentsEnabled = commentServices.length > 0 || demoComments;
export const postViewService = commentServices.includes('twikoo') ? twikoo.envId.trim() : '';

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
