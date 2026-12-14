import { articleCollection, dynamicCollection, projectCollection } from '~/utils/collection';
import { preset } from './preset';

// 个人内容放在各自目录中，只有顶层 examples/ 目录留给演示稿。
// 从加载器排除示例，项目详情、动态接口和搜索都使用同一批内容。
const files = (pattern: string) => (preset === 'minimal' ? [pattern, '!examples/**'] : pattern);
export const collections = {
  posts: articleCollection('./src/content/posts', files('**/*.{md,mdx}')),
  projects: projectCollection('./src/content/projects', files('**/*.{md,mdx}')),
  dynamic: dynamicCollection('./src/content/dynamic', files('**/*.md')),
};
