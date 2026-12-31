---
title: 站点与导航
description: 站名、域名、首页布局、菜单、字体和配色。
order: 4
group: 主题配置
aliases: [配置站点]
---

| 要改的地方                             | 文件                                               |
| -------------------------------------- | -------------------------------------------------- |
| 站名、简介、域名、首页布局、语言和字体 | `site/config.yaml`                                 |
| 导航菜单、页脚链接                     | `site/navigation.ts`                               |
| 站名标志和标签页图标                   | `site/components/Logo.astro`、`public/favicon.svg` |
| 头像、颜色、正文栏宽、字号和行距       | `site/config.yaml` 下的 `ui`                       |

## 站名、署名和域名

在 `site/config.yaml` 找到下面两段，改对应的值，保留文件里的其他设置。

```yaml
site:
  name: 窗边
  author: 小林
  preset: minimal
  sections: [about, projects]
  site: 'https://example.org'
  base: '/'
  trailingSlash: true
  timeZone: Asia/Shanghai
  hostedPaths: []

metadata:
  description: 一些读书笔记。
```

`name` 用在导航和浏览器标题，`author` 用作默认署名。换域名时也要更新 `site`，因为文章的规范网址、订阅链接和分享图都从这里生成。放在 `https://example.org/notes/` 时，`site` 仍填域名，`base` 填 `/notes/`。仓库自带的 Pages 工作流会在部署时填入实际值。

`timeZone` 决定文章时间在页面、归档和固定链接中按哪个时区换算。可填 `Asia/Shanghai`、`Asia/Tokyo` 或 `UTC` 等时区名。省略时用 UTC。建站天数和动态默认跟随这个时区。要单独指定，在 `site/sections.ts` 改 `profile.timezone`。

如果博客部署在域名根目录，而 `/wiki/` 是另一份独立部署，可以写 `hostedPaths: ['/wiki/']`。这样[发布前检查](deployment.md#发布前检查)会跳过这个子目录。普通博客保留空数组即可。这个选项只影响检查，跳转和部署仍需自己配置。

### 从命令行修改设置

`npm run setup` 和手动编辑 `site/config.yaml` 用的是同一份配置。下面的命令会列出修改站名、启用关于和项目页后的差异。

```sh
npm run setup -- --name "窗边" --sections about,projects --dry-run
```

`--dry-run` 只显示改动。换成 `--yes` 会保存配置并切换到 `minimal`，原文件备份在 `.astro/setup/`。用 `npm run setup -- --help` 查看全部参数。使用 YAML 锚点或多行值时，请直接编辑配置文件。

### 首页分享图

把图片放在 `public/share.png`，在 `site/config.yaml` 里找到 `metadata.openGraph`，改成下面这样。宽高填图片的实际像素。

```yaml
metadata:
  openGraph:
    type: website
    images:
      - url: /share.png
        width: 1280
        height: 640
```

这里填的是图片的公开路径。如果博客放在 `https://example.org/notes/`，就写 `/notes/share.png`。只改 `openGraph` 这一项，保留原来的 `description` 和 `robots`。

[多语言站点](languages.md)可以写 `url: '/notes/share-{lang}.png'`。发布简中和英文两版时，分别放好 `public/share-zh-CN.png` 和 `public/share-en.png`。如果共用一张图，保持原来的写法即可。

可以在构建后的 `dist/index.html` 里搜 `og:image`，打开里面的网址确认图片能正常显示。文章有自己的分享图时，优先用文章那张。

## 在首页写几句话

喜欢直接从第一篇文章读起，保留空站的设置就好。想给新读者留个入口，可以新建 `site/home.md`。下面的例子假定你已经开了关于页，写过一篇 `reading-notes.md`。

```markdown
---
title: 小林
links:
  - text: 关于我
    href: /about/
  - text: GitHub
    href: https://github.com/your-name
featured: [reading-notes]
---

我住在海边，偶尔坐慢车去山里。
```

这段话只出现在文章列表的第一页。`title`、`links` 和 `featured` 都可以省略。站内链接写在 `links` 里，绝对路径会自动带上博客的部署目录。正文可以照常用 Markdown。向导会把填写的简介放在文件头的 `description`，也可以删掉这一行，直接在下面写正文。

`featured` 按你列出的顺序推荐最多三篇文章。填文章的 `slug`，没写 `slug` 时用文章标识，见[网址和摘要](writing.md#网址和摘要)。草稿、口令文章和找不到的条目会跳过。精选不改变文章的顺序和分页，想把某篇文章移到列表最前面可以用 [`pinned`](writing.md#置顶和系列)。

增设英文版后，新建 `site/home.en.md`，为英文读者单独选文章。其他语言按目录名写成 `home.ja.md` 或 `home.zh-TW.md`。默认语言始终读 `home.md`。想临时收起这段介绍，在文件头加 `hidden: true`。使用 `minimal` 时也可以直接删去这个文件。演示模式有自带的介绍，写同名文件即可替换。

想自己画个图标或放一个小组件，可以给[首页加组件](customization.md#只在首页显示)。

## 首页与归档

可以先[比较列表、网格和分栏](preview.md)。只想查某一项时，见[首页布局的默认设置](reference.md#首页布局)。

新建站点每页显示 5 篇文章。默认的 `list` 每行一篇，宽屏左文右图，手机上先显示横图。`grid` 把两篇文章的顶部对齐。带图和纯文字的文章交替出现时，也可以试试 `columns`，按从上到下、从左到右的顺序分两栏，减少空白。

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
- 没有写 `home.md` 时，想把站点简介放在「文章」下面，先填 `metadata.description`，再把 `showDescription` 设为 `true`。模板关闭了这行文字，网页摘要和订阅仍使用这份简介。
- `descriptionLines` 限制每篇摘要显示的行数，`0` 表示不截断。完整摘要仍用于订阅。
- 在列表里显示日期、分类、字数和阅读时长，分别打开 `showDate`、`showCategory`、`showWordCount` 和 `showReadingTime`。字数还需要 `post.showWordCount`。`tagCount: 2` 最多显示两个标签，`0` 隐藏标签。`showLock` 控制口令标记。
- `showCategoryBar` 显示全站分类链接，点击后到归档筛选。`collapsibleArchive` 按年份折叠归档，先展开最新一年。带着分类或标签进入时，所有匹配的年份都会展开。

分类和标签各有独立开关 `category.isEnabled`、`tag.isEnabled`。关掉后，菜单会移除对应索引，文章里仍能显示分类名和标签名。`category.pathname` 和 `tag.pathname` 可以改成不同的单段路径，避开 `about`、`search` 等已有页面。归档里的分类与标签筛选仍在 `/archive/`。

默认首页是 `/`。如需把列表放在 `/journal/`，改 `list.pathname: journal`；根地址会引导至列表。文章网址可以设为 `post.permalink: '/notes/%year%/%slug%'`。模板要以固定目录起头，并包含 `%slug%` 或 `%id%`。上线后再改网址，记得给读者保存的旧链接设置重定向。

## 导航和页脚

在 `site/config.yaml` 里，把 `ui.navIcons` 改成 `true` 会显示菜单图标，没指定图标的一级菜单会用默认图标。填 `false` 可以统一隐藏。默认的 `inherit` 沿用 `site/navigation.ts` 里的 `showLinkIcons`。搜索和明暗切换按钮不受影响。

启用搜索后，在正文外按 `/` 可以进入搜索页。在输入框里打字时，这个快捷键不会触发。

演示站的海边图标只在 `demo` 预设下显示。运行 `npm run setup` 后，导航左侧只显示你填的站名。想加自己的图标，可以在 `site/components/Logo.astro` 里换掉示例 SVG 和它外面的预设判断。

编辑 `site/navigation.ts`。`headerData.links` 分别列出两个预设的菜单，改自己正在用的那一组。普通链接用 `link`，有子菜单的项填 `links`。站内地址会自动带上 `base`。

```ts
const links = [
  { ...link('归档', 'archive'), icon: 'tabler:archive' },
  ...group('收藏', ['gallery', 'booknav'], 'tabler:layout-grid'),
  { text: 'GitHub', href: 'https://github.com/你的用户名', external: true },
];
```

可以把示例的数组放进当前预设的 `headerData.links`。只显示文字时，删掉 `icon` 或省略 `group` 的第三个参数。`group(...)` 返回数组，放进菜单时写 `...group(...)`。个人站在 `site/config.yaml` 的 `site.sections` 里启用栏目。默认菜单会按顺序加上这些入口，超过三个可选栏目时收进「栏目」菜单。`showSearch` 和 `showRssFeed` 控制右上角入口，`showToggleTheme` 控制明暗切换按钮。固定导航用 `isSticky`，下滚时收起可再开 `hideOnScroll`。

页脚用 `footerData.socialLinks`。例如把「主题源码」换成自己的 GitHub，修改该项的 `href` 和 `ariaLabel`，图标可保留 `tabler:brand-github`。RSS、Atom 和 Sitemap 用的是 `getAsset`，部署到子目录也会生成正确地址。

## 界面语言和字体

在 `site/config.yaml` 修改 `i18n.language`。简体中文用 `zh-CN`，繁體中文用 `zh-TW`，英文用 `en`，日文用 `ja`。文章里的 `lang` 只标明正文语言。自己填写的站名、简介和菜单沿用原文。第三方评论框的语言在 `site/services.ts` 里单独设置。

要同时发布几种语言的文章，见[给文章加一篇译文](languages.md)。

想沿用系统字体，把 `ui.fonts.body` 改成 `system` 就行。标题单独用衬线字可以这样写。

```yaml
i18n:
  language: en-US
  textDirection: ltr
ui:
  theme: system
  fonts:
    body: system
    heading: serif
    subset: true
```

- `body` 可选 `inter`（默认）、`system`、`serif`。`heading` 也可以选这三种，默认的 `inherit` 跟随正文。保留默认组合时，`site/site.css` 里的标题字体设置仍然有效。
- 要用自己的字体，先确认它允许网页嵌入。新建 `site/fonts/`，放入字体文件，把 `heading` 或 `body` 改成文件名，例如 `heading: title.woff2`。只填文件名，支持 WOFF2、WOFF、TTF 和 OTF。修改后重启预览。
- 开发时直接读本地字体。正式构建时，`subset: true` 会按公开页面用字生成 WOFF2，放到 `dist/_awai/`。全文加密后的文字和运行时才出现的内容不会用于取字，缺字会回退到系统字体。评论、动态经常出现新字时，可改为 `false` 使用完整文件。

## 配色、栏宽和明暗模式

要添加独立的样式表、全站脚本、页脚装饰或文末按钮，见[个人扩展](customization.md)。

在[建站向导](preview.md)打开一篇正文，试好宽度和字号再下载外观。也可以直接改 `site/config.yaml` 里的 `ui`。下面是一组可选的值。

```yaml
ui:
  accent: '#39c5bb'
  avatar: images/avatar.webp
  reading:
    width: 44
    size: 18
    leading: 1.9
```

- `accent` 可以用 `default`、`jade`、`violet`、`berry`、`amber`。自选颜色填六位十六进制值，记得加引号。Awai 会分别调整浅色和深色背景上的链接明暗。
- `avatar` 对应 `public/images/avatar.webp`，换成自己的文件名。导航、页脚和浏览器标签页共用这张图。生成文章分享图时，头像会放在站名旁边。没有单独设置首页分享图时也会用它。留空时沿用原来的站点标志。
- `width` 是正文最大宽度，单位 rem，填 36 到 52 的整数。`size` 填 16 到 22 的整数，单位 px。`leading` 填 1.5 到 2.2 之间的行高，最多两位小数。三个值都可以单独设为 `inherit` 来沿用主题原来的排版。

如果想自己写 CSS 调整链接颜色，先把 `accent` 选回 `default`。

`site/site.css` 同时有 `:root` 和 `.dark`。分别改 `--aw-color-link` 就能预览浅色和深色链接。`--aw-font-heading` 管标题字体，`--aw-reading-width` 管文章标题、正文与页尾的共同宽度，`ui.reading.width` 设为 `inherit` 时沿用样式表的值。

`ui.theme` 的 `system` 跟随系统。想首次以浅色或深色打开，可用 `light` 或 `dark`。要固定配色，可用 `light:only` 或 `dark:only`。改完分别在窄屏与桌面打开一篇有长标题的文章，检查换行和正文宽度。
