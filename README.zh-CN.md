<h1 align="center">Awai <sub>あわい</sub></h1>

<p align="center">基于 Astro 的个人博客主题，支持多语言写作和全文搜索。</p>

<p align="center">
  <a href="https://awai-demo.vercel.app/"><strong>演示站</strong></a> ·
  <a href="https://awai-docs.vercel.app/">文档</a> ·
  <a href="https://awai-demo.vercel.app/zh/setup/">建站向导</a> ·
  <a href="https://github.com/dsyfb437/awai/generate">使用此模板</a> ·
  <a href="./README.md" lang="en">English</a>
</p>

<a href="https://awai-demo.vercel.app/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/preview/desktop-dark.webp">
    <img src="./docs/preview/desktop.webp" alt="Awai 在电脑和手机上的首页，分别展示浅色和深色外观">
  </picture>
</a>

<p align="center">
  <a href="https://awai-demo.vercel.app/zh/setup/#try-sample"><strong>用自己的文章试试排版</strong></a> ·
  <a href="https://awai-demo.vercel.app/zh/posts/markdown-extensions/">文章页</a> ·
  <a href="./docs/preview/mobile.webp">手机预览</a>
</p>

**[个人首屏](./docs/guide/site-and-navigation.md#个人首屏)** · [1.12 更新说明](https://github.com/dsyfb437/awai/releases/tag/v1.12.0)

<table>
  <tr>
    <td width="33%" align="center">
      <a href="./docs/preview/home-none.webp">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="./docs/preview/home-none-dark.webp">
          <img src="./docs/preview/home-none.webp" alt="打开首页直接看文章列表">
        </picture>
      </a><br>无首屏
    </td>
    <td width="33%" align="center">
      <a href="./docs/preview/home-half.webp">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="./docs/preview/home-half-dark.webp">
          <img src="./docs/preview/home-half.webp" alt="简介下方露出第一篇文章">
        </picture>
      </a><br>半屏
    </td>
    <td width="33%" align="center">
      <a href="./docs/preview/home-full.webp">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="./docs/preview/home-full-dark.webp">
          <img src="./docs/preview/home-full.webp" alt="整屏显示个人简介，底部有通往文章列表的箭头">
        </picture>
      </a><br>整屏
    </td>
  </tr>
</table>

**[文章列表](./docs/guide/site-and-navigation.md#首页与归档)**

<table>
  <tr>
    <td width="33%" align="center"><a href="./docs/preview/list.webp"><img src="./docs/preview/list.webp" alt="封面列表"></a><br>封面列表</td>
    <td width="33%" align="center"><a href="./docs/preview/grid.webp"><img src="./docs/preview/grid.webp" alt="双栏网格"></a><br>双栏网格</td>
    <td width="33%" align="center"><a href="./docs/preview/plain.webp"><img src="./docs/preview/plain.webp" alt="纯文字"></a><br>纯文字</td>
  </tr>
</table>

## 主题特色

- **文章与排版**　用 [Markdown](https://awai-demo.vercel.app/zh/posts/markdown/) 或 [MDX](https://awai-demo.vercel.app/zh/posts/markdown-extensions/) 写作，支持代码折叠、数学公式、提示框、Mermaid 和 PlantUML。
- **阅读与搜索**　长文有小节目录。用 `[[文章标题]]` 引用另一篇文章，被引用的一方会列出反向链接。[试搜「封面」](https://awai-demo.vercel.app/zh/search/?q=%E5%B0%81%E9%9D%A2)，点结果可以直接跳到对应小节。
- **首页与栏目**　首页可选列表、网格或分栏，手机上可单独设置。项目、相册、友链、动态和留言板等栏目按需开启。
- **多语言**　界面支持简体中文、繁體中文、English 和日本語。可以只翻译部分文章，各语言有独立的搜索索引、RSS 和 Atom 订阅源。
- **评论与统计**　支持 Twikoo、Giscus、Waline、Artalk 和 Disqus，可同时启用多个评论服务。访问统计可接入 Umami。服务地址和账号由站长自行配置。
- **扩展**　内置可选的音乐播放器和看板娘。也可以用 CSS、JavaScript 或 Astro 组件定制首页、页脚和文章页。

## 快速开始

需要 [Node.js](https://nodejs.org/) 22.23.4 或更高版本，推荐使用 Node.js 24 和随附的 npm。

下载[正式版源码](https://awai-demo.vercel.app/setup/awai.zip)并解压。想试试主分支的最新改动，可以用 [Use this template](https://github.com/dsyfb437/awai/generate) 创建仓库并克隆到本地。

在包含 `package.json` 的目录中运行以下命令。

```sh
npm ci
npm run setup
```

按提示设置站名、作者和栏目，保存后运行 `npm run dev`，打开终端显示的网址。

仓库默认使用 `demo` 预设。运行 `setup` 后，`site/config.yaml` 中的 `site.preset` 会改为 `minimal`，示例文章随之隐藏。想先在本地看看演示站，装好依赖后直接运行 `npm run dev` 即可。

也可以在[建站向导](https://awai-demo.vercel.app/zh/setup/)里选首屏高度、换背景图，用自己的文章试排。点「下载博客」，解压后按 `awai/START.md` 预览。

### 新建文章

文章放在 `src/content/posts/`，支持 `.md` 和 `.mdx`。可以直接新建文件，也可以用命令生成一篇草稿。

```sh
npm run new-post -- hello "第一篇文章"
npm run dev:drafts
```

编辑 `src/content/posts/hello.md`，在 `/__drafts/` 预览。写好后把 `draft` 改为 `false`，默认地址为 `/posts/hello/`。手写文件只需提供 `title` 和 `published`，见[完整示例](./docs/guide/getting-started.md#写第一篇文章)。

### 构建与部署

```sh
npm run doctor
npm run preview
```

`doctor` 会构建静态站点和搜索索引，检查站内链接与资源。用 `preview` 可以在本地查看发布效果，试用全文搜索。

- **GitHub Pages**　仓库已包含[发布工作流](./.github/workflows/pages.yml)。在 **Settings → Pages** 中把 **Source** 设为 **GitHub Actions**，推送到 `main` 即可发布。
- **其他静态托管**　在 `site/config.yaml` 设置 `site.site` 和 `site.base`，构建命令用 `npm run doctor -- --production`，输出目录为 `dist/`。详见[部署与发布](./docs/guide/deployment.md)。

### 从其他主题迁移

可导入 [Hexo](./docs/guide/from-hexo.md)、[Firefly](./docs/guide/from-firefly.md) 和 [Fuwari](./docs/guide/from-fuwari.md) 的 Markdown 文章与本地图片。迁移工具会列出新旧网址和需要手动处理的文章。试迁结果写入独立目录，原博客保持不变。见[迁移指南](./docs/guide/migration.md)。

## 目录结构

```text
site/
  config.yaml       站点信息、首页布局、语言和排版
  navigation.ts     菜单和页脚链接
  sections.ts       关于、相册、友链等栏目
  services.ts       评论服务、阅读量和访问统计
  widgets.ts        音乐播放器和看板娘
  site.css          自定义样式
src/content/
  posts/            文章和随文图片
  projects/         项目
  dynamic/          动态
  locales/          其他语言的内容
public/             原样发布的静态文件
```

首页简介、插画、[个人首屏](./docs/guide/site-and-navigation.md#个人首屏)和精选文章都可以写在 [`site/home.md`](./docs/guide/site-and-navigation.md#在首页写几句话) 中。自己的组件和脚本可以放在 [`site/extensions/`](./docs/guide/customization.md)。

## 常用命令

| 命令                                     | 用途                                  |
| ---------------------------------------- | ------------------------------------- |
| `npm run dev`                            | 启动本地开发服务                      |
| `npm run new-post -- hello "第一篇文章"` | 新建草稿 `src/content/posts/hello.md` |
| `npm run dev:drafts`                     | 在 `/__drafts/` 预览草稿              |
| `npm run dev:locale -- en`               | 单独预览已启用的英文版                |
| `npm run build`                          | 构建静态站点                          |
| `npm run doctor`                         | 构建并检查站内链接、图片和锚点        |
| `npm run preview`                        | 在本地预览最近一次构建的结果          |
| `npm run theme:check`                    | 用 Git 对照官方版本，列出更新和冲突   |

## 文档与支持

[![Awai 主题文档，左侧为章节列表，右侧为本文目录](./docs/preview/handbook.webp)](https://awai-docs.vercel.app/)

- [主题文档](https://awai-docs.vercel.app/) · [离线目录](./docs/guide.md) · [配置速查](https://awai-docs.vercel.app/zh/reference/) · [常见问题](./docs/guide/faq.md)
- [站点配置](./docs/guide/site-and-navigation.md) · [导航](./docs/guide/navigation.md) · [文章格式与排版](./docs/guide/writing.md) · [独立页面](./docs/guide/pages.md) · [评论](./docs/guide/services.md) · [统计](./docs/guide/analytics.md)
- [更新与兼容性](./docs/guide/compatibility.md) · [更新记录](./CHANGELOG.md) · [报告问题](https://github.com/dsyfb437/awai/issues/new/choose)

## 致谢与许可

Awai 从 [AstroWind](https://github.com/arthelokyo/astrowind) 改起，沿用了它的页面布局、导航和构建集成。提示框、全文订阅、部分评论组件，以及动态和番组页，沿用了 [Firefly](https://github.com/CuteLeaf/Firefly) 的实现。Firefly 本身基于 [Fuwari](https://github.com/saicaca/fuwari)。谢谢这些项目的作者和贡献者。

站内搜索用 [Pagefind](https://pagefind.app/)，代码块用 [Expressive Code](https://expressive-code.com/)，图片查看器用 [PhotoSwipe](https://photoswipe.com/)。Wiki 链接和 MDX 组件参考了 Firefly 的写法。Mermaid 图表由 [Merman](https://github.com/Latias94/merman) 在构建时生成。PlantUML 使用 [@p10node/plantuml](https://www.npmjs.com/package/@p10node/plantuml)，图内缩放使用 [Panzoom](https://github.com/timmywil/panzoom)。

主题代码使用 [MIT 许可](./LICENSE.md)。[第三方声明](./licenses/) · [演示图片来源](./docs/assets.md)
