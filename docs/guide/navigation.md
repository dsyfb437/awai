---
title: 导航与页脚
description: 调整菜单、下拉分组、图标和页脚链接。
order: 7
group: 基础配置
---

## 导航和页脚

导航和页脚都在 `site/navigation.ts`。在 `site/config.yaml` 里，把 `ui.navIcons` 改成 `true` 会显示菜单图标，没指定图标的一级菜单会用默认图标。填 `false` 可以统一隐藏。默认的 `inherit` 沿用 `site/navigation.ts` 里的 `showLinkIcons`。搜索和明暗切换按钮不受影响。

启用搜索后，在正文外按 `/` 可以进入搜索页。在输入框里打字时，这个快捷键不会触发。

演示站的海边图标只在 `demo` 预设下显示。运行 `npm run setup` 后，导航左侧只显示你填的站名。想加自己的图标，可以在 `site/components/Logo.astro` 里换掉示例 SVG 和它外面的预设判断。

## 菜单

`headerData.links` 分别列出两个预设的菜单，改自己正在用的那一组。普通链接用 `link`，有子菜单的项填 `links`。站内地址会自动带上 `base`。

```ts
const links = [
  { ...link('归档', 'archive'), icon: 'tabler:archive' },
  ...group('收藏', ['gallery', 'booknav'], 'tabler:layout-grid'),
  { text: 'GitHub', href: 'https://github.com/你的用户名', external: true },
];
```

可以把示例的数组放进当前预设的 `headerData.links`。只显示文字时，删掉 `icon` 或省略 `group` 的第三个参数。`group(...)` 返回数组，放进菜单时写 `...group(...)`。个人站在 `site/config.yaml` 的 `site.sections` 里启用栏目。默认菜单会按顺序加上这些入口，超过三个可选栏目时收进「栏目」菜单。`showSearch` 和 `showRssFeed` 控制右上角入口，`showToggleTheme` 控制明暗切换按钮。固定导航用 `isSticky`，下滚时收起可再开 `hideOnScroll`。

## 阅读时的导航

在 `main` 分支上，保留 `isSticky: true` 和 `hideOnScroll: false` 就能看到阅读进度。文章标题滚出屏幕后，桌面端的菜单会换成分类和标题，点击标题即可切回菜单。手机上仍用菜单按钮。

正文最后一行进入视野时，进度条就走完了。评论和页脚不计入阅读进度。

## 页脚

页脚用 `footerData.socialLinks`。例如把「主题源码」换成自己的 GitHub，修改该项的 `href` 和 `ariaLabel`，图标可保留 `tabler:brand-github`。RSS、Atom 和 Sitemap 用的是 `getAsset`，部署到子目录也会生成正确地址。
