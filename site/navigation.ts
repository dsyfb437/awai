import { showcase, siteLink } from '../vendor/showcase';
import { ui } from '~/utils/ui';
import { getAsset, getPermalink, taxonomyPages } from '~/utils/permalinks';
import { enabledSections, sectionTitles, type Section } from '~/utils/section-labels';
import { preset } from './preset';

// 站内链接用 getPermalink（会补上部署子路径），外部链接直接填 https 地址。
const link = (text: string, path: string) => ({ text, href: getPermalink(path) });
const repo = 'https://github.com/dsyfb437/awai';
const group = (text: string, ids: Section[], icon?: string) => {
  const links = ids.filter((id) => enabledSections.includes(id)).map((id) => link(sectionTitles[id], id));
  return links.length ? [{ text, links, icon }] : [];
};

// 用 icon: 'awai:book' 指定带动效的图标。预览和名称见 docs/guide/icons.md。
export const headerData = {
  links:
    preset === 'minimal'
      ? [
          link(ui('文章', 'Posts'), '/'),
          link(ui('归档', 'Archive'), 'archive'),
          // 栏目多时收进一个菜单，窄屏上也不会把站名和操作按钮挤到下一行。
          ...(enabledSections.length > 3
            ? group(ui('栏目', 'Explore'), enabledSections)
            : enabledSections.map((id) => link(sectionTitles[id], id))),
        ]
      : [
          { ...link(ui('主页', 'Home'), '/'), icon: 'awai:home' },
          {
            text: ui('文章', 'Posts'),
            icon: 'awai:posts',
            links: [
              link(ui('归档', 'Archive'), 'archive'),
              ...taxonomyPages.filter((page) => page.enabled).map(({ title, path }) => link(title, path)),
              link(ui('系列', 'Series'), 'series'),
            ],
          },
          ...group(
            ui('栏目', 'Explore'),
            ['projects', 'dynamic', 'gallery', 'bangumi', 'booknav', 'friends', 'guestbook', 'sponsor'],
            'awai:category'
          ),
          ...(enabledSections.includes('guide') && !showcase
            ? [
                { ...link(sectionTitles.guide, 'guide'), icon: 'awai:book' },
                { ...link(ui('建站', 'Set up'), 'guide/preview'), icon: 'awai:settings' },
              ]
            : []),
          ...(enabledSections.includes('about') ? [{ ...link(ui('关于', 'About'), 'about'), icon: 'awai:about' }] : []),
          ...(showcase
            ? [
                { ...link(ui('建站', 'Set up'), 'setup'), icon: 'awai:settings' },
                { text: ui('文档', 'Docs'), href: siteLink('docs'), external: true, reload: true, icon: 'awai:book' },
              ]
            : []),
        ],
  // minimal 和 demo 可以分别调整菜单。group 会自动跳过未启用的栏目。
  // site/config.yaml 中的 ui.navIcons 设为 inherit 时，下面两个开关分别生效。
  showLinkIcons: false, // 显示顶栏各项配置的图标
  showMenuIcons: true, // 下拉菜单使用栏目图标。省略此项时跟随 showLinkIcons。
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
  secondaryLinks: showcase
    ? [link(ui('建站向导', 'Setup wizard'), 'setup'), { text: ui('文档', 'Docs'), href: siteLink('docs') }]
    : [],
  socialLinks: [
    { ariaLabel: ui('RSS 订阅', 'RSS feed'), icon: 'tabler:rss', href: getAsset('rss.xml') },
    { ariaLabel: ui('Atom 订阅', 'Atom feed'), icon: 'tabler:atom', href: getAsset('atom.xml') },
    { ariaLabel: ui('站点地图', 'Sitemap'), icon: 'tabler:sitemap', href: getAsset('sitemap-index.xml') },
    { ariaLabel: ui('主题源码', 'Theme source'), icon: 'tabler:brand-github', href: repo },
  ],
};
