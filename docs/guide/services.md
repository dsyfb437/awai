---
title: 评论、访问统计与订阅
description: 接入 Twikoo、Giscus 和 Umami，检查读者能否留言和订阅。
order: 7
aliases: [接入服务]
---

## 选择评论服务

演示站里的 `demoComments` 会将留言保存在当前浏览器。要让读者看到同一条留言，在 `site/services.ts` 配置下面任意一种服务。

### Twikoo

1. 按 [Twikoo 部署说明](https://twikoo.js.org/backend.html)部署服务，取得 HTTPS 服务地址或云开发环境 ID。
2. 将这个值填入 `twikoo.envId`，中文界面保留 `lang: 'zh-CN'`。若服务设置了允许访问的域名，加上博客的正式域名。
3. 打开一篇允许评论的文章，滚到文末，或打开 `/guestbook/`。在自己的留言页发一条测试留言，再用另一浏览器确认。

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
  lang: 'zh-CN',
  sdkUrl: 'https://esm.sh/giscus',
  reactions: true,
  inputPosition: 'top' as 'top' | 'bottom',
  strict: false,
};
```

若站点自托管评论脚本，可在对应服务的 `sdkUrl` 填可公开访问的完整 HTTPS 地址。Twikoo 需要浏览器版脚本，Giscus 需要注册 `giscus-widget` 的 ES 模块。

两种服务都启用时，`commentOrder` 排在前面的服务默认打开。只用 Giscus 可填 `['giscus']`。两种都关闭时，也可以在 `site/sections.ts` 关掉 `demoComments`。某篇文章单独关评论，就在它的 frontmatter 写 `comment: false`。口令文章自动关闭评论。

## 在文章上方显示阅读量

在 `site/services.ts` 填好 `twikoo.envId`，并把 `twikoo` 保留在 `commentOrder` 中。确认 `site/config.yaml` 的 `apps.blog.post.showViews` 为 `true`。只想保留评论时把它改成 `false`，无需撤掉 Twikoo。

- 服务地址是 HTTPS 网址时，打开文章就发起一次计数请求。滚到评论区再加载评论，不重复计数。请求失败或超时会隐藏数字，不会自动重试。
- 使用云开发环境 ID 时，由 Twikoo 的脚本计数。滚到评论区并打开 Twikoo 后才会显示。
- 只用 Giscus、浏览器演示留言、单篇设置 `comment: false` 或有口令时不计数。本机 `localhost`、`127.0.0.1` 预览也不展示数字。

HTTPS 计数默认最多等 12 秒，正文会先显示。若服务首次启动较慢，在 `site/config.yaml` 的 `apps.blog.post` 下调整 `viewTimeoutMs`。单位为毫秒，例如 `15000` 表示 15 秒。这个设置不影响评论加载和云开发脚本。

在正式域名打开一篇文章，即可在标题上方核对。阅读量与评论使用同一条文章路径，包含部署子目录，去掉末尾斜杠。更换固定链接前先检查旧数据对应的路径。Umami 的统计独立于这个数字。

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

## RSS、Atom 与分享预览

`/rss/` 和 `/atom/` 是订阅说明。阅读器要添加的是 `/rss.xml` 或 `/atom.xml`；重新部署后，阅读器下次抓取就会收到新内容。草稿与口令文章的正文不会进入全文订阅。

默认推送全文。要让阅读器只收到摘要，在 `site/config.yaml` 的 `apps.blog` 下修改 `feed`，然后重新构建。

```yaml
apps:
  blog:
    feed:
      contentMode: summary
```

`summary` 使用文章的 `description`，没写时采用自动摘要。改回 `full` 即可恢复全文。在产物里检查 `rss.xml` 的 `content:encoded` 和 `atom.xml` 的 `content`，选摘要时这两段都不输出。

站点地图在 `/sitemap-index.xml`。标为 `noindex` 的页面会从地图中排除。`site/sections.ts` 的 `generateOgImages` 决定是否在构建时生成文章分享图。打开文章的页面源代码，找 `og:image`，复制地址即可检查社交平台将使用的图片。
