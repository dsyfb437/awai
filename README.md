<h1 align="center">Awai <sub>あわい</sub></h1>

<p align="center">基于 AstroWind 的博客主题，支持中英文界面，用 Markdown 或 MDX 写作。</p>

<p align="center">
  <a href="https://azusaaa.com/awai/"><strong>在线演示</strong></a> ·
  <a href="https://azusaaa.com/awai/guide/">使用文档</a> ·
  <a href="https://astro.build/themes/details/awai/">Astro 主题目录</a> ·
  <a href="https://github.com/dsyfb437/awai/generate">使用此模板</a> ·
  <a href="./README.en.md" lang="en">English</a>
</p>

<p align="center">
  <a href="https://github.com/dsyfb437/awai/releases"><img alt="GitHub 发行版本（含预发布）" src="https://img.shields.io/github/v/release/dsyfb437/awai?include_prereleases&amp;label=release"></a>
  <a href="./package.json"><img alt="Astro 7" src="https://img.shields.io/badge/Astro-7-bc52ee"></a>
  <a href="./LICENSE.md"><img alt="MIT 许可" src="https://img.shields.io/badge/license-MIT-64748b"></a>
</p>

<a href="https://azusaaa.com/awai/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/preview/desktop-dark.webp">
    <img src="./docs/preview/desktop.webp" alt="Awai 首页，封面在左，标题和摘要在右，无封面的文章单独成行">
  </picture>
</a>

[文章页预览](./docs/preview/article.webp) · [手机端预览](./docs/preview/mobile.webp)

[安装与第一篇文章](./docs/guide/getting-started.md) · [配置速查](./docs/guide/reference.md) · [排版预览](./docs/guide/preview.md) · [使用手册](./docs/guide.md) · [1.0 计划](./ROADMAP.md)

当前是 [1.0 RC1](https://github.com/dsyfb437/awai/releases/tag/v1.0.0-rc.1)。从 beta 升级前，先看[兼容范围](./docs/guide/compatibility.md)和[更新记录](./CHANGELOG.md)。

## 功能

- **正文扩展**　用双层方括号链接文章和小节，在文中插入卡片、Mermaid 或 PlantUML 图表、步骤和时间线。[写法和组件示例](./docs/guide/extensions.md)
- **写作**　Markdown、MDX、数学公式、提示框、代码高亮、分组与折叠。[试试扩展写法](https://azusaaa.com/awai/posts/markdown-extensions/)
- **阅读**　文章目录、小节链接、图注与图片放大、系列目录和上一篇／下一篇。[文章页设置](./docs/guide/writing.md)说明了字数、阅读量和旧文提示的开关。全文搜索可以直接跳到命中的一节。[试试小节搜索](https://azusaaa.com/awai/search/?q=%E9%95%BF%E4%BB%A3%E7%A0%81%E6%8A%98%E5%8F%A0)
- **界面**　[选择中文或英文](./docs/guide/site-and-navigation.md#界面语言和字体)，分别设置标题和正文字体。使用本地字体时可以按页面用字裁剪。读者可以在文末保存带二维码的海报。
- **栏目**　归档、分类、标签和系列。项目、相册、动态、友链等栏目可以单独开关。[全部功能](./docs/features.md)
- **订阅与评论**　RSS 和 Atom 可选全文或摘要。[评论](./docs/guide/services.md)可接 Twikoo、Giscus、Waline、Artalk 或 Disqus。演示站的留言只保存在当前浏览器。

## 快速开始

用上方的 **使用此模板** 创建自己的仓库，再克隆到本地。也可以从[发行页](https://github.com/dsyfb437/awai/releases)下载源码试用。需要 Node.js 22.22.3 或更高版本。

```sh
npm ci
npm run setup
npm run dev
```

打开终端给出的预览地址。用 `npm run new-post -- hello "第一篇文章"` 新建草稿，再用 `npm run dev:drafts` [预览草稿](./docs/guide/getting-started.md#先在本地看草稿)。写好后把 `draft` 设为 `false`，文章就会出现在首页。

`npm run setup` 会询问站名、署名、简介、网址和栏目，保存前可以检查一遍。只想看演示站就跳过这一步。以后在 [site/config.yaml](./site/config.yaml) 里改 `site.preset`，`minimal` 用自己的内容，`demo` 可以查看示例。[已有博客如何更新](./docs/guide/deployment.md#更新已有博客)

| 想改什么                               | 在哪里改                                   |
| -------------------------------------- | ------------------------------------------ |
| 站名、域名、栏目开关、语言、字体、分页 | [site/config.yaml](./site/config.yaml)     |
| 导航和页脚链接                         | [site/navigation.ts](./site/navigation.ts) |
| 链接颜色、正文宽度                     | [site/site.css](./site/site.css)           |
| 关于、相册、友链等栏目的内容           | [site/sections.ts](./site/sections.ts)     |
| 评论、统计和随机封面服务               | [site/services.ts](./site/services.ts)     |

从 [Hexo](./docs/guide/from-hexo.md)、[Firefly](./docs/guide/from-firefly.md) 或 [Fuwari](./docs/guide/from-fuwari.md) 搬文章，可以先做一次[只读预检](./docs/guide/migration.md)，核对旧网址、草稿和附件。

## 升级

beta.13 到 beta.15 先升级到 `v0.1.0-beta.18`，再安装 `v1.0.0-rc.1`。beta.16 起可以直接安装 RC1。[分版本命令](./docs/guide/deployment.md#从-beta-试用-rc1)

在博客目录运行 `npm run theme:check` 查看版本和文件差异。用 `npm run theme:update` 更新，再运行 `npm ci` 和 `npm run build`。需要回到上一版时运行 `npm run theme:rollback`，重新安装依赖并构建。

文章、`site/` 和 `public/` 会保留。遇到主题文件冲突会先停下来。[旧版首次升级和冲突处理](./docs/guide/deployment.md#更新已有博客)

## 部署

本地运行 `npm run doctor`。它会重新构建，检查配置、重复文章地址、站内链接和图片，核对源稿与实际生成的文章页。[怎样看检查结果](./docs/guide/deployment.md#发布前检查)

**GitHub Pages**　在仓库的 **Settings → Pages** 把 **Source** 设为 **GitHub Actions**，然后推送到 `main`。也可以在 **Actions → Deploy to GitHub Pages** 手动运行。工作流会读取 Pages 分配的域名和路径。

**[Cloudflare Pages](./docs/guide/deployment.md#cloudflare-pages) 和 [Vercel](./docs/guide/deployment.md#vercel)**　在 `site/config.yaml` 填好域名和路径，运行 `npm run doctor -- --production`，通过后上传 `dist/`。本地检查成品用 `npm run preview`。[部署说明](./docs/guide/deployment.md)

## 致谢与许可

Awai 从 [AstroWind](https://github.com/arthelokyo/astrowind) 改起，沿用了它的页面布局、导航和构建集成。提示框、全文订阅、部分评论组件，以及动态和番组页，沿用了 [Firefly](https://github.com/CuteLeaf/Firefly) 的实现。Firefly 本身基于 [Fuwari](https://github.com/saicaca/fuwari)。谢谢这些项目的作者和贡献者。

站内搜索用 [Pagefind](https://pagefind.app/)，代码块用 [Expressive Code](https://expressive-code.com/)，图片查看器用 [PhotoSwipe](https://photoswipe.com/)。Wiki 链接和 MDX 组件参考了 Firefly 的写法。Mermaid 图表由 [Merman](https://github.com/Latias94/merman) 在构建时生成。PlantUML 使用 [@p10node/plantuml](https://www.npmjs.com/package/@p10node/plantuml)，图内缩放使用 [Panzoom](https://github.com/timmywil/panzoom)。

主题代码使用 [MIT 许可](./LICENSE.md)。[第三方声明](./licenses/) · [演示图片来源](./docs/assets.md)
