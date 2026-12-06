import { getAsset, getPermalink, taxonomyPages } from '~/utils/permalinks';
import { enabledSections, sectionTitles, type Section } from './sections';
import { preset } from './preset';

// 站内链接用 getPermalink（会补上部署子路径），外部链接直接填 https 地址。
const link = (text: string, path: string) => ({ text, href: getPermalink(path) });
const repo = 'https://github.com/dsyfb437/awai';
const group = (text: string, ids: Section[]) => {
  const links = ids.filter((id) => enabledSections.includes(id)).map((id) => link(sectionTitles[id], id));
  return links.length ? [{ text, links }] : [];
};

export const headerData = {
  links:
    preset === 'minimal'
      ? [link('文章', '/'), link('归档', 'archive'), ...enabledSections.map((id) => link(sectionTitles[id], id))]
      : [
          link('首页', '/'),
          {
            text: '文章',
            links: [
              link('归档', 'archive'),
              ...taxonomyPages.filter((page) => page.enabled).map(({ title, path }) => link(title, path)),
              link('系列', 'series'),
            ],
          },
          ...group('社交', ['friends', 'guestbook']),
          ...group('我的', ['dynamic', 'projects', 'gallery', 'bangumi', 'booknav']),
          ...group('关于', ['about', 'sponsor']),
          ...(enabledSections.includes('guide') ? [link(sectionTitles.guide, 'guide')] : []),
        ],
  // minimal 和 demo 可以分别调整菜单。group 会自动跳过未启用的栏目。
  showSearch: true, // 右上角的站内搜索入口
  showToggleTheme: true, // 让读者手动切换明暗模式
  hideOnScroll: false, // 搭配 isSticky，向下滚动时收起导航
  isFullWidth: false, // 是否让导航内容占满可用宽度
  position: 'center', // 桌面菜单的位置，可选 left、center、right

  showRssFeed: false,
  isSticky: true,
};

// socialLinks 从左到右显示；ariaLabel 是图标的无障碍名称。删除某一项只会移除入口。
export const footerData = {
  // links 可放 { title, links: [{ text, href }] } 分组；secondaryLinks 是站名下的小链接。
  // 可选 footNote 覆盖默认版权与主题署名，支持 HTML。
  links: [],
  secondaryLinks: [],
  socialLinks: [
    { ariaLabel: 'RSS 订阅', icon: 'tabler:rss', href: getAsset('rss.xml') },
    { ariaLabel: 'Atom 订阅', icon: 'tabler:atom', href: getAsset('atom.xml') },
    { ariaLabel: '站点地图', icon: 'tabler:sitemap', href: getAsset('sitemap-index.xml') },
    { ariaLabel: '主题源码', icon: 'tabler:brand-github', href: repo },
  ],
};
