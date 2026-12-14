import { articleCollection, dynamicCollection, projectCollection } from '~/utils/collection';
import { preset } from './preset';

export const collections = {
  posts: articleCollection('./src/content/posts', preset === 'minimal' ? ['**/*.{md,mdx}', '!examples/**'] : undefined),
  projects: projectCollection('./src/content/projects'),
  dynamic: dynamicCollection('./src/content/dynamic'),
};
