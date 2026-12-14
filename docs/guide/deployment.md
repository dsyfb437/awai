---
title: 部署、检查与升级
description: 把博客发布到根域名或子目录，检查成品，再给已有博客升级。
order: 8
aliases: [发布到静态托管, 更新主题]
---

## 先构建一次

在有 `package.json` 的目录运行：

```sh
npm run check
npm run build
npm run check:demo
npm run preview
```

`check` 检查 Astro、ESLint 和格式，`build` 生成 `dist/` 和 Pagefind 索引，`check:demo` 检查成品里的站内链接、手册小节、订阅、索引和文章统计。需要单独测试翻篇、组图和仓库卡时，运行 `npm run test:posts` 即可，测试使用临时样本。`check:demo` 还会逐篇检查翻篇顺序、各篇字数之和、口令页的索引设置和阅读量开关。最后一条用于打开构建好的站点。可以依次点一次首页、文章、小节搜索和 RSS，再到手机尺寸看导航。

## GitHub Pages

1. 把博客源码推送到自己的 GitHub 仓库，包括 `package-lock.json` 和 `.github/workflows/pages.yml`。
2. 打开 **Settings → Pages → Build and deployment**，将 **Source** 设为 **GitHub Actions**。
3. 推送到 `main`，或打开 **Actions → Deploy to GitHub Pages → Run workflow**。等 `build` 和 `deploy` 都成功，点 `github-pages` 环境中的网址。

工作流会在构建前读取 GitHub 提供的站点地址。仓库站点的链接会带仓库名，自定义域名生效后重新运行即可。切换域名时也更新源码里的 `site.site`，方便本地构建与其他托管使用。

## 其他静态托管

选择 Node.js 24，安装命令用 `npm ci`，构建命令用 `npm run build`，输出目录填 `dist`。若直接上传文件，上传 `dist/` **里面**的内容。修改文章或设置都要重新构建并部署。

网址如果是 `https://example.org/notes/`，`site.site` 填 `https://example.org`，`site.base` 填 `/notes/`。页面能打开但样式或图片报 404 时，先看看失败的请求是否带上 `/notes/`。

## 更新已有博客

先提交自己的改动，在单独的升级分支操作。从[发行记录](https://github.com/dsyfb437/awai/releases)找到目前使用的版本与目标版本。模板仓库可能没有共同的提交历史，可以按版本查看差异。

```sh
git switch -c update-awai
git remote add awai https://github.com/dsyfb437/awai.git
git fetch awai --tags
git diff --name-status v0.1.0-beta.11 v0.1.0-beta.12
```

`git remote add` 只需做一次。上面以从 beta.11 升到 beta.12 为例。若只想合入某个文件的修改，可以单独查看和应用它的差异。

```sh
git diff --binary --output=.git/awai-update.patch v0.1.0-beta.11 v0.1.0-beta.12 -- site/config.yaml
git apply --3way .git/awai-update.patch
```

### 从 beta.11 升到 beta.12

1. 先把自己的修改提交到本地分支。升级主题代码时一并更新 `package.json` 和 `package-lock.json`，在项目根目录运行 `npm ci`。保留自己的文章、图片和 `site/`。原来的 Twikoo、Giscus 与界面语言设置可以继续用。
2. 对照新版 `site/config.yaml` 检查 `apps.blog.post`。[分享海报](services.md#分享海报)、[图内缩放和 PlantUML](extensions.md#用-plantuml-画时序图)、代码语言图标和 `!!!` 提示框默认开启。以前在正文里用这些符号作普通文本的，先检查渲染效果。[字体设置](site-and-navigation.md#界面语言和字体)可按需添加。
3. 继续用原来的评论服务，可以跳过这步。要用 Waline、Artalk、Disqus 或指定阅读量来源，合并新版 `site/services.ts`、`site/settings.ts` 和 `site/components/sections/Comments.astro`，再按[评论指南](services.md)填入服务地址和顺序。注意保留自己的脚本地址、评论标识和栏目设置。
4. 运行 `npm run check` 和 `npm run build`，再用 `npm run preview` 检查一篇旧文章。若部署在子目录，下载海报并扫码核对站点路径。发布后再用正式域名核对阅读量。

### 从 beta.10 升到 beta.11

1. 保留自己的 `src/content/`、`public/` 和 `site/`。对照 `package.json` 合入 `dev:drafts`、`new-post`、`new-dynamic` 三条命令，并同步 `scripts/`、`astro.config.ts`、`vendor/` 和改过的主题组件。按锁文件运行 `npm ci`。
2. 在 [首页与归档](site-and-navigation.md#首页与归档) 选择列表样式。保留原来的 `list.layout` 即可继续使用列表或网格。分类栏、访客切换和年份折叠默认关闭。
3. [相关文章](writing.md#相关文章与随机推荐) 默认按 `smart` 排序。习惯以前的顺序可以填 `relatedPostsMode: taxonomy`。`randomPostsCount: 0` 保持随机推荐关闭。
4. 沿用老配置时，缺省的 `post.githubCardStats` 和 `post.emailProtection` 都是关闭的。需要仓库数据或邮箱编码时，在 `apps.blog.post` 加上对应的 `true`。随新版本提供的演示配置已打开这两项。
5. 友链头像、相册目录、番组过滤等字段要和 `site/sections.ts` 的类型声明一起合入。
6. 同步 `site/collections.ts`、`src/utils/collection.ts`、`src/utils/published-content.ts` 和 `src/utils/blog.ts`。自定义集合保留原来的目录和文件匹配规则。运行 `npm run dev:drafts` 确认草稿，再用正式构建检查 `dist/` 中没有 `__drafts/` 和草稿独占的配图。

### 从 beta.9 升到 beta.10

1. 保留自己的文章和站点设置。合入 `package.json`、`package-lock.json`、`astro.config.ts`、`tsconfig.json`、`src/`、`vendor/` 和 `scripts/` 的修改，运行 `npm ci`。Mermaid 用的渲染器随项目安装，无需另起服务。
2. 在 `site/config.yaml` 的 `apps.blog.post` 下对照 `wikiLinks`、`postCards`、`mermaid`、`mdxComponents` 和 `githubUser`。四个开关默认打开，用户名默认留空。原文中要保留双层方括号或 Mermaid 源码时，先关闭对应开关。
3. 如果以前给 `@` 配过别名，把 `@/components/firefly-mdx` 这条具体的路径放在它前面。从旧版搬来的 `GithubStats` 需要指定 `user` 或配置 `githubUser`，只读取公开资料。原先的等级和提交次数不会一并迁移。
4. 参考《Wiki 链接、图表与 MDX 组件》插入一个小节链接、一张文章卡、一个图表和一组页签。运行 `npm run check`、`npm run build`、`npm run check:demo`。打开预览，检查卡片目标、明暗图和全文订阅。部署到子目录时再核对一次链接前缀。

### 从 beta.8 升到 beta.9

1. 更新 `astro.config.ts`、`src/`、`vendor/` 及 `scripts/` 下的文章检查脚本。保留自己的文章、站点配置和媒体文件。此版没有新增依赖。
2. 在 `site/config.yaml` 的 `apps.blog.post` 下对照 `codeGroups`、`externalLinksNewTab`、`noReferrerDomains` 和 `viewTimeoutMs`。不填也能构建。代码分组默认打开，外链默认在当前窗口打开，图片域名列表为空，Twikoo 阅读量最多等 12 秒。
3. 按《写作、封面与文章页》里「代码分组」的例子插入两条命令。构建后先切换页签，再检查全文订阅里两条命令是否都在。开启外链新窗口后，点一下文章内的目录和站外链接，确认只有后者打开新标签页。

### 从 beta.7 升到 beta.8

1. 保留自己的 `src/content/` 和 `public/`。先在分支里合入主题更新，逐项对照 `site/`。若沿用旧的 `site/collections.ts`，注意项目集合现在使用 `projectCollection`。旧的单网址写法仍然可用。
2. 检查 `site/settings.ts` 的 `postViewService`、`site/config.yaml` 的 `apps.blog.post` 和 `apps.blog.feed`。已有 Twikoo 服务但不准备计数，可先把 `showViews` 设为 `false`。不需要旧文提示可设 `outdatedAfterDays: 0`。
3. 连同 `astro.config.ts`、`vendor/`、`src/` 和 `scripts/check-posts.mjs` 一起更新。文章页的图注在构建阶段生成，只复制页面模板不会生效。将 `scripts/post-features.test.mjs` 和 `package.json` 中的 `test:posts`、`check:demo` 命令一起更新。重新运行 `npm ci`。
4. 按本篇开头的步骤构建和检查。找一篇带插图的旧文章，确认图注和旧文提示，再从页末打开相邻文章。若配置了子目录，核对地址中只有一份目录前缀。

## 常见问题

- **开发时搜不到刚修改的正文。** 开发服务器可能还在使用上次构建的全文索引，重新构建后用 `npm run preview` 验证。
- **菜单里没有刚开启的栏目。** 先确认使用的预设以及对应的 `enabledSections`，再看 `site/navigation.ts` 的菜单里有没有它。
- **接入服务后仍然显示样本。** 番组计划需要填写 `userId`，公共评论需要完整的 Twikoo 或 Giscus 配置。改完重新构建，在成品预览里核对。
