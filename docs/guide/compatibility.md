---
title: 更新主题
description: 检查更新、回退版本和 1.x 兼容范围。
order: 4
group: 入门
aliases: [1.x, 兼容性, 版本支持]
---

## 更新主题

在博客根目录运行 `npm run theme:check`。它通过 Git 读取 [Awai 的发布版本](https://github.com/dsyfb437/awai/releases)，比较当前版本、本地改动和目标版本，列出要更新的文件。检查不会修改博客。

从 GitHub 模板或建站向导创建的博客，源码可能比同版本的标签多几次提交。新版工具会核对这些提交，只有内容一致的文件才会被识别为原版。更新目标仍然是发布标签。

用 1.11.0 建站时，如果检查结果里有自己没改过的文件，把[独立升级脚本](https://awai-demo.vercel.app/setup/awai-upgrade.mjs)保存到博客根目录，运行 `node awai-upgrade.mjs check`。确认有新版且没有冲突后，用 `node awai-upgrade.mjs apply` 替代下面的第一条命令。需要撤回时运行 `node awai-upgrade.mjs rollback`。

确认更新范围后，先提交或备份自己的改动，再执行以下命令。

```sh
npm run theme:update
npm ci
npm run doctor
npm run preview
```

- `site/`、`src/content/`、`public/` 和 `docs/` 保留本地内容。配置示例有变动时，按终端列出的文件对照新版，选用需要的设置。
- 如果同一份主题文件两边都改过，更新会在写入前停止。按提示合并冲突后重新检查。
- 如需回退，在同一目录运行 `npm run theme:rollback`，然后重新执行 `npm ci` 和 `npm run doctor`。回退使用最近一次更新的本地备份。如果更新后又改过其中的文件，先保存这些改动。

预览时打开一篇旧文章，核对原网址、评论和图片。发布步骤见[部署与发布](deployment.md)。

## 评论区的语言

更新到 1.10 后，原来固定使用中文的评论区仍会显示中文。想让它随页面切换，在 `site/services.ts` 里把所用服务的 `lang` 改成 `'auto'`。Artalk 用 `locale`，Disqus 在后台设置。自托管 Artalk 的站点请核对[客户端版本和语言包](services.md#artalk)。

## 运行环境

- 构建最低要求是 Node.js 22.23.4。推荐 Node.js 24，使用源码附带的锁文件运行 `npm ci`。
- 构建后只需托管 `dist/` 中的静态文件。部署到子目录时，确认 `site.base` 与公开路径相同，例如 `/notes/`。GitHub Pages 的配套工作流会读取实际地址。
- 首页、归档和公开文章在关闭脚本时也能阅读。全文搜索、解锁口令文章、评论和图片放大需要 JavaScript。

## 站点设置

Awai 1.x 保留 1.0 的 YAML 配置名和省略时的默认行为。[配置速查](reference.md)分别列出模板中的取值和省略时的默认值。例如模板里写了 `site.trailingSlash: true`，省略它时默认是 `false`。更改前请确认是否想让文章网址以斜杠结尾。

站名和域名写在 `site/config.yaml`，菜单和页脚链接放在 `site/navigation.ts`，栏目资料放在 `site/sections.ts`，服务设置放在 `site/services.ts`，样式放在 `site/site.css`。

`site/widgets.ts` 和 `site/extensions/` 都是可选的。需要[音乐播放器或看板娘](widgets.md)时再添加前者，自己的[组件和脚本](customization.md)放在后者。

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
