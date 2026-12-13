---
title: 部署、检查与升级
description: 把博客发布到根域名或子目录，检查成品，再给已有博客升级。
order: 7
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

`check` 检查 Astro、ESLint 和格式，`build` 生成 `dist/` 和 Pagefind 索引，`check:demo` 检查成品里的站内链接、订阅、索引和文章统计。需要单独测试翻篇、组图和仓库卡时，运行 `npm run test:posts` 即可，测试使用临时样本。`check:demo` 还会逐篇检查翻篇顺序、各篇字数之和、口令页的索引设置和阅读量开关。最后一条用于打开构建好的站点。可以依次点一次首页、文章、小节搜索和 RSS，再到手机尺寸看导航。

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
git diff --name-status v0.1.0-beta.7 v0.1.0-beta.8
```

`git remote add` 只需做一次。上面以从 beta.7 升到 beta.8 为例。若只想合入一个文件的修改，先查看该文件，再应用差异：

```sh
git diff --binary --output=.git/awai-update.patch v0.1.0-beta.7 v0.1.0-beta.8 -- src/assets/styles/tailwind.css
git apply --3way .git/awai-update.patch
```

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
