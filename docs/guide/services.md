---
title: 评论、统计与订阅
description: 评论服务、阅读量、Umami、分享海报和订阅源。
order: 5
group: 主题配置
aliases: [接入服务]
---

只需要订阅源时，直接看 [RSS 和 Atom](#rssatom-与分享预览)。要在标题旁显示阅读次数，先选 Twikoo、Waline 或 Artalk。只想了解全站访问情况，可以单独[接入 Umami](#接入-umami)。

## 选择评论服务

[Awai 演示站的留言板](https://azusaaa.com/awai/guestbook/)接了 Twikoo，提交会公开留言。下载的模板没有预填服务地址。使用 `demo` 预设时，`demoComments` 只把留言保存在当前浏览器。要让读者看到同一条留言，在 `site/services.ts` 配置下面任意一种服务。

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

## 分享海报

在 `site/config.yaml` 同时打开 `apps.blog.post.showShare` 和 `sharePoster`。打开一篇公开文章，在文末点「海报」，再点「保存图片」。浏览器会在本地生成一张 1080 × 1440 的 PNG，配色跟随当前明暗模式。扫码检查它是否指向正文，尤其要核对 `site.site` 和 `site.base`。

海报工具在点击后才加载，草稿和口令文章不提供海报。关掉 `sharePoster` 仍可保留其他分享方式。社交平台抓取的 `og:image` 由下方的分享预览设置控制。

## 接入 Umami

在自己的 Umami 后台添加网站，填写正式域名并打开跟踪代码。把脚本标签的 `src` 复制到 `scriptUrl`，把 `data-website-id` 复制到 `websiteId`。

```ts title="site/services.ts 中的 umami"
export const umami = {
  enabled: true,
  scriptUrl: 'https://analytics.example.org/script.js',
  websiteId: '复制网站 ID 到这里',
};
```

核对 `site/config.yaml` 的 `site.site` 与正式域名，然后部署。从正式站首页点进文章，在 Umami 的实时视图核对两个页面。默认不会把 `localhost` 当成正式站点上报。两项留空时不会加载统计脚本。已有服务只想暂停时，改为 `enabled: false` 即可。

不想记录站内搜索词，可以在 `umami` 中加上 `excludeSearch: true`。这样 `/search/?q=astro` 只记为 `/search/`，外站来源只保留域名。还需要区分推广链接时，再加 `keepCampaigns: true`，保留 `utm_source`、`utm_medium`、`utm_campaign` 和 `utm_content`。加上 `doNotTrack: true` 可以跳过开启了“请勿跟踪”的浏览器。

如果 Umami 后台有「性能」和「错误」两页，还可以按需加上 `performance: true` 和 `errors: true`，两项默认关闭。性能数据会在切换页面或离开时上报。报错只保留错误类型和构建产物里的代码位置，省去可能包含输入内容的原始消息。回放需要另外配置。

## RSS、Atom 与分享预览

`/rss/` 和 `/atom/` 是订阅说明。阅读器要添加的是 `/rss.xml` 或 `/atom.xml`；重新部署后，阅读器下次抓取就会收到新内容。草稿与口令文章的正文不会进入全文订阅。

只想订阅某个分类或标签，打开[分类](https://azusaaa.com/awai/categories/)或[标签](https://azusaaa.com/awai/tags/)，点名称旁的订阅图标，复制 RSS 或 Atom 链接。每种语言有自己的链接。含中文或符号的名称会生成带短后缀的地址，直接复制即可。

这两种订阅会跳过草稿和口令文章。没有公开文章的分类或标签不提供订阅。分类或标签改名后，记得更新阅读器里的链接。关闭 `apps.blog.feed.topics` 可停用分类和标签订阅，全站订阅仍在。关闭分类或标签页也会停用对应的订阅。

默认推送全文。要让阅读器只收到摘要，在 `site/config.yaml` 的 `apps.blog` 下修改 `feed`，然后重新构建。

```yaml
apps:
  blog:
    feed:
      contentMode: summary
```

`summary` 使用文章的 `description`，没写时采用自动摘要。改回 `full` 即可恢复全文。在产物里检查 `rss.xml` 的 `content:encoded` 和 `atom.xml` 的 `content`，选摘要时这两段都不输出。

站点地图在 `/sitemap-index.xml`。标为 `noindex` 的页面会从地图中排除。`site/sections.ts` 的 `generateOgImages` 决定是否在构建时生成文章分享图。打开文章的页面源代码，找 `og:image`，复制地址即可检查社交平台将使用的图片。
