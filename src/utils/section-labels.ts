// The route generator also imports site/sections before the virtual Astro
// config exists. Only translate the stock labels in the rendering layer.
import { sectionTitles as supplied, type Section } from '~site/sections';
import { english } from './ui';
export * from '~site/sections';
const names: Record<string, string> = {
  主题文档: 'Documentation',
  关于本站: 'About',
  项目: 'Projects',
  动态: 'Updates',
  相册: 'Gallery',
  番组计划: 'Bangumi',
  友链: 'Friends',
  书签: 'Bookmarks',
  留言: 'Guestbook',
  支持: 'Support',
};
export const sectionTitles = Object.fromEntries(
  Object.entries(supplied).map(([id, title]) => [id, english && Object.hasOwn(names, title) ? names[title] : title])
) as Record<Section, string>;
