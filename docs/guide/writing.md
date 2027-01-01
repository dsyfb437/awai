---
title: 编写文章
description: 文章字段、封面、系列、提示框、公式和代码。
order: 2
group: 入门
---

文章放在 `src/content/posts/`。日常写作用 `.md` 就够了，需要在正文里导入组件时用 `.mdx`。可以在演示站对照[普通 Markdown](https://awai-demo.vercel.app/zh/posts/markdown/) 和[扩展写法](https://awai-demo.vercel.app/zh/posts/markdown-extensions/)看效果。

## 文章开头可以写什么

文件开头两行 `---` 之间的 YAML 叫 frontmatter。只有 `title` 和 `published` 必填。下面这篇文章配了封面，属于「冬天的书桌」系列，单独关闭了评论。

```yaml
---
title: 读书笔记
slug: reading-notes
published: 2026-12-01
updated: 2026-12-06
description: 这周读到的一段文字。
author: azusa
category: 阅读
tags: [随笔, 读书]
series: 冬天的书桌
seriesOrder: 1
image: ./images/desk.webp
imageAlt: 桌面上摊开的书
comment: false
---
```

### 常用字段

| 字段                    | 写法                               | 说明                               |
| ----------------------- | ---------------------------------- | ---------------------------------- |
| `title`                 | `读书笔记`                         | 文章标题，必填                     |
| `published`             | `2026-12-01`                       | 发布日期，必填                     |
| `updated`               | `2026-12-06`                       | 最近修改日期                       |
| `slug`                  | `reading-notes`                    | 文章标识，默认参与生成网址         |
| `description`           | `这周读到的一段文字。`             | 摘要，留空时从正文提取             |
| `image`、`imageAlt`     | `./images/desk.webp`、`窗边的书桌` | 封面路径和替代文字                 |
| `category`              | `阅读`                             | 一个分类                           |
| `tags`                  | `[随笔, 读书]`                     | 标签列表                           |
| `draft`                 | `true`                             | 只在草稿预览中显示                 |
| `pinned`                | `true`                             | 在文章列表置顶                     |
| `comment`               | `false`                            | 关闭本篇评论                       |
| `series`、`seriesOrder` | `冬天的书桌`、`1`                  | 系列名和篇目顺序                   |
| `project`               | `notebook`                         | [关联项目](projects.md#添加项目)   |
| `translationKey`        | `reading-notes`                    | [关联不同语言的版本](languages.md) |

只记日期可以直接写 `published: 2026-01-01`，在哪个时区都显示这一天。要写到时分，建议带上偏移量，如 `published: 2026-01-01T00:30:00+08:00`。按上海时间是元旦，按 UTC 是前一天。没有偏移量的时刻按 UTC 读取。`updated` 的规则相同。

### 网址和摘要

每篇文章都要有独立的标识。比如 `hello.md` 和 `hello/index.mdx` 默认都会得到 `hello`。给其中一篇写上不同的 `slug`，再运行 [`npm run doctor`](deployment.md#发布前检查) 核对网址。

`description` 是文章的手写摘要，会显示在文章列表和标题下，也能通过站内搜索找到。留空时，文章列表和订阅会采用正文中第一个有文字的段落，超过 120 字时截短。口令文章只展示手写摘要。

### 置顶和系列

`pinned: true` 把文章放到首页列表最前面。多篇置顶时，先显示发布时间较晚的文章。归档、订阅和文末翻篇仍按发布时间排序。

`lang: ja` 会为这一页标注日语，导航等界面文字保持原样。多语言站点可以在两篇文章里填相同的 `translationKey`，[让原文与译文互相链接](languages.md)。转载时可填 `sourceLink: https://example.org/original`，页末会给出原文链接。若还要指定搜索引擎使用的规范地址，另填 `metadata.canonical`。

相同 `series` 的稿件会出现在 `/series/` 的同一组，`seriesOrder` 从小到大排列。省略序号的排在最后，同序号按日期从新到旧排列。至少两篇时，正文前会出现一份可展开的系列目录。单篇可以用 `licenseName` 和 `licenseUrl` 覆盖 `site/settings.ts` 的默认许可。

给系列指定网址、简介和封面，只要在其中一篇公开文章的文件头写好这几行。

```yaml
series: 冬天的书桌
seriesOrder: 1
seriesSlug: winter-desk
seriesDescription: 这几个月读过的书。
seriesImage: /media/desk.webp
```

把封面放在 `public/media/desk.webp`，也可以填完整的图片网址。打开 `/series/winter-desk/` 就能看到[这样的目录](https://awai-demo.vercel.app/zh/series/writing/)。`seriesSlug` 用小写英文字母、数字和连字符。省略时根据系列名生成地址。想在改名时保留原网址，或让两个语言版本的目录互相跳转，建议明确写出同一个 `seriesSlug`。

同一系列的其他文章只需要填 `series` 和 `seriesOrder`。如果在几篇文章里都填了简介、封面或地址，取值要一致。草稿和口令文章不进系列目录。`apps.blog.post.showSeries` 控制文章里的目录。

### 谁引用了这篇文章

假设你在第二篇读书笔记里写了 `[[reading-notes]]`。下一次构建后，第一篇的末尾会出现指向第二篇的「引用本文」。[文章卡片和双链](extensions.md#链接到另一篇文章)、普通 Markdown 链接都可以。同一篇文章提到几次只算一条，代码示例、外站、自己、草稿和口令文章都会跳过。部署在子目录时，普通链接要能指向实际的文章地址。

设置 `apps.blog.post.showBacklinks: false` 可以关掉这个区域。写项目日志时还可以[关联项目](projects.md#添加项目)。

### 草稿和口令

草稿用 `draft: true`，只在[草稿预览](getting-started.md#先在本地看草稿)中查看。有口令的文章填 `password`，可再填 `passwordHint`。页面不进入站点地图，不显示字数、阅读量或旧文提示。标题、手写摘要和提示仍会公开，正文在浏览器输入口令后打开。口令若写进公开仓库，读者也能在源码里看到。若整站都要排除这类稿件，设置 `site/settings.ts` 的 `includeProtectedPosts = false`。

## 正文、代码和小节

二三级标题会进入目录。点击标题旁的井号可复制小节链接。搜索页也能定位到命中的标题。插图使用普通 Markdown，独立图片可以点开，已经带链接的图片会保留原链接。

用键盘阅读时，按 `Tab` 可以跳过导航。展开目录，按回车会把焦点移到选中的标题。`Esc` 能收起目录、关闭大图和海报。遇到太长的代码、公式或表格，用 `Tab` 选中后按左右方向键横向滚动。

在搜索框按 `↓` 进入第一条结果，按 `Esc` 回到输入框，再按一次清空搜索。输入栏目名或配置项时，可以试试 `site.timeZone` 这样的完整名称。

```markdown
## 题记

![窗边的书桌](./images/desk.webp)

:::note[图片放在哪里]
这张照片放在文章同目录的 images 文件夹。
:::
```

图下的「窗边的书桌」取自方括号里的替代文字。只有独占一段的图片才生成图注。行内图片、带链接的图片、空替代文字和已经写在 `<figure>` 里的图片保持原样。若只想保留读屏用的文字，给这一篇加 `imageCaptions: false`。不必删掉替代文字。

## 组图、剧透和 GitHub 仓库

两张图要并排放时，把它们写在 `[grid]` 和 `[/grid]` 之间，一行一张。也可以用空行隔开。桌面上最多四列，窄屏会减少列数。混入正文或漏写结束标记时保留原文，防止旁边的文字被吞掉。

```markdown
[grid]
![窗边的笔记本](/media/notebook.webp)
![傍晚的街道](/media/evening.webp)
[/grid]
```

`/media/notebook.webp` 对应 `public/media/notebook.webp`。部署到子目录时，主题会给 Markdown 图片补上目录前缀。文章旁边的图片仍可写相对路径。

```markdown
谜底是 :spoiler[这段文字需要点开才看得到]。

::github{repo="dsyfb437/awai" description="Awai 主题的源码和使用手册"}
```

- `imageGrids` 控制组图。图注、图片放大和分列可以分开设置。
- `spoilers` 控制剧透遮罩，也兼容 `<spoiler>文字</spoiler>`。用鼠标、触屏或键盘的回车和空格都能展开和收起。开启时搜索跳过剧透，全文订阅提示读者在原文展开。内容仍在网页源码里，私密信息请勿使用此写法。
- `githubCards` 控制仓库卡。`repo` 填 `所有者/仓库名`，关闭卡片时仍保留普通链接。
- `githubCardStats: true` 允许浏览器在卡片接近视口时请求 GitHub 的公开接口，显示语言、Stars、Forks 和许可证。填了 `description` 就用自己的文字。接口限流或断网时，链接和手写简介仍在。希望卡片完全静态时，改为 `false`。MDX 的 `GithubStats` 是单独的用户资料组件。

这三个开关在 `site/config.yaml → apps.blog.post`，默认都打开。可在演示站的《Markdown 扩展写法》里查看效果。

要链接到另一篇文章、画流程图，或在 MDX 里写步骤与时间线，见下一篇《Wiki 链接、图表与 MDX 组件》。

## 提示框

[用同一段话比较四种提示框](https://awai-demo.vercel.app/zh/setup/#提示框)，或直接查看[提示框和代码的配置项](reference.md#提示框代码与图表)。

`:::note`、`> [!NOTE]` 都能用。从 Python-Markdown 或 Material for MkDocs 搬文章时，保留正文前面的四个空格。

```markdown
!!! note "存放原图"
每篇文章的照片放在各自的 images 目录里。

??? tip "能把答案折起来吗？"
可以，点击标题就能展开。

???+ warning "改名前先检查链接"
这一段默认展开。
```

`site/config.yaml` 的 `apps.blog.post.pythonAdmonitions` 只控制第三种写法。关掉后不再把 `!!!`、`???`、`???+` 转成提示框。要在教程里展示标记本身，像上面一样用代码围栏包起来。

三种写法共用 `apps.blog.post.calloutTheme`。默认的 `github` 适合 `note`、`tip`、`important`、`warning` 和 `caution`。还可以试试 `obsidian`、`vitepress` 或 `docusaurus`。主题各自支持的类型和图标略有不同。

## 公式和代码

行内公式用 `$x^2$`，独立公式用成对的 `$$` 单独成行。要在正文里用 Astro 组件，把后缀改成 `.mdx`，在文章信息后 `import` 组件即可。可直接对照 `src/content/posts/examples/markdown-extensions.mdx`。

代码块的围栏后面写语言名。`site/code.ts` 的 `lightTheme`、`darkTheme` 选配色，`showLineNumbers`、`showCopyButton` 控制行号与复制。`pluginCollapsible` 默认满 15 行折叠，露出前 8 行；改 `lineThreshold`、`previewLines` 即可调整。`defaultCollapsed: false` 会让代码块初始展开。下表列出了单个代码块的常用写法。

| 围栏后的内容              | 用途                               |
| ------------------------- | ---------------------------------- |
| `ts title="index.ts" {3}` | 显示文件名并高亮第 3 行            |
| `ts nobadge`              | 隐藏代码块的语言名，保留手写文件名 |
| `ts nocollapse`           | 这段代码跳过自动折叠               |
| `ts collapse={4-10}`      | 指定第 4 到 10 行为折叠范围        |

有标题的代码块会在文件名或语言名旁显示一个小图标。设 `apps.blog.post.codeLanguageIcons: false` 可关闭图标。单块的 `nobadge` 同时隐藏自动语言名和图标，手写的文件名照常显示。找不到图标的语言只显示文字。

## 代码分组

同一条命令有几种写法时，可以把它们并排放在页签里。`labels` 里的名称用英文逗号分开，与下面的代码块一一对应。开头和结尾的 `:::` 各占一行，`code-group` 前面有一个空格。

````markdown
::: code-group labels=[npm, pnpm]

```sh
npm run dev
```

```sh
pnpm dev
```

:::
````

页签下方不重复显示语言名，手写的文件名仍会保留。点选页签，或者用左右方向键切换。`Home` 和 `End` 跳到首尾。至少放两段代码，标签数量不对或中间夹了普通段落时，原文会照常显示。关闭 `apps.blog.post.codeGroups` 后，每段代码上方保留名称。关闭 JavaScript、打印页面或用阅读器看全文时，也能读到每一段。

## 邮箱链接

在 `apps.blog.post` 打开 `emailProtection: true`，然后在正文里写 `[写信给我](mailto:hello@example.org)`，也可以在 `site/sections.ts` 里填 `profile.contactEmail`。

生成页面时把链接编码，打开页面时由浏览器还原。没有脚本时能看到 `hello [at] example.org`。这个设置只能挡住简单的地址抓取，不能隐藏私密信息。纯文本、代码块或手填摘要里的地址仍按原样显示。

## 外链和图片来源

在 `site/config.yaml` 找到 `apps.blog.post`，按需调整以下两项。默认不改变链接的打开方式，也不限制图片来源。

```yaml
apps:
  blog:
    post:
      externalLinksNewTab: true
      noReferrerDomains: ['images.example.org', '*.example.net']
```

- `externalLinksNewTab` 让正文里的站外 HTTP 和 HTTPS 链接在新标签页打开。站内地址、页内锚点、邮件地址和已经指定 `target` 的链接保持原样。
- `noReferrerDomains` 让浏览器请求指定站点的图片时不发送来源页面地址。只填域名，不带协议或路径。`'*.example.net'` 能匹配 `img.example.net`，不含 `example.net` 本身。通配符要加引号。恢复默认时填 `[]`。

文章页的目录、阅读时间和文末推荐见[文章页配置](article.md)。封面路径和随机图源见[封面图片](covers.md)。
