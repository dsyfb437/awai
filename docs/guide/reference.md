---
title: 配置速查
description: 按名称或用途查找配置项、可选值和默认值。
order: 28
group: 参考
tool: reference
---

在 `site/config.yaml` 中按层级找到要改的项。比如 `apps.blog.list.layout` 是 `apps → blog → list` 下面的 `layout`。模板值取自新下载的 Awai，删掉一项后若有区别，表里会单独注明。开关填 `true` 或 `false`，不要加引号。

[比较首页布局和提示框](preview.md) · [查找其他配置文件](#其他配置文件) · [排查常见问题](faq.md)

## 站点与网址

| 配置项                 | 模板值                      | 用途和取值                                                                                                   |
| ---------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `site.name`            | `Awai`                      | 站名。用于导航、页面标题和订阅。省略时为 `Website`。                                                         |
| `site.author`          | `''`                        | 默认署名。文章里的 `author` 优先。留空可不署名。省略时未设置。                                               |
| `site.site`            | `https://example.org`       | 正式域名，含 `https://`，不带子目录。发布检查要求填写真实地址，GitHub Pages 工作流会自动填入。省略时未设置。 |
| `site.base`            | `/`                         | 部署路径。根目录填 `/`，放在子目录时填 `/notes/` 这样的路径。                                                |
| `site.trailingSlash`   | `true`                      | 生成链接时在路径末尾加 `/`。改动前先检查旧网址和评论标识。省略时为 `false`。                                 |
| `site.hostedPaths`     | `[]`                        | 同域名下由其他项目发布的目录，如 `['/wiki/']`。只跳过这些路径的站内检查。                                    |
| `site.timeZone`        | `Asia/Shanghai`             | 文章日期、归档和时间型固定链接共用的时区。只写年月日的日期保持原样。省略时为 `UTC`。                         |
| `site.preset`          | `demo`                      | `demo` 展示全部示例，`minimal` 只收录自己的内容。向导保存后使用 `minimal`。                                  |
| `site.sections`        | `[about]`                   | 个人站按顺序启用的栏目。填 `[]` 可全部关闭。[栏目键名](pages.md#开放要用的栏目)                              |
| `metadata.description` | `用 Markdown 和 MDX 写作。` | 首页简介、搜索摘要和订阅介绍。省略时为 `''`。                                                                |

## 语言、字体与颜色

| 配置项               | 模板值    | 用途和取值                                                                                                               |
| -------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------ |
| `i18n.language`      | `zh-CN`   | 页面语言和日期格式。支持简体中文、繁體中文、English、日本語。省略时为 `en`。                                             |
| `i18n.locales`       | `[]`      | 需要独立网址的其他语言，如 `[en, ja]`。不重复填写默认语言。详见[多语言](languages.md)。                                  |
| `i18n.textDirection` | `ltr`     | 排版方向。`ltr` 从左到右，`rtl` 从右到左。                                                                               |
| `ui.accent`          | `default` | 主题色。可选 `jade`、`violet`、`berry`、`amber` 或带引号的十六进制值，例如 `'#39c5bb'`。[建站向导](preview.md)           |
| `ui.avatar`          | `''`      | 导航、页脚、站点图标和自动分享图共用的头像，填写相对 `public/` 的图片路径，例如 `images/avatar.webp`。留空沿用原有标志。 |
| `ui.reading.width`   | `inherit` | 正文最大宽度，整数 36 到 52，单位 rem。窄屏按可用宽度收缩。                                                              |
| `ui.reading.size`    | `inherit` | 正文字号，整数 16 到 22，单位 px。                                                                                       |
| `ui.reading.leading` | `inherit` | 正文行高，填字号的 1.5 到 2.2 倍，最多两位小数。                                                                         |
| `ui.navIcons`        | `inherit` | `inherit` 跟随导航文件，`true` 显示导航图标，`false` 隐藏。                                                              |
| `ui.theme`           | `system`  | `system` 跟随系统，`light` 或 `dark` 设初始模式，`light:only` 和 `dark:only` 固定明暗。                                  |
| `ui.fonts.body`      | `inter`   | 正文字体。选 `inter`、`system`、`serif`，也可填 `site/fonts/` 下的字体文件名。                                           |
| `ui.fonts.heading`   | `inherit` | 标题字体。`inherit` 跟随正文，也可以单独指定字体。                                                                       |
| `ui.fonts.subset`    | `true`    | 按页面用字裁剪自备字体。[字体配置](site-and-navigation.md#界面语言和字体)                                                |

## 首页布局

| 配置项                             | 模板值    | 用途和取值                                                                                                                                                  |
| ---------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps.blog.isEnabled`              | `true`    | 发布博客文章。关闭后独立栏目仍可使用。省略时为 `false`。                                                                                                    |
| `apps.blog.postsPerPage`           | `5`       | 每页文章数，填正整数。省略时为 `6`。                                                                                                                        |
| `apps.blog.list.isEnabled`         | `true`    | 显示文章列表页。与单篇文章页的开关分开。                                                                                                                    |
| `apps.blog.list.pathname`          | `/`       | 文章列表路径。填 `journal` 后首页会引导至 `/journal/`。                                                                                                     |
| `apps.blog.list.layout`            | `list`    | 文章排列。`list` 列表、`grid` 网格、`columns` 分栏。[比较布局](preview.md)                                                                                  |
| `apps.blog.list.mobileLayout`      | `inherit` | 窄屏排列。`inherit` 跟随宽屏，也可指定 `list`、`grid`、`columns`。                                                                                          |
| `apps.blog.list.allowLayoutSwitch` | `false`   | 允许读者切换排列。宽屏与窄屏的选择分别记住。                                                                                                                |
| `apps.blog.list.showDescription`   | `false`   | 在首页标题下显示站点简介，不影响文章摘要。省略时为 `true`。                                                                                                 |
| `apps.blog.list.descriptionLines`  | `0`       | 列表摘要最多显示几行。`0` 不限行，填非负整数。                                                                                                              |
| `apps.blog.list.showCovers`        | `true`    | 显示列表封面。文章顶部的封面由 `post.showCover` 控制。                                                                                                      |
| `apps.blog.list.coverPosition`     | `right`   | 图文横排时的封面位置。`left` 在左，`right` 在右。省略时为 `left`。                                                                                          |
| `apps.blog.list.coverPlaceholder`  | `true`    | 为本地封面生成低清占位预览。远程图片不额外请求。                                                                                                            |
| `apps.blog.randomCoverMode`        | `build`   | 未指定封面时，`build` 解析直链、`cache` 缓存多种尺寸、`refresh` 在访问时请求、`off` 关闭。先配置 `randomCoverProviders`。[封面来源](covers.md#三种封面来源) |

## 列表信息与归档

| 配置项                              | 模板值       | 用途和取值                                             |
| ----------------------------------- | ------------ | ------------------------------------------------------ |
| `apps.blog.list.showDate`           | `true`       | 显示发布日期。省略时为 `false`。                       |
| `apps.blog.list.showCategory`       | `true`       | 显示每篇文章的分类。省略时为 `false`。                 |
| `apps.blog.list.tagCount`           | `0`          | 每篇最多显示几个标签。填非负整数，`0` 隐藏。           |
| `apps.blog.list.showWordCount`      | `false`      | 列表显示字数。还需打开 `post.showWordCount`。          |
| `apps.blog.list.showReadingTime`    | `false`      | 列表显示预计阅读时间。                                 |
| `apps.blog.list.showLock`           | `true`       | 给口令文章加锁形标记。                                 |
| `apps.blog.list.showCategoryBar`    | `false`      | 在列表上方放分类链接，需启用 `category.isEnabled`。    |
| `apps.blog.list.collapsibleArchive` | `false`      | 归档按年折叠。默认展开最新一年，筛选时展开命中的年份。 |
| `apps.blog.category.isEnabled`      | `true`       | 生成分类索引。关闭后文章仍可标注分类。                 |
| `apps.blog.category.pathname`       | `categories` | 分类索引路径，填不带斜杠的单个路径段。                 |
| `apps.blog.tag.isEnabled`           | `true`       | 生成标签索引。关闭后仍可在归档中筛选标签。             |
| `apps.blog.tag.pathname`            | `tags`       | 标签索引路径。不要与分类或其他栏目同名。               |

## 文章页

| 配置项                             | 模板值          | 用途和取值                                                                                |
| ---------------------------------- | --------------- | ----------------------------------------------------------------------------------------- |
| `apps.blog.post.isEnabled`         | `true`          | 生成单篇文章页。                                                                          |
| `apps.blog.post.permalink`         | `/posts/%slug%` | 固定链接。用固定目录开头，包含 `%slug%` 或 `%id%`。改动会影响旧链接。                     |
| `apps.blog.post.showAuthor`        | `false`         | 显示文章作者，优先用文章内的署名。                                                        |
| `apps.blog.post.showUpdated`       | `true`          | 更新日期与发布日期不同时显示更新日期。                                                    |
| `apps.blog.post.showReadingTime`   | `true`          | 显示预计阅读时间。                                                                        |
| `apps.blog.post.showWordCount`     | `true`          | 显示文章字数。口令文章不显示。                                                            |
| `apps.blog.post.showViews`         | `true`          | 显示阅读量。需接入 Twikoo、Waline 或 Artalk。[计数设置](services.md#在文章上方显示阅读量) |
| `apps.blog.post.viewTimeoutMs`     | `12000`         | 等待读数的毫秒数，填 `1` 到 `2147483647` 的整数。超时隐藏数字。                           |
| `apps.blog.post.outdatedAfterDays` | `30`            | 旧文提示阈值。按更新日或发布日期算，填非负整数，`0` 关闭。                                |
| `apps.blog.post.showCover`         | `true`          | 显示文章顶部封面。列表封面单独设置。                                                      |
| `apps.blog.post.showToc`           | `true`          | 根据小节标题生成文章目录。                                                                |
| `apps.blog.post.showSourceLink`    | `true`          | 文章填了 `sourceLink` 时，在文末显示原文链接。                                            |
| `apps.blog.post.showBacklinks`     | `true`          | 文末列出引用本文的公开文章。                                                              |
| `apps.blog.post.showProject`       | `true`          | 文章的 `project` 与项目 ID 相同时，在两边显示链接。                                       |
| `apps.blog.post.showSeries`        | `true`          | 同一系列有多篇文章时显示系列目录。                                                        |
| `apps.blog.post.showNavigation`    | `true`          | 在文末显示上一篇、下一篇。                                                                |
| `apps.blog.post.showShare`         | `true`          | 在文末显示分享入口。                                                                      |
| `apps.blog.post.sharePoster`       | `true`          | 允许下载带二维码的海报。需同时启用 `showShare`，草稿和口令文章除外。                      |

## 插图、链接与卡片

| 配置项                               | 模板值  | 用途和取值                                                                           |
| ------------------------------------ | ------- | ------------------------------------------------------------------------------------ |
| `apps.blog.post.imageCaptions`       | `true`  | 用独立图片的替代文字作图注。                                                         |
| `apps.blog.post.imageZoom`           | `true`  | 点击正文图片放大。图表工具栏另由 `diagramControls` 控制。                            |
| `apps.blog.post.imageGrids`          | `true`  | 识别 `[grid]` 与 `[/grid]` 之间的组图。                                              |
| `apps.blog.post.externalLinksNewTab` | `false` | 正文中的 HTTP 或 HTTPS 外链在新标签页打开。已有目标窗口的链接不变。                  |
| `apps.blog.post.noReferrerDomains`   | `[]`    | 请求这些域名的正文图片时不发送来源网址。如 `['*.example.org']`，通配符只匹配子域名。 |
| `apps.blog.post.emailProtection`     | `true`  | 对正文与关于页的邮箱链接编码，由浏览器还原。省略时为 `false`。                       |
| `apps.blog.post.wikiLinks`           | `true`  | 识别双括号形式的站内文章和小节链接。[双链写法](extensions.md#链接到另一篇文章)       |
| `apps.blog.post.postCards`           | `true`  | 独占一段的双括号链接显示文章卡片。需启用 `wikiLinks`。                               |
| `apps.blog.post.githubCards`         | `true`  | 将 `::github` 指令渲染成 GitHub 仓库卡。                                             |
| `apps.blog.post.githubCardStats`     | `true`  | 仓库卡接近视口时请求公开统计。关闭后仍保留静态内容。省略时为 `false`。               |
| `apps.blog.post.githubUser`          | `''`    | MDX 组件 `GithubStats` 的默认 GitHub 用户名。留空时在组件上指定。                    |

## 提示框、代码与图表

| 配置项                             | 模板值   | 用途和取值                                                                            |
| ---------------------------------- | -------- | ------------------------------------------------------------------------------------- |
| `apps.blog.post.calloutTheme`      | `github` | 提示框风格。`github`、`obsidian`、`vitepress`、`docusaurus`。[比较提示框](preview.md) |
| `apps.blog.post.pythonAdmonitions` | `true`   | 识别 `!!!`、`???`、`???+` 开头的提示框。正文缩进四个空格。                            |
| `apps.blog.post.codeGroups`        | `true`   | 将 `::: code-group` 内的代码块分到不同页签。关闭后依次显示。                          |
| `apps.blog.post.codeLanguageIcons` | `true`   | 在有标题的代码框旁显示语言图标。单块加 `nobadge` 可隐藏。                             |
| `apps.blog.post.spoilers`          | `true`   | 点击或用键盘揭开剧透文字。关闭后直接显示。                                            |
| `apps.blog.post.mermaid`           | `true`   | 构建时把 Mermaid 代码块绘成明暗两套图。关闭后保留源码。                               |
| `apps.blog.post.plantuml`          | `true`   | 在本地渲染 `plantuml` 和 `puml` 代码块。关闭后显示源码。                              |
| `apps.blog.post.diagramControls`   | `true`   | 在图表下显示缩放、复位按钮。放大后可以拖动。                                          |
| `apps.blog.post.mdxComponents`     | `true`   | 启用自带 MDX 组件的样式和交互。关闭后页签内容依次显示。                               |

## 订阅与推荐

| 配置项                            | 模板值  | 用途和取值                                                           |
| --------------------------------- | ------- | -------------------------------------------------------------------- |
| `apps.blog.feed.topics`           | `true`  | 为分类、标签提供单独的 RSS 与 Atom，不收录口令文章。                 |
| `apps.blog.feed.contentMode`      | `full`  | RSS 和 Atom 共用。`full` 推送全文，`summary` 推送摘要。              |
| `apps.blog.isRelatedPostsEnabled` | `true`  | 在文末推荐相关文章。省略时为 `false`。                               |
| `apps.blog.relatedPostsCount`     | `4`     | 相关文章数上限，填非负整数。没有匹配时不凑数。                       |
| `apps.blog.relatedPostsMode`      | `smart` | `smart` 综合标题、分类、标签和日期，`taxonomy` 只看分类和标签。      |
| `apps.blog.randomPostsCount`      | `0`     | 随机推荐数，填非负整数。`0` 关闭。跳过已推荐的文章、草稿和口令文章。 |

## 搜索引擎与分享

| 配置项                            | 模板值    | 用途和取值                                                 |
| --------------------------------- | --------- | ---------------------------------------------------------- |
| `metadata.robots.index`           | `true`    | 默认允许搜索引擎收录页面。各页面可覆盖。省略时为 `false`。 |
| `metadata.robots.follow`          | `true`    | 默认允许搜索引擎跟随页面链接。省略时为 `false`。           |
| `metadata.openGraph.type`         | `website` | 分享预览的默认 Open Graph 类型。具体页面可覆盖。           |
| `apps.blog.post.robots.index`     | `true`    | 允许收录文章详情页。口令文章除外。                         |
| `apps.blog.post.robots.follow`    | `true`    | 允许跟随文章页中的链接。                                   |
| `apps.blog.list.robots.index`     | `true`    | 允许收录文章列表首页。后续分页仍标记为 `noindex`。         |
| `apps.blog.list.robots.follow`    | `true`    | 允许跟随文章列表里的链接。                                 |
| `apps.blog.category.robots.index` | `true`    | 允许收录分类索引。                                         |
| `apps.blog.tag.robots.index`      | `true`    | 允许收录标签索引。省略时为 `false`。                       |

## 其他配置文件

| 文件                 | 设置                                                                        | 用途                                                                                  |
| -------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `site/home.md`       | `title`、`opening`、`description`、`illustration`                           | [首页排版和插画](site-and-navigation.md#首页插画)。夜间插画用 `illustrationDark`。    |
| `site/home.md`       | `height`、`avatar`、`avatarLink`、`background`、`backgroundDark`、`weather` | [个人首屏](site-and-navigation.md#个人首屏)。`height` 可选 `none`、`half` 或 `full`。 |
| `site/navigation.ts` | `headerData.links`、`footerData`                                            | 导航、下拉菜单、页脚和社交链接。[调整菜单](navigation.md#导航和页脚)                  |
| `site/sections.ts`   | `sectionTitles`、`profile`、`directory`、`albums`、`support`                | 栏目名称、个人资料、时间线、统计、友链、书签、相册和支持页。[栏目内容](pages.md)      |
| `site/sections.ts`   | `activity`、`bangumi`                                                       | 动态、Memos、外部 JSON 和番组计划。[接入数据](collections.md)                         |
| `site/sections.ts`   | `generateOgImages`、`demoComments`                                          | 文章分享图和只保存在浏览器里的演示留言。                                              |
| `site/services.ts`   | `commentOrder`、`viewCounter`                                               | 评论服务顺序和阅读量来源。[选择评论服务](services.md#选择评论服务)                    |
| `site/services.ts`   | `twikoo`、`giscus`、`waline`、`artalk`、`disqus`                            | Twikoo、Giscus、Waline、Artalk、Disqus 的站点设置。[接入评论](services.md)            |
| `site/services.ts`   | `umami`、`randomCoverProviders`                                             | Umami 访问统计、随机封面图源。                                                        |
| `site/widgets.ts`    | `music`、`companion`                                                        | [导航播放器、LRC 歌词、海鸥、Live2D 和 Spine](widgets.md)，默认关闭。                 |
| `site/settings.ts`   | `license`、`includeProtectedPosts`                                          | 默认许可和是否发布口令文章。                                                          |
| `site/code.ts`       | `lightTheme`、`darkTheme`、`showLineNumbers`、`showCopyButton`              | 代码高亮、行号和复制按钮。[代码样式](writing.md#公式和代码)                           |
| `site/site.css`      | `--aw-font-heading`、`--aw-reading-width`、`--aw-color-link`                | 标题字体、正文栏宽与链接颜色。[外观设置](site-and-navigation.md#配色栏宽和明暗模式)   |
