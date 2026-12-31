---
title: 统计与订阅
description: Umami、RSS、Atom 和分享海报。
order: 13
group: 功能配置
---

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

只想订阅某个分类或标签，打开[分类](https://awai-demo.vercel.app/zh/categories/)或[标签](https://awai-demo.vercel.app/zh/tags/)，点名称旁的订阅图标，复制 RSS 或 Atom 链接。每种语言有自己的链接。含中文或符号的名称会生成带短后缀的地址，直接复制即可。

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

## 分享海报

在 `site/config.yaml` 同时打开 `apps.blog.post.showShare` 和 `sharePoster`。打开一篇公开文章，在文末点「海报」，再点「保存图片」。浏览器会在本地生成一张 1080 × 1440 的 PNG，配色跟随当前明暗模式。扫码检查它是否指向正文，尤其要核对 `site.site` 和 `site.base`。

海报工具在点击后才加载，草稿和口令文章不提供海报。关掉 `sharePoster` 仍可保留其他分享方式。社交平台抓取的 `og:image` 由下方的分享预览设置控制。
