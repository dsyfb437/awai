---
title: 部署、检查与升级
description: 把博客发布到根域名或子目录，检查成品，再给已有博客升级。
order: 8
aliases: [发布到静态托管, 更新主题]
---

## 先构建一次

项目路径尽量不要含 `#`。在 Windows 上，升级脚本能处理这样的路径，但 Vite 在读取 `astro.config.ts` 时可能失败。

在有 `package.json` 的目录运行下面的命令。

```sh
npm run check
npm run doctor
npm run check:demo
npm run preview
```

`npm run check` 检查类型、代码和格式。`npm run doctor` 重新构建、生成 Pagefind 索引，并核对这一次的 `dist/`。通过后可以直接用 `npm run preview` 看成品，命令不会上传文件。

`npm run check:demo` 多跑一轮测试，检查手册目录、订阅、文章统计、翻篇顺序、口令页和阅读量开关。它使用已经生成的成品，改过文章要先重新构建。

## 发布前检查

日常用的 `npm run build` 也会检查配置、源稿和成品。正式发布前，可以用下面的命令代替本地构建。

```sh
npm run doctor -- --production
```

这一步还会拦下示例域名和本机地址。先把 `site/config.yaml` 里的 `site.site` 换成实际域名。如果域名由 GitHub Pages 分配，工作流会先写好地址和子目录，再执行检查。

| 终端提示     | 先看哪里                                                                                             |
| ------------ | ---------------------------------------------------------------------------------------------------- |
| 未知配置项   | 按报错给出的路径在 `site/config.yaml` 里找。比如 `showWordCout` 少写了一个 `n`，应为 `showWordCount` |
| 重复的 slug  | 查看列出的两个文件，保留已发布文章的旧地址，给另一篇单独取名。草稿也占用标识                         |
| 文章路径冲突 | 对照 `apps.blog.post.permalink`，检查分类和嵌套目录拼成的完整地址                                    |
| 文件不存在   | 从箭头左边的页面找右边的链接。先核对文件名大小写、子目录和随文图片路径                               |
| 找不到锚点   | 打开目标页，复制新标题旁的小节链接。改过标题后旧锚点可能已经失效                                     |

检查会按当前文章集合和发布开关生成一份清单，再逐篇核对文章 ID、网址、HTML 和 `api/allPostMeta.json`。草稿会排除，口令页按 `includeProtectedPosts` 处理。上次生成的 `dist/` 可能还在，只有本次命令成功后才能上传。

链接检查读取成品 HTML 里的站内链接、锚点和图片等资源，包括 `srcset`。它不会访问外站，也无法检查浏览器运行脚本后才出现的链接或解锁后的正文。同一域名下另有独立部署的项目时，见[站点路径设置](site-and-navigation.md#站名署名和域名)。

## GitHub Pages

用模板创建仓库时，已经带上了构建和发布步骤。只要选一次[发布来源](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)，GitHub 提示添加工作流时可以跳过。

1. 把博客源码推送到自己的 GitHub 仓库，包括 `package-lock.json` 和 `.github/workflows/pages.yml`。
2. 打开 **Settings → Pages → Build and deployment**，将 **Source** 设为 **GitHub Actions**。
3. 推送到 `main`，或打开 **Actions → Deploy to GitHub Pages → Run workflow**。等 `build` 和 `deploy` 都成功，点 `github-pages` 环境中的网址。

工作流会在构建前读取 GitHub 提供的站点地址。仓库站点的链接会带仓库名，自定义域名生效后重新运行即可。切换域名时也更新源码里的 `site.site`，方便本地构建与其他托管使用。

## Cloudflare Pages

用 Git 自动部署时，按 Cloudflare 的 [Pages 仓库接入说明](https://developers.cloudflare.com/pages/get-started/git-integration/)导入项目。控制台也提供 Workers，新建项目时留意选择的是 Pages。

1. 打开 **Workers & Pages**，创建应用，进入 Pages，导入博客所在的 GitHub 或 GitLab 仓库。生产分支选你平时发布用的分支，通常是 `main`。
2. 根目录选含 `package.json` 的目录。使用 Astro 预设，把构建命令改成 `npm run doctor -- --production`，输出目录填 `dist`。在[构建环境](https://developers.cloudflare.com/pages/configuration/build-image/)里把 `NODE_VERSION` 设为 `24`。
3. 把 `site/config.yaml` 的 `site.site` 设为自己的正式域名，`site.base` 一般为 `/`。使用平台分配的地址时，核对项目实际分到的 `pages.dev` 地址。第一次还不知道地址，可以先用 `npm run doctor` 构建一次，拿到网址后改好配置，再开启正式检查并重新部署。
4. 打开部署结果里的首页和一篇文章，刷新文章页，再搜一段正文。查看 `/rss.xml` 中的文章网址有没有指向自己的域名。

不想连接源码仓库，可以新建 [Direct Upload 项目](https://developers.cloudflare.com/pages/get-started/direct-upload/)，把本地构建好的 `dist` 目录拖入上传区。Git 集成与直接上传是两种不同的建站方式，首次创建时选好。

## Vercel

1. 在 Vercel 新建项目并导入博客仓库。Root Directory 指向 `package.json` 所在的目录，框架选 [Astro](https://vercel.com/docs/frameworks/frontend/astro)。
2. 打开[构建设置](https://vercel.com/docs/builds/configure-a-build)，将 Install Command 设为 `npm ci`，Build Command 设为 `npm run doctor -- --production`，Output Directory 填 `dist`。可在项目设置里选择 [Node.js 24.x](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)。Awai 默认输出静态页面，无需额外的服务端适配器。
3. 在 `site/config.yaml` 填写正式域名和站点路径后部署。若第一次需要先拿到 `vercel.app` 地址，可以临时用 `npm run doctor`，确认正式地址后再补上 `-- --production`。预览分支的临时网址不用写进配置。
4. 在生产地址打开一篇文章，检查页面源代码中的 `canonical` 和 `/sitemap-0.xml`。换了自定义域名时同步修改 `site.site`，再重新部署。

只使用 Cloudflare Pages 或 Vercel 时，可以在 GitHub 的 Actions 页面停用模板自带的 **Deploy to GitHub Pages** 工作流，避免每次推送都触发另一份部署。

## 其他静态托管

选择 Node.js 24，安装命令用 `npm ci`，构建命令用 `npm run doctor -- --production`，输出目录填 `dist`。若直接上传文件，上传 `dist/` **里面**的内容。修改文章或设置都要重新构建并部署。

网址如果是 `https://example.org/notes/`，`site.site` 填 `https://example.org`，`site.base` 填 `/notes/`。页面能打开但样式或图片报 404 时，先看看失败的请求是否带上 `/notes/`。

## 更新已有博客

先在博客根目录运行下面的命令。这里的 Git 只用来读取 [Awai 发布标签](https://github.com/dsyfb437/awai/releases)，用模板创建的仓库和解压得到的目录都能升级。

```sh
npm run theme:check
```

第一行会列出当前版本和目标版本。后面用 `+`、`~`、`-` 标出会新增、修改和删除的文件。检查不会改动博客。使用 beta 版时，检查会包含新的 beta 标签。进入正式版后默认只跟随正式版。

### 安装更新

先保存手头的工作，停掉本地预览。可以给项目做一次备份，或把改动提交到自己的分支。指定刚看过的版本，就能确保安装的版本与检查时一致。下面以 beta.15 为例。

```sh
npm run theme:update -- v0.1.0-beta.15
npm ci
npm run doctor
npm run preview
```

省略 `-- v0.1.0-beta.15` 会选择当前最新版本。`theme:check` 也接受同样的版本参数。刷新首页、打开一篇文章，确认菜单、图片、订阅和评论都正常，再按原来的方式发布。升级命令只改本地源码，不会替你提交或推送。

- 文章、动态和随文图片放在 `src/content/`，其他静态文件放在 `public/`。这两处和 `site/`、`.env`、`.github/`、文档都由你维护。新版的配置示例有变化时，检查结果会列出文件名，可以打开版本对比链接按需补上。
- 升级范围包括 `src/` 中的主题代码、`vendor/`、`scripts/`、许可文件、根目录的 Astro、TypeScript、ESLint、Prettier 配置和两份 npm 清单。只处理发布标签之间有变动的文件。自己加的文件会保留，除非它和新版新增的文件同名且内容不同，这时会提示冲突。
- 不要手改 `package.json` 的 `version`。升级时用它找到原版，再把原版、本地文件和目标版本逐个比较。改过的包名、主页、作者等项目资料可以保留。自行修改过脚本、依赖或锁文件中的依赖树时，需要手动核对。其他文件两边都有改动时，整次更新都会停在写入之前。

### 遇到冲突

例如你改了 `src/components/widgets/Footer.astro`，新版也改了它。先把自己的版本复制到站点目录外，打开检查结果里的版本对比链接，把该文件恢复成当前发布版的内容，或换成目标版本的原文件。重新运行检查和升级，再按需合回定制。页脚链接可以放在 `site/navigation.ts`，这样下次升级时就不必再合并这些链接。

### 回到上一版

```sh
npm run theme:rollback
npm ci
npm run build
```

回退读取最近一次成功升级前的本机备份，恢复源码时不用联网。安装依赖时可能需要网络。升级后新写的文章会保留。如果又改了需要还原的主题文件，先把改动另存，恢复到升级后的内容再执行回退。升级中断时也可以用回退命令恢复。

备份按项目的绝对路径分开保存，升级成功时会打印路径。切换电脑、移动项目或清理本地状态目录前，请另存备份。Windows 默认放在 `%LOCALAPPDATA%/awai/`，其他系统默认放在 `~/.local/state/awai/`。设置过 `XDG_STATE_HOME` 时优先使用该目录。

### 从 beta.14 升到 beta.15

已经写了一段时间的博客，照常升级即可。原有的 `site/preset.ts`、`site/sections.ts` 和文章目录都会保留，不需要运行 `npm run setup`。旧配置缺少新版的两个字段时，向导会退出并保留原文件。

想改用新版的向导和栏目开关，可以在博客副本里完成下面几步。

1. 对照 [beta.15 的站点配置](https://github.com/dsyfb437/awai/tree/v0.1.0-beta.15/site)，把 `site/preset.ts`、`site/collections.ts` 和 `site/sections.ts` 的改动合到自己的配置里，保留已有栏目、个人资料和自定义数据路径。自己改过菜单的也对照一下 `site/navigation.ts`。
2. 在 `site/config.yaml` 的 `site` 下加上 `preset: minimal` 和 `sections: [about]`。后者换成原来启用的[栏目键](pages.md#开放要用的栏目)，需要主题文档就加 `guide`。不要只加这两个字段而跳过第一步。
3. 检查 `src/content/projects/` 和 `src/content/dynamic/`。更新器不会移动任何稿件。旧版附带的两个示例项目和三篇示例动态还在原处，确认内容完全属于示例后，可以移到对应的 `examples/` 子目录。已有自己的内容就保留在原处。三个集合的顶层 `examples/` 今后都只在 `demo` 里收录。
4. 运行 `npm run setup -- --dry-run` 看看设置。再用 `npm run doctor` 和 `npm run preview` 核对首页、项目、动态和搜索。要回退主题时，手动合并过的配置和移动过的稿件也要从自己的备份恢复。

### 从 beta.13 升到 beta.14

1. 按上面的步骤更新并运行 `npm ci`。如果之前改过配置键名，按检查结果修正拼写。自定义参数可以放在自己的 `site/*.ts` 文件里。
2. 旧站没有 `site.timeZone` 时沿用 UTC。地址里含年份、月份或日期的站点，先看之前在哪里构建。原来按北京时间生成的地址可设置 `site.timeZone: Asia/Shanghai`。用旧站的 `sitemap-0.xml` 对照新站，重点检查跨年和午夜附近的文章。若要换地址，先准备好重定向。
3. 运行 `npm run doctor`，在本地核对报错里的源稿、文章数和网址。示例域名可用于本地试用。
4. 更新器会保留自己的 `.github/` 和 `docs/`。若沿用旧的 Pages 工作流，可把写入域名后的 `npm run build` 换成 `npm run doctor -- --production`。本地手册可按需对照[本版文档](https://github.com/dsyfb437/awai/tree/v0.1.0-beta.14/docs/guide)。

### 从 beta.12 升到 beta.13

旧版还没有这三个 npm 命令。先把带升级脚本的版本下载到博客旁边，在原博客根目录运行下面的命令。已经下载过对应版本的话，也可以直接使用它的 `scripts/upgrade.mjs`。

```sh
git clone --depth 1 --branch v0.1.0-beta.13 https://github.com/dsyfb437/awai.git ../awai-updater
node ../awai-updater/scripts/upgrade.mjs check v0.1.0-beta.13
node ../awai-updater/scripts/upgrade.mjs apply v0.1.0-beta.13
npm ci
npm run build
```

这次升级把栏目接口和 404 页移到 `src/sections/`，文章列表和正文路由统一从站点配置读取。默认网址没有变化。确认升级完成前请保留旁边的脚本，必要时可用 `node ../awai-updater/scripts/upgrade.mjs rollback`。以后在博客里运行 `npm run theme:check` 即可。更早版本还需对照下面各版的配置变化。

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
