---
title: 1.0 兼容范围
description: 运行环境、文章字段、组件入口和公开网址。
order: 16
group: 查阅
aliases: [1.x, 兼容性, 版本支持]
---

Awai 1.0.0 是第一个正式版。下文列出 1.x 保留的写法和网址。今后如果某种写法需要替换，会先在[更新记录](https://github.com/dsyfb437/awai/blob/main/CHANGELOG.md)里说明受影响的版本、替代写法和过渡办法。

## 运行环境

- 构建最低要求是 Node.js 22.23.4。推荐 Node.js 24，使用源码附带的锁文件运行 `npm ci`。
- 构建后只需托管 `dist/` 中的静态文件。部署到子目录时，确认 `site.base` 与公开路径相同，例如 `/notes/`。GitHub Pages 的配套工作流会读取实际地址。
- 首页、归档和公开文章在关闭脚本时也能阅读。全文搜索、解锁口令文章、评论和图片放大需要 JavaScript。1.0.0 在 Chrome、Firefox 和 WebKit 上检查导航、阅读与搜索。[测试版本与范围](https://github.com/dsyfb437/awai/blob/v1.0.0/docs/verification.md)

## 站点设置

1.x 保留 1.0 发布时的 91 项 YAML 配置名和省略时的行为。[配置速查](reference.md)还列出了 1.4 新增的头像、正文宽度、字号和行高。模板值和省略时的默认值可能不同。例如模板里写了 `site.trailingSlash: true`，省略它时默认是 `false`。更改前请确认是否想让文章网址以斜杠结尾。

站名和域名写在 `site/config.yaml`，菜单和页脚链接放在 `site/navigation.ts`，栏目资料放在 `site/sections.ts`，服务设置放在 `site/services.ts`，样式放在 `site/site.css`。

从 1.9 起，[音乐播放器和看板娘](widgets.md)放在 `site/widgets.ts`。没有这个文件的旧站保持原样，升级后不用补配置。

从 1.3 起，独立样式、脚本和组件可以放在 [`site/extensions/`](customization.md)。没有这个目录的旧站可以直接沿用原配置。

## 文章与组件

[文章信息](writing.md#文章开头可以写什么)中 `title` 和 `published` 必填，可选字段包括以下几组。

- 地址、日期和显示顺序用 `slug`、`updated`、`draft`、`pinned`、`lang`。
- 摘要、封面和图注用 `description`、`image`、`imageAlt`、`imageCaptions`。
- 归档、系列和署名用 `category`、`tags`、`series`、`seriesOrder`、`author`。
- 评论、来源和许可用 `comment`、`sourceLink`、`outdatedAfterDays`、`licenseName`、`licenseUrl`。单篇的网页元数据放在 `metadata` 里。
- 口令和提示用 `password`、`passwordHint`。标题可搜索，手写摘要和提示可以公开显示。把带口令的源稿提交到公开仓库，别人仍然能读到 Markdown 原文。未发表的稿件请用 `draft: true`，另行确认源码仓库的可见性。

新文章可以从 `~/components/awai-mdx` 导入 [MDX 组件](extensions.md)。旧文章中的 `@/components/firefly-mdx` 也保留。两个入口都提供 `Badge`、`Steps`、`StepItem`、`Timeline`、`TimelineItem`、`TabGroup`、`Showcase`、`ShowcaseItem` 和 `GithubStats`。

## 公开网址

按新模板的配置，第一篇文章 `src/content/posts/hello.md` 的地址是 `/posts/hello/`。以后想整理文件夹又保留原来的链接，可以先在文首写明 `slug: hello`。若改过 `apps.blog.post.permalink`、站点子目录或末尾斜杠，先核对旧链接和评论标识。

| 内容             | 默认地址                             |
| ---------------- | ------------------------------------ |
| 首页、归档、搜索 | `/`、`/archive/`、`/search/`         |
| 分类、标签、系列 | `/categories/`、`/tags/`、`/series/` |
| RSS、Atom        | `/rss.xml`、`/atom.xml`              |
| 订阅说明         | `/rss/`、`/atom/`                    |
| 站点地图         | `/sitemap-index.xml`                 |

上表按根目录部署列出。发布在 `/notes/` 下时，归档地址就是 `/notes/archive/`。可选栏目的地址见[栏目设置](pages.md)。

组件内部的 HTML 层级、CSS 类名、构建后的资源文件名和搜索索引格式可能变化。定制这些部分的站点，在预览里检查一次相关页面再发布。遇到旧配置或旧地址失效，可以[报告问题](https://github.com/dsyfb437/awai/issues/new/choose)，附上版本、最小示例和预期地址。
