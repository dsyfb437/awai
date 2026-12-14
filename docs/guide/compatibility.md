---
title: 1.0 兼容范围
description: 从旧版升级时，哪些配置、文章写法和地址可以继续用。
order: 15
aliases: [RC1, 兼容性, 版本支持]
---

## 从哪个版本升级

`v1.0.0-rc.1` 是第一个候选版。已经在写博客的用户可以先在副本里试一次。[升级与回退的完整步骤](deployment.md#更新已有博客)

| 当前版本           | 到 RC1 的路径                                                               |
| ------------------ | --------------------------------------------------------------------------- |
| beta.16 至 beta.18 | 直接指定 `v1.0.0-rc.1`                                                      |
| beta.13 至 beta.15 | 先升到 `v0.1.0-beta.18`，再升到 `v1.0.0-rc.1`                               |
| beta.12 及以前     | 先按[旧站升级说明](deployment.md)补齐升级工具和站点配置，再按上面的路径继续 |
| 从其他主题搬来     | 另建一个 Awai 站点，先做[文章迁移预检](migration.md)                        |

一次回退只能撤销最近一步升级。跨版本更新前，先把整个站点和未提交的稿件一起备份。自己维护的手册、工作流和站点文件会保留。

## 运行环境

- 构建最低要求是 Node.js 22.22.3。推荐 Node.js 24，使用源码附带的锁文件运行 `npm ci`。升级命令还需要 Git。
- 构建后只需托管 `dist/` 中的静态文件。部署到子目录时，确认 `site.base` 与公开路径相同，例如 `/notes/`。GitHub Pages 的配套工作流会读取实际地址。
- 首页、归档和公开文章在关闭脚本时也能阅读。全文搜索、解锁口令文章、评论和图片放大需要 JavaScript。候选版在 Chrome、Firefox 和 WebKit 上检查导航、阅读与搜索。[测试版本与范围](https://github.com/dsyfb437/awai/blob/v1.0.0-rc.1/docs/verification.md)

## 站点设置

1.x 保留[配置速查](reference.md)里这 91 项 YAML 配置的名称和省略时的行为。新建站点有些值直接写在模板里。比如模板写了 `site.trailingSlash: true`，旧站没写这一项时默认值是 `false`。升级时保留自己的 YAML，就能沿用原来的网址习惯。

把菜单和页脚链接放在 `site/navigation.ts`，栏目资料放在 `site/sections.ts`，服务设置放在 `site/services.ts`，样式放在 `site/site.css`。升级器会保留 `site/`、`src/content/`、`public/`、`docs/`、`.github/` 和 `.env`。遇到双方都改过的主题文件，先处理冲突再升级。

## 文章与组件

[文章开头的写法](writing.md)保持兼容。`title` 和 `published` 必填，可选字段包括以下几组。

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
