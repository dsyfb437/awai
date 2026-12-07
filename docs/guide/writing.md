---
title: 写作、封面与文章页
description: 配置文章信息、系列、正文目录、代码折叠和随机封面。
order: 3
---

## 文章开头可以写什么

`title` 和 `published` 必填。以下配置可以按篇选用，`slug` 决定网址中属于这篇文章的部分，默认来自文件路径。

```yaml
---
title: 读书笔记
slug: reading-notes
published: 2026-12-01
updated: 2026-12-06
description: 这周读到的一段文字。
author: 小林
category: 阅读
tags: [随笔, 读书]
series: 冬天的书桌
seriesOrder: 1
image: ./images/desk.webp
imageAlt: 桌面上摊开的书
comment: false
---
```

`description` 可以留空。文章列表和订阅会采用正文中第一个有文字的段落，超过 120 字时截短。密码文章只展示手写摘要。

相同 `series` 的稿件会出现在 `/series/` 的同一组，`seriesOrder` 从小到大排列。`draft: true` 会把稿件排除在发布集合之外。单篇可以用 `licenseName` 和 `licenseUrl` 覆盖 `site/settings.ts` 的默认许可。

有口令的文章填 `password`，可再填 `passwordHint`。标题、摘要和提示仍会公开，正文在浏览器输入口令后打开。口令若写进公开仓库，读者也能在源码里看到。若整站都要排除这类稿件，设置 `site/settings.ts` 的 `includeProtectedPosts = false`。

## 正文、代码和小节

二三级标题会进入目录。点击标题旁的井号可复制小节链接。搜索页也能定位到命中的标题。插图使用普通 Markdown，独立图片可以点开；已经带链接的图片会保留原链接。

```markdown
## 题记

![窗边的书桌](./images/desk.webp)

:::note[图片放在哪里]
这张照片放在文章同目录的 images 文件夹。
:::
```

行内公式用 `$x^2$`，独立公式用成对的 `$$` 单独成行。要在正文里用 Astro 组件，把后缀改成 `.mdx`，在文章信息后 `import` 组件即可。可直接对照 `src/content/posts/examples/markdown-extensions.mdx`。

代码块的围栏后面写语言名。`site/code.ts` 的 `lightTheme`、`darkTheme` 选配色，`showLineNumbers`、`showCopyButton` 控制行号与复制。`pluginCollapsible` 默认满 15 行折叠，露出前 8 行；改 `lineThreshold`、`previewLines` 即可调整。`defaultCollapsed: false` 会让代码块初始展开。单个代码块可以写成下面几种开头：

| 围栏后的内容              | 用途                        |
| ------------------------- | --------------------------- |
| `ts title="index.ts" {3}` | 显示文件名并高亮第 3 行     |
| `ts nocollapse`           | 这段代码跳过自动折叠        |
| `ts collapse={4-10}`      | 指定第 4 到 10 行为折叠范围 |

## 调整文章页

以下字段都在 `site/config.yaml → apps.blog.post`。署名默认关闭，打开时先取文章的 `author`，再取站点作者。

| 配置                                           | 控制的位置                             |
| ---------------------------------------------- | -------------------------------------- |
| `showAuthor`、`showUpdated`、`showReadingTime` | 标题上方的署名、修改日期和预计阅读时长 |
| `showCover`                                    | 标题下方的封面，首页缩略图可继续展示   |
| `showToc`                                      | 正文目录，关闭后标题本身的链接仍可用   |
| `imageZoom`                                    | 正文图片查看器                         |
| `showShare`                                    | 文末分享按钮                           |

同级的 `apps.blog.isRelatedPostsEnabled` 和 `relatedPostsCount` 控制相关文章，优先选同分类和有共同标签的稿件。没有匹配时，文末会直接结束。

## 三种封面来源

- 随文章存放：`image: ./images/desk.webp` 从文章当前位置找图，文件跟文章一起迁移。
- 全站共用：把文件放进 `public/media/`，写 `image: /media/desk.webp`。也可直接填写 HTTPS 图片网址。
- 随机图：把图片服务公开地址写进 `site/services.ts` 的 `randomCoverProviders` 数组。未填 `image` 的文章才会取图，数组为空就只排文字。多个地址按顺序用作备用。

`apps.blog.randomCoverMode: build` 会在构建时尝试解析第一家图源的直链；`refresh` 在访问时请求图源，是否每次得到不同图片取决于图源的缓存。想保留已填的图源、暂时关掉随机图，可改为 `off`。要验证自己的设置，可以打开一篇有封面和一篇没有封面的文章，再回首页比较。
