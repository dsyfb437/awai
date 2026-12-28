<h1 align="center">Awai <sub>あわい</sub></h1>

<p align="center">一个基于 AstroWind 的静态博客主题。用 Markdown 或 MDX 写作，支持简体中文、繁體中文、English 和日本語。</p>

<p align="center">
  <a href="https://azusaaa.com/awai/"><strong>在线演示</strong></a> ·
  <a href="https://azusaaa.com/awai/en/" lang="en">English demo</a> ·
  <a href="https://azusaaa.com/awai/guide/preview/">建站向导</a> ·
  <a href="https://azusaaa.com/awai/guide/">使用文档</a> ·
  <a href="https://astro.build/themes/details/awai/">Astro 主题目录</a> ·
  <a href="https://github.com/dsyfb437/awai/generate">使用此模板</a> ·
  <a href="./README.en.md" lang="en">English</a>
</p>

<p align="center">
  <a href="https://github.com/dsyfb437/awai/releases/tag/v1.9.0"><img alt="Awai 1.9.0" src="https://img.shields.io/badge/Awai-1.9.0-186a85"></a>
  <a href="./package.json"><img alt="Astro 7" src="https://img.shields.io/badge/Astro-7-bc52ee"></a>
  <a href="./LICENSE.md"><img alt="MIT 许可" src="https://img.shields.io/badge/license-MIT-64748b"></a>
</p>

<a href="https://azusaaa.com/awai/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/preview/desktop-dark.webp">
    <img src="./docs/preview/desktop.webp" alt="Awai 演示站首页，简介和精选文章下方是按时间排列的文章和封面">
  </picture>
</a>

[音乐播放器和海鸥](./docs/preview/widgets.webp)可以在[演示站](https://azusaaa.com/awai/)右上角的音符里试用。选《星期天》再点进一篇文章，歌会接着放。两项在模板里默认关闭，见[播放器、Live2D 和 Spine 配置](./docs/guide/widgets.md)。

[手机首页](./docs/preview/mobile.webp) · [无封面](./docs/preview/plain.webp) · [深色首页](./docs/preview/desktop-dark.webp) · [随笔](./docs/preview/sea-post.webp) · [技术文章](./docs/preview/article.webp) · [排版预览](./docs/preview/layouts.webp)

首页可以直接列文章，也可以[写几句话、挑几篇旧文](./docs/guide/site-and-navigation.md#在首页写几句话)。演示站的[写作指南](https://azusaaa.com/awai/series/writing/)把几篇文章排成一个系列。点进其中一篇，文末还能看到谁引用了它。

想看不放封面的样子，翻到[演示站第二页](https://azusaaa.com/awai/2/)。[末班车](https://azusaaa.com/awai/posts/last-train/)的摘要只有一句话，[另一篇](https://azusaaa.com/awai/posts/inbox/)没写摘要，首页取了正文的第一段。

封面可以跟文章放在一起。用随机图源时，也可以[在构建时生成缩略图](./docs/guide/writing.md#随机封面什么时候换)，让手机和电脑各自选合适的尺寸。

## 先用自己的文章看看

打开[建站向导](https://azusaaa.com/awai/guide/preview/)，拖入 Markdown 和配图。手边没有稿子，可以[直接试排三篇示例](https://azusaaa.com/awai/guide/preview/#try-sample)。改完站名和栏目，可以切到手机宽度看一遍，再点「下载博客」。文件在浏览器里处理。

[![Awai 建站向导，左侧选外观，右侧预览文章列表](./docs/preview/trial.webp)](https://azusaaa.com/awai/guide/preview/#try-sample)

解压 `awai-blog.zip`，进入 `awai/`，用 Node.js 24 运行 `npm ci` 和 `npm run dev`。带进来的文章默认是草稿，运行 `npm run dev:drafts` 可以预览。已经有博客了，可以[只下载外观](./docs/guide/preview.md#下载并应用外观)。

[设置站点](./docs/preview/settings.webp) · [手机阅读预览](./docs/preview/measure.webp) · [搜索结果](./docs/preview/search.webp) · [给作者留言](https://azusaaa.com/awai/guestbook/)

## 快速开始

如果已经解压了向导生成的博客，直接[写第一篇文章](./docs/guide/getting-started.md#先在本地看草稿)即可。以下命令用于原始模板。

用 [Use this template](https://github.com/dsyfb437/awai/generate) 创建仓库并克隆到本地，或下载 [Awai 1.9.0 源码包](https://github.com/dsyfb437/awai/archive/refs/tags/v1.9.0.zip) 并解压。推荐 Node.js 24，最低版本为 22.23.4。在有 `package.json` 的目录里运行以下命令。

```sh
npm ci
npm run setup
npm run dev
```

打开终端显示的地址。想先看示例就跳过 `npm run setup`。运行向导并保存后，示例会隐藏，首页暂时是空的。只在本地试用可以先不填网址。

在 `src/content/posts/hello.md` 写下第一篇文章。

```markdown
---
title: 第一篇文章
published: 2026-12-15
---

总算有地方写东西了。
```

保存后从首页点进文章。用命令新建的文章默认是草稿，运行 `npm run dev:drafts` 才能看到。[如何预览和发表草稿](./docs/guide/getting-started.md#先在本地看草稿)

准备发布时，先运行 `npm run doctor`，再按[部署指南](./docs/guide/deployment.md)把博客放到 GitHub Pages、Cloudflare Pages 或 Vercel。用自己的服务器也可以，上传 `dist/` 里的文件即可。

## 用几种语言写作

[坐哪边能看见海？](https://azusaaa.com/awai/posts/by-the-sea/)和 [Which side faces the sea?](https://azusaaa.com/awai/en/posts/by-the-sea/) 是同一篇文章。点导航栏里的语言就可以来回切换。

只用一种语言时，改 `site/config.yaml` 里的 `i18n.language` 就好。想给一部分文章配译文，可以在 `i18n.locales` 里加上第二种语言，原文网址保持不变。[目录和译文的写法](./docs/guide/languages.md)

## 使用手册

| 想做什么                             | 从哪里开始                                                                                                                              |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| 先写草稿，发布前预览                 | [第一篇文章](./docs/guide/getting-started.md) · [文章字段、封面与目录](./docs/guide/writing.md)                                         |
| 在正文里插入提示框、代码、公式或图表 | [Markdown 示例](https://azusaaa.com/awai/posts/markdown-extensions/) · [文章卡片、Mermaid、PlantUML 和 MDX](./docs/guide/extensions.md) |
| 换首页排版、导航或字体               | [站点设置](./docs/guide/site-and-navigation.md) · [配置速查](https://azusaaa.com/awai/guide/reference/)                                 |
| 给页脚加一只钟，给文章加个按钮       | [个人样式、脚本和组件](./docs/guide/customization.md)                                                                                   |
| 添加播放器、同步歌词或看板娘         | [音乐播放器和看板娘](./docs/guide/widgets.md) · [site/widgets.ts](./site/widgets.ts)                                                    |
| 设置关于页、相册、项目和友链分类     | [栏目设置](./docs/guide/pages.md) · [动态与番组收藏](./docs/guide/collections.md)                                                       |
| 接入评论、访问统计或订阅             | [评论、Umami、RSS 与 Atom](./docs/guide/services.md)                                                                                    |
| 从其他博客搬文章                     | [Hexo](./docs/guide/from-hexo.md) · [Firefly](./docs/guide/from-firefly.md) · [Fuwari](./docs/guide/from-fuwari.md)                     |

[全部文档](./docs/guide.md) · [功能演示](./docs/features.md) · [常见问题](./docs/guide/faq.md) · [更新记录](./CHANGELOG.md) · [反馈问题](https://github.com/dsyfb437/awai/issues/new/choose)

## 致谢与许可

Awai 从 [AstroWind](https://github.com/arthelokyo/astrowind) 改起，沿用了它的页面布局、导航和构建集成。提示框、全文订阅、部分评论组件，以及动态和番组页，沿用了 [Firefly](https://github.com/CuteLeaf/Firefly) 的实现。Firefly 本身基于 [Fuwari](https://github.com/saicaca/fuwari)。谢谢这些项目的作者和贡献者。

站内搜索用 [Pagefind](https://pagefind.app/)，代码块用 [Expressive Code](https://expressive-code.com/)，图片查看器用 [PhotoSwipe](https://photoswipe.com/)。Wiki 链接和 MDX 组件参考了 Firefly 的写法。Mermaid 图表由 [Merman](https://github.com/Latias94/merman) 在构建时生成。PlantUML 使用 [@p10node/plantuml](https://www.npmjs.com/package/@p10node/plantuml)，图内缩放使用 [Panzoom](https://github.com/timmywil/panzoom)。

主题代码使用 [MIT 许可](./LICENSE.md)。[第三方声明](./licenses/) · [演示图片来源](./docs/assets.md)
