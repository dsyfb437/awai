---
title: 部署与发布
description: 检查成品，发布到 GitHub Pages、Cloudflare Pages、Vercel 或自己的服务器。
order: 2
group: 开始使用
aliases: [发布到静态托管]
---

如果用 GitHub 仓库管理博客，可以直接选 [GitHub Pages](#github-pages)。也可以把仓库接到 [Cloudflare Pages](#cloudflare-pages) 或 [Vercel](#vercel)。已有服务器时，只需上传[构建好的文件](#其他静态托管)。

演示站和作者的个人博客用 GitHub Pages。1.4 也在 Cloudflare Pages 和 Vercel 上分别部署了本地构建的 `dist/`，核对了文章页、全文索引、订阅和站点地图。下面同时列出接入 Git 和直接上传的做法。

## 先构建一次

在有 `package.json` 的目录运行以下命令。Windows 上请避开含 `#` 的项目路径，Vite 可能读不到 `astro.config.ts`。

```sh
npm run doctor
npm run preview
```

`doctor` 会构建博客并检查生成的 `dist/`。打开终端给出的预览地址，从首页点进刚写的文章，再到搜索页输入一段正文。开发模式没有最新的全文索引，检查搜索以这次预览为准。完成后按 Ctrl+C 停止预览。

## 发布前检查

| 博客地址                     | `site.site`           | `site.base` |
| ---------------------------- | --------------------- | ----------- |
| `https://example.org/`       | `https://example.org` | `/`         |
| `https://example.org/notes/` | `https://example.org` | `/notes/`   |

在 `site/config.yaml` 里把示例域名换成自己的域名。使用仓库自带的 GitHub Pages 工作流时，这两项会在构建时自动填写。

```sh
npm run doctor -- --production
```

这条命令会重新构建。`example.org`、`.test` 结尾的域名和本机地址只供本地预览，正式检查会拦下这些地址。还没拿到正式域名时，先用 `npm run doctor`。检查失败后 `dist/` 里可能还留着上次的文件，等本次构建成功后再上传。

| 终端提示     | 先看哪里                                                                                             |
| ------------ | ---------------------------------------------------------------------------------------------------- |
| 未知配置项   | 按报错给出的路径在 `site/config.yaml` 里找。比如 `showWordCout` 少写了一个 `n`，应为 `showWordCount` |
| 重复的 slug  | 查看列出的两个文件，保留已发布文章的旧地址，给另一篇单独取名。草稿也占用标识                         |
| 文章路径冲突 | 对照 `apps.blog.post.permalink`，检查分类和嵌套目录拼成的完整地址                                    |
| 文件不存在   | 从箭头左边的页面找右边的链接。先核对文件名大小写、子目录和随文图片路径                               |
| 找不到锚点   | 打开目标页，复制新标题旁的小节链接。改过标题后旧锚点可能已经失效                                     |

检查会核对源稿和生成的页面，逐个检查站内链接、图片和小节锚点。外部地址和脚本运行后插入的链接需要自己打开看看。同一域名下有独立部署的项目，见[站点路径设置](site-and-navigation.md#站名署名和域名)。

## GitHub Pages

用模板创建仓库时，已经带上了构建和发布步骤。只要选一次[发布来源](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)，GitHub 提示添加工作流时可以跳过。

1. 把博客源码推送到自己的 GitHub 仓库，包括 `package-lock.json` 和 `.github/workflows/pages.yml`。
2. 打开 **Settings → Pages → Build and deployment**，将 **Source** 设为 **GitHub Actions**。
3. 推送到 `main`，或打开 **Actions → Deploy to GitHub Pages → Run workflow**。等 `build` 和 `deploy` 都成功，点 `github-pages` 环境中的网址。

工作流会在构建前读取 GitHub 提供的站点地址。仓库站点的链接会带仓库名，自定义域名生效后重新运行即可。切换域名时也更新源码里的 `site.site`，方便本地构建与其他托管使用。

如果是从向导下载的博客，先解压，进入有 `package.json` 的目录。新建一个空的 GitHub 仓库，在本地执行以下命令。把 `git remote add` 中的地址换成你仓库的 HTTPS 地址。提交前用 `git status` 看一眼，别把私人草稿或不想公开的照片一起推上去。

```sh
git init -b main
git add .
git status
git commit -m "写下第一篇文章"
git remote add origin https://github.com/your-name/your-blog.git
git push -u origin main
```

然后去 Settings 启用 GitHub Pages，手动运行一次上面的工作流。以后更新文章只需提交和推送。

## Cloudflare Pages

用 Git 自动部署时，按 Cloudflare 的 [Pages 仓库接入说明](https://developers.cloudflare.com/pages/get-started/git-integration/)导入项目。控制台也提供 Workers，新建项目时留意选择的是 Pages。

1. 打开 **Workers & Pages**，创建应用，进入 Pages，导入博客所在的 GitHub 或 GitLab 仓库。生产分支选你平时发布用的分支，通常是 `main`。
2. 根目录选含 `package.json` 的目录。使用 Astro 预设，把构建命令改成 `npm run doctor -- --production`，输出目录填 `dist`。在[构建环境](https://developers.cloudflare.com/pages/configuration/build-image/)里把 `NODE_VERSION` 设为 `24`。
3. 把 `site/config.yaml` 的 `site.site` 设为自己的正式域名，`site.base` 一般为 `/`。使用平台分配的地址时，核对项目实际分到的 `pages.dev` 地址。第一次还不知道地址，可以先用 `npm run doctor` 构建一次，拿到网址后改好配置，再开启正式检查并重新部署。
4. 打开部署结果里的首页和一篇文章，刷新文章页，再搜一段正文。查看 `/rss.xml` 中的文章网址有没有指向自己的域名。

不想连接源码仓库，可以新建 [Direct Upload 项目](https://developers.cloudflare.com/pages/get-started/direct-upload/)，把本地构建好的 `dist` 目录拖入上传区。Git 集成与直接上传是两种不同的建站方式，首次创建时选好。

也可以在终端用 [Wrangler](https://developers.cloudflare.com/pages/get-started/direct-upload/) 上传。先创建一次项目，把下面的 `my-blog` 换成自己的项目名。确认项目分到的域名，写好 `site.site`，再执行最后两条。

```sh
npx wrangler login
npx wrangler pages project create my-blog --production-branch main
npm run doctor -- --production
npx wrangler pages deploy dist --project-name my-blog --branch main
```

直接上传的项目以后要改成 Git 集成，需要另建项目。

## Vercel

1. 在 Vercel 新建项目并导入博客仓库。Root Directory 指向 `package.json` 所在的目录，框架选 [Astro](https://vercel.com/docs/frameworks/frontend/astro)。
2. 打开[构建设置](https://vercel.com/docs/builds/configure-a-build)，将 Install Command 设为 `npm ci`，Build Command 设为 `npm run doctor -- --production`，Output Directory 填 `dist`。可在项目设置里选择 [Node.js 24.x](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)。Awai 默认输出静态页面，无需额外的服务端适配器。
3. 在 `site/config.yaml` 填写正式域名和站点路径后部署。若第一次需要先拿到 `vercel.app` 地址，可以临时用 `npm run doctor`，确认正式地址后再补上 `-- --production`。预览分支的临时网址不用写进配置。
4. 在生产地址打开一篇文章，检查页面源代码中的 `canonical` 和 `/sitemap-0.xml`。换了自定义域名时同步修改 `site.site`，再重新部署。

只想上传已经生成的网页，可以用 [Vercel CLI](https://vercel.com/docs/cli/deploy)。先构建，再在 `dist/` 里用 [vercel link](https://vercel.com/docs/cli/link) 选择自己的项目。部署时确认根目录里只有要公开的文件。如果重新构建清掉了 `.vercel/`，再次关联同一个项目即可。

```sh
npm run doctor -- --production
cd dist
npx vercel link
npx vercel deploy --prod --archive=tgz
```

如果希望地址保留末尾的斜杠，在上传目录里加一份 `vercel.json`，填入 `{"trailingSlash":true,"cleanUrls":true}`。每次更新后检查文章直达链接和不存在的网址是否分别返回 200 和 404。

只使用 Cloudflare Pages 或 Vercel 时，可以在 GitHub 的 Actions 页面停用模板自带的 **Deploy to GitHub Pages** 工作流，避免每次推送都触发另一份部署。

## 其他静态托管

选择 Node.js 24，安装命令用 `npm ci`，构建命令用 `npm run doctor -- --production`，输出目录填 `dist`。若直接上传文件，上传 `dist/` **里面**的内容。修改文章或设置都要重新构建并部署。

部署到子目录时，确保文件也放在对应目录下。例如 `site.base` 为 `/notes/` 时，访问 `/notes/index.html` 应能打开博客首页。

## 以后怎么发文章

接入 Git 的站点，推送到发布分支就会触发构建。手动部署时，重新运行 `npm run doctor -- --production`，再上传生成的文件。确认首页能打开新文章，文章内的图片和站内链接也能访问。

改过模板或脚本，可以额外运行 `npm run check` 检查类型、代码和格式。想验证手册翻页、订阅、文章统计和口令页等功能，在构建成功后运行 `npm run check:demo`。

## 常见问题

[首页正常，点进文章却是 404](faq.md#首页正常文章或图片却是-404) · [搜不到新文章](faq.md#搜不到刚写的文章) · [查看全部问题](faq.md)
