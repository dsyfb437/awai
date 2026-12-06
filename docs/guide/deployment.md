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

`check` 检查 Astro、ESLint 和格式，`build` 生成 `dist/` 和 Pagefind 索引，`check:demo` 检查成品里的站内链接、订阅、索引和文章统计。最后一条用于打开构建好的站点。可以依次点一次首页、文章、小节搜索和 RSS，再到手机尺寸看导航。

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
git diff --name-status v0.1.0-beta.6 v0.1.0-beta.7
```

`git remote add` 只需做一次。上面以从 beta.6 升到 beta.7 为例。若只想合入一个文件的修改，先查看该文件，再应用差异：

```sh
git diff --binary --output=.git/awai-update.patch v0.1.0-beta.6 v0.1.0-beta.7 -- src/components/blog/PostBody.astro
git apply --3way .git/awai-update.patch
```

完整升级时需要一并对照配置、组件和依赖。保留自己的 `site/` 设置、`src/content/` 稿件和 `public/` 资源，把新增字段合进相应文件。beta.7 的分篇文档在 `docs/guide/`；启用 `guide` 时，需要把这些 Markdown 和对应路由一起更新。若依赖有变化，重新运行 `npm ci`，再执行本篇开头的四条命令。

## 常见问题

- **开发时搜不到刚修改的正文。** 开发服务器可能还在使用上次构建的全文索引，重新构建后用 `npm run preview` 验证。
- **菜单里没有刚开启的栏目。** 先确认使用的预设以及对应的 `enabledSections`，再看 `site/navigation.ts` 的菜单里有没有它。
- **接入服务后仍然显示样本。** 番组计划需要填写 `userId`，公共评论需要完整的 Twikoo 或 Giscus 配置。改完重新构建，在成品预览里核对。
