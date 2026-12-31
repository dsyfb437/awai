---
title: 评论系统
description: Twikoo、Giscus、Waline、Artalk、Disqus 和文章阅读量。
order: 12
group: 功能配置
aliases: [接入服务]
---

## 选择评论服务

在 `site/services.ts` 填写服务地址，`commentOrder` 决定启用哪些服务以及排列顺序。

[Awai 演示站的留言板](https://awai-demo.vercel.app/zh/guestbook/)接了 Twikoo，提交会公开留言。下载的模板没有预填服务地址。使用 `demo` 预设时，`demoComments` 只把留言保存在当前浏览器。

多语言博客可以让评论区跟着页面切换。将 `twikoo.lang`、`giscus.lang`、`waline.lang` 或 `artalk.locale` 设为 `'auto'` 即可。新模板默认这样设置。已有博客更新后会保留原来的配置。Disqus 的语言在其后台设置。

### Twikoo

1. 按 [Twikoo 部署说明](https://twikoo.js.org/backend.html)部署服务，取得 HTTPS 服务地址或云开发环境 ID。
2. 将这个值填入 `twikoo.envId`。`lang: 'auto'` 跟随当前站点语言。想固定使用简体中文，填 `lang: 'zh-CN'`。若服务设置了允许访问的域名，加上博客的正式域名。
3. 打开一篇允许评论的文章，滚到文末，或打开 `/guestbook/`。在自己的留言页发一条测试留言，再用另一浏览器确认。

多语言站点使用 `lang: 'auto'` 时，评论框的提示也跟着页面切换。要沿用 Twikoo 后台的统一提示，在 `twikoo` 里加上 `placeholder: null`。单语言站点默认沿用后台设置。

### Giscus

1. 在一个公开 GitHub 仓库的 **Settings → General → Features** 打开 **Discussions**，安装 [giscus](https://github.com/apps/giscus) 并为该仓库授权。
2. 到 [giscus 配置页](https://giscus.app/zh-CN)选择仓库与讨论分类。找到生成代码里的 `data-repo`、`data-repo-id`、`data-category`、`data-category-id`，依次复制到下面前四项。
3. 保存并重新构建。用 GitHub 登录后留下的测试评论，可以在刚选定的仓库和讨论分类里找到。

```ts title="site/services.ts 中的 giscus"
export const giscus = {
  repo: '你的用户名/仓库名',
  repoId: '从 data-repo-id 复制',
  category: 'Announcements',
  categoryId: '从 data-category-id 复制',
  lang: 'auto',
  sdkUrl: 'https://esm.sh/giscus',
  reactions: true,
  inputPosition: 'top' as 'top' | 'bottom',
  strict: false,
};
```

若站点自托管评论脚本，可在对应服务的 `sdkUrl` 填可公开访问的完整 HTTPS 地址。Twikoo 需要浏览器版脚本，Giscus 需要注册 `giscus-widget` 的 ES 模块。

### Waline

1. [部署 Waline](https://waline.js.org/guide/get-started/) 后，把后端的完整地址填进 `waline.serverURL`，例如 `https://comments.example.org`。路径末尾不用加 `/api`。
2. 在 `commentOrder` 中保留 `'waline'`。`login` 设为 `'enable'` 允许访客和登录用户评论，`'force'` 要求登录，`'disable'` 隐藏登录入口。`emoji` 默认为空，有自己的表情包时再填地址。
3. 打开文章，滚动到评论区。部署在另一域名时，确认后端允许博客域名访问。自托管客户端需要一起替换 `sdkUrl` 和 `cssUrl`，使用同一版本。

### Artalk

1. 在 [Artalk](https://artalk.js.org/) 后台添加站点，设置允许访问的域名。把后端根地址填入 `artalk.server`，把后台的**站点名称**填入 `artalk.site`。留空时使用博客站名，迁移旧评论时沿用原来的名称。
2. 在 `commentOrder` 中保留 `'artalk'`。模板使用 2.11.0 版客户端。自托管时将 `sdkUrl` 指向 `Artalk.mjs`，`cssUrl` 指向同版本的 `Artalk.css`。
3. 在两篇文章间切换，检查评论各自归属的页面。改名或更换固定链接后找不到原有评论时，先核对站点名和路径。

如果需要日语或繁体中文，自托管时还要把同版本的 `i18n/ja.mjs` 和 `i18n/zh-TW.mjs` 放在 `Artalk.mjs` 旁的 `i18n/` 目录。打开 Artalk 时只加载当前语言需要的文件。加载失败时，日语回退到英语，繁体中文回退到简体中文。

### Disqus

在 [Disqus](https://disqus.com/admin/) 注册站点，把 Website Shortname 填入 `disqus.shortname`。假如脚本地址是 `https://my-notes.disqus.com/embed.js`，只填 `my-notes`。在 `commentOrder` 中保留 `'disqus'`。评论串使用去掉首尾斜杠的路径作标识符，迁移前请与已有标识符核对。

### 多个评论区怎么排

`commentOrder` 只列要用的服务，排在前面的先打开。缺少必要配置的服务会跳过。下面让读者先看到 Giscus，文章的阅读量交给 Waline。

```ts title="site/services.ts"
export const commentOrder: CommentService[] = ['giscus', 'waline'];
export const viewCounter: Counter | 'auto' | 'none' = 'waline';
```

要完全关闭评论，把 `commentOrder` 改成 `[]`，同时在 `site/sections.ts` 关闭 `demoComments`。只关某篇，在它的 frontmatter 写 `comment: false`。口令文章自动关闭评论。

## 在文章上方显示阅读量

先在 `site/config.yaml` 打开 `apps.blog.post.showViews`。再到 `site/services.ts` 设置 `viewCounter`。

| 值                                 | 选择方式                                                    |
| ---------------------------------- | ----------------------------------------------------------- |
| `'auto'`                           | 按 `commentOrder` 选第一个配置好的 Twikoo、Waline 或 Artalk |
| `'twikoo'`、`'waline'`、`'artalk'` | 只用指定的服务。没有启用该服务时隐藏阅读量                  |
| `'none'`                           | 关闭文章上方的阅读量，保留评论                              |

- 打开文章时只向选中的服务发一次计数请求。Twikoo 用云开发环境 ID 时，要等滚到评论区并打开 Twikoo 后才会显示。
- 只用 Giscus、Disqus、浏览器演示留言，或单篇关闭评论、设置口令时，不显示阅读量。`localhost` 和 `127.0.0.1` 预览也会跳过。
- HTTP 请求默认最多等 12 秒，失败后隐藏数字，正文照常显示。可调整 `apps.blog.post.viewTimeoutMs`，单位是毫秒，例如 `15000` 表示 15 秒。这个设置不影响评论加载和云开发脚本。

在正式域名打开一篇文章，核对标题上方的数字。阅读量与评论使用同一条文章路径，包含部署子目录，去掉末尾斜杠。Umami 的统计独立于这个数字。

全站访问统计和订阅源见[统计与订阅](analytics.md)。
