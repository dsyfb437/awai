---
title: 站点、首页与导航
description: 设置站名和域名，选择文章列表的布局，调整菜单、页脚和阅读栏宽。
order: 2
aliases: [配置站点]
---

## 站名、署名和域名

在 `site/config.yaml` 找到下面两段，改对应的值，保留文件里的其他设置。

```yaml
site:
  name: 窗边
  author: 小林
  site: 'https://example.org'
  base: '/'
  trailingSlash: true

metadata:
  description: 一些读书笔记。
```

`name` 用在导航和浏览器标题，`author` 用作默认署名。换域名时也要更新 `site`，因为文章的规范网址、订阅链接和分享图都从这里生成。放在 `https://example.org/notes/` 时，`site` 仍填域名，`base` 填 `/notes/`。仓库自带的 Pages 工作流会在部署时填入实际值。

在 `public/favicon.svg` 替换标签页小图标。如果要换掉导航里的文字标志，入口是 `site/components/Logo.astro`。

## 首页与归档

默认的 `list` 每行一篇，宽屏左图右文，手机上先显示横图。`grid` 把两篇文章的顶部对齐。带图和纯文字的文章交替出现时，也可以试试 `columns`，按从上到下、从左到右的顺序分两栏，减少空白。

```yaml
# site/config.yaml → apps.blog，合并到原有配置
postsPerPage: 6
list:
  isEnabled: true
  pathname: '/'
  layout: columns
  mobileLayout: list
  allowLayoutSwitch: true
  coverPosition: right
  descriptionLines: 2
  showCategoryBar: true
  collapsibleArchive: true
```

- `mobileLayout` 在宽度小于 `48rem` 时生效。`inherit` 沿用桌面设置，显式选 `list` 可以让手机也用横排小图。小于 `36rem` 时网格和分栏会自动改成一列。
- `allowLayoutSwitch` 在列表上方放三个按钮。浏览器分别记录宽屏和窄屏的选择。没有脚本时按配置排版。
- `showCovers` 控制列表封面。`coverPosition` 设为 `left` 或 `right` 调整横排时的图文位置。`coverPlaceholder` 打开时，构建会为本地照片生成内嵌的小预览图。远程图片不额外取图。文章页封面单独用 `post.showCover` 控制。
- `showDescription` 控制首页标题下的站点简介。`descriptionLines` 限制每篇摘要显示的行数，`0` 表示不截断。完整摘要仍用于订阅。
- 在列表里显示日期、分类、字数和阅读时长，分别打开 `showDate`、`showCategory`、`showWordCount` 和 `showReadingTime`。字数还需要 `post.showWordCount`。`tagCount: 2` 最多显示两个标签，`0` 隐藏标签。`showLock` 控制口令标记。
- `showCategoryBar` 显示全站分类链接，点击后到归档筛选。`collapsibleArchive` 按年份折叠归档，先展开最新一年。带着分类或标签进入时，所有匹配的年份都会展开。

分类和标签各有独立开关 `category.isEnabled`、`tag.isEnabled`。关掉后，菜单会移除对应索引，文章里仍能显示分类名和标签名。`category.pathname` 和 `tag.pathname` 可以改成不同的单段路径，避开 `about`、`search` 等已有页面。归档里的分类与标签筛选仍在 `/archive/`。

默认首页是 `/`。如需把列表放在 `/journal/`，改 `list.pathname: journal`；根地址会引导至列表。文章网址可以设为 `post.permalink: '/notes/%year%/%slug%'`。模板要以固定目录起头，并包含 `%slug%` 或 `%id%`。上线后再改网址，记得给读者保存的旧链接设置重定向。

## 导航和页脚

编辑 `site/navigation.ts`。`headerData.links` 分别列出两个预设的菜单，改自己正在用的那一组。普通链接用 `link`，有子菜单的项填 `links`。站内地址会自动带上 `base`。

```ts
const links = [
  link('归档', 'archive'),
  ...group('收藏', ['gallery', 'booknav']),
  { text: 'GitHub', href: 'https://github.com/你的用户名', external: true },
];
```

可以把示例的数组放进当前预设的 `headerData.links`。`group(...)` 返回数组，放进菜单时写 `...group(...)`。栏目要先在 `site/sections.ts` 启用。`showSearch` 和 `showRssFeed` 控制右上角入口，`showToggleTheme` 控制明暗切换按钮。固定导航用 `isSticky`，下滚时收起可再开 `hideOnScroll`。

页脚用 `footerData.socialLinks`。例如把「主题源码」换成自己的 GitHub，修改该项的 `href` 和 `ariaLabel`，图标可保留 `tabler:brand-github`。RSS、Atom 和 Sitemap 用的是 `getAsset`，部署到子目录也会生成正确地址。

## 配色、栏宽和明暗模式

`site/site.css` 同时有 `:root` 和 `.dark`。分别改 `--aw-color-link` 就能预览浅色和深色链接。`--aw-font-heading` 管标题字体，`--aw-reading-width` 管文章标题、正文与页尾的共同宽度，默认 `43rem`。

`ui.theme` 的 `system` 跟随系统。想首次以浅色或深色打开，可用 `light` 或 `dark`；要固定配色，可用 `light:only` 或 `dark:only`。改完分别在窄屏与桌面打开一篇有长标题的文章，检查换行和正文宽度。
