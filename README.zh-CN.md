<h1 align="center">Awai <sub>あわい</sub></h1>

<p align="center">一个用 Markdown 和 MDX 写作的 Astro 博客主题。支持小节搜索、RSS 和 Atom。<br>
界面可选简体中文、繁體中文、English 和日本語。</p>

<p align="center">
  <a href="https://azusaaa.com/awai/"><strong>在线演示</strong></a> ·
  <a href="https://azusaaa.com/awai/guide/preview/">建站向导</a> ·
  <a href="https://azusaaa.com/awai/guide/">使用手册</a> ·
  <a href="https://github.com/dsyfb437/awai/generate">使用此模板</a> ·
  <a href="./README.md" lang="en">English</a>
</p>

<a href="https://azusaaa.com/awai/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/preview/desktop-dark.webp">
    <img src="./docs/preview/desktop.webp" alt="Awai 演示站首页，精选文章下方是按时间排列的文章和封面">
  </picture>
</a>

[手机首页](./docs/preview/mobile.webp) · [无封面](https://azusaaa.com/awai/2/) · [深色模式](./docs/preview/desktop-dark.webp) · [随笔](https://azusaaa.com/awai/posts/by-the-sea/) · [代码与图表](https://azusaaa.com/awai/posts/markdown-extensions/)

## 先用自己的文章看看

打开[建站向导](https://azusaaa.com/awai/guide/preview/)，拖一篇 Markdown 进去，或者先用三篇示例试试。换个首页布局，点进文章调一调栏宽。文件只在浏览器里处理。

在「站点」里填好站名，点「下载博客」，勾选想带走的文章，再点「下载源码包」。解压后打开 `awai/START.md`，或看[用向导下载的博客](./docs/guide/getting-started.md#用向导下载的博客)。示例文章不会出现在新站上。

## 从模板开始

用[模板](https://github.com/dsyfb437/awai/generate)创建仓库并克隆到本地，或下载 [Awai 模板源码](https://github.com/dsyfb437/awai/archive/refs/heads/main.zip) 并解压。安装 [Node.js 24](https://nodejs.org/)，在有 `package.json` 的目录里运行以下命令。

```sh
npm ci
npm run setup
```

填好站名，最后输入 `y` 保存。只在本机试用或打算用 GitHub Pages，网址可以留空。

```sh
npm run new-post -- hello "第一篇文章"
npm run dev:drafts
```

打开终端里以 `/__drafts/` 结尾的地址，修改 `src/content/posts/hello.md`。写好后把 `draft` 改为 `false`，就能在首页看到了。[预览和发表第一篇文章](./docs/guide/getting-started.md#发表一篇文章)

## 使用手册

| 想做什么             | 从哪里开始                                                                                                                                                                                                                        |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 发布博客             | [GitHub Pages](./docs/guide/deployment.md#github-pages) · [Cloudflare Pages](./docs/guide/deployment.md#cloudflare-pages) · [Vercel](./docs/guide/deployment.md#vercel) · [自己的服务器](./docs/guide/deployment.md#其他静态托管) |
| 从其他博客搬文章     | [Hexo](./docs/guide/from-hexo.md) · [Firefly](./docs/guide/from-firefly.md) · [Fuwari](./docs/guide/from-fuwari.md)                                                                                                               |
| 写文章、加配图或译文 | [文章、封面与目录](./docs/guide/writing.md) · [双链、图表和 MDX](./docs/guide/extensions.md) · [多语言](./docs/guide/languages.md)                                                                                                |
| 改首页、导航或字体   | [站点设置](./docs/guide/site-and-navigation.md) · [关于、项目与友链](./docs/guide/pages.md) · [个人样式和组件](./docs/guide/customization.md)                                                                                     |
| 接入其他服务         | [评论、统计与订阅](./docs/guide/services.md) · [动态与番组收藏](./docs/guide/collections.md) · [播放器与看板娘](./docs/guide/widgets.md)                                                                                          |

[全部文档](./docs/guide.md) · [配置速查](https://azusaaa.com/awai/guide/reference/) · [常见问题](./docs/guide/faq.md) · [更新记录](./CHANGELOG.md) · [反馈问题](https://github.com/dsyfb437/awai/issues/new/choose) · [Astro 主题目录](https://astro.build/themes/details/awai/)

## 致谢与许可

Awai 从 [AstroWind](https://github.com/arthelokyo/astrowind) 改起，沿用了它的页面布局、导航和构建集成。提示框、全文订阅、部分评论组件，以及动态和番组页，沿用了 [Firefly](https://github.com/CuteLeaf/Firefly) 的实现。Firefly 本身基于 [Fuwari](https://github.com/saicaca/fuwari)。谢谢这些项目的作者和贡献者。

站内搜索用 [Pagefind](https://pagefind.app/)，代码块用 [Expressive Code](https://expressive-code.com/)，图片查看器用 [PhotoSwipe](https://photoswipe.com/)。Wiki 链接和 MDX 组件参考了 Firefly 的写法。Mermaid 图表由 [Merman](https://github.com/Latias94/merman) 在构建时生成。PlantUML 使用 [@p10node/plantuml](https://www.npmjs.com/package/@p10node/plantuml)，图内缩放使用 [Panzoom](https://github.com/timmywil/panzoom)。

主题代码使用 [MIT 许可](./LICENSE.md)。[第三方声明](./licenses/) · [演示图片来源](./docs/assets.md)
