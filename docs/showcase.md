# Awai 演示站与文档站

[演示站](https://awai-demo.vercel.app/)与[文档站](https://awai-docs.vercel.app/)共用一份源码。发布自己的博客只需运行 `npm run build`，发布 `dist/`。

## 本地查看

在仓库根目录使用 Node.js 24，先运行 `npm ci`。演示站从当前 Git 提交构建，改过示例、样式或版本号后先在本地提交。文档正文仍在 `docs/guide/` 和 `docs/en/guide/`。

```sh
npm run build:demo
npm run build:docs
npm run check:showcase
npm run preview:sites
```

- 演示站　[中文](http://127.0.0.1:4411/zh/) · [English](http://127.0.0.1:4411/en/) · [建站向导](http://127.0.0.1:4411/zh/setup/)
- 文档站　[中文](http://127.0.0.1:4412/zh/) · [English](http://127.0.0.1:4412/en/) · [配置速查](http://127.0.0.1:4412/zh/reference/)

README 和安装指南里的 [正式版下载地址](https://awai-demo.vercel.app/setup/awai.zip) 会临时跳转到建站向导使用的版本包。构建文档站时直接写入带版本号的地址。

两个站点只在访问根地址 `/` 时按浏览器语言选择中文或英文，没有匹配项时打开英文版。项目主页和 README 用根地址。要分享指定语言的首页，再用 `/zh/` 或 `/en/`。原先不带语言的中文文章和章节链接仍然有效。

修改后重新构建即可刷新预览。要换端口，在构建、检查和预览时使用同一组环境变量。

### 本地试听

要在演示站试听自己的音频，启动预览时把 `AWAI_PREVIEW_MUSIC` 设为本机音乐文件夹的路径。目录里放音频和 `playlist.json`，例如下面这项会匹配 `沿海慢车.mp3` 或 `01.mp3`。

```json
[{ "title": "沿海慢车", "artist": "Awai", "aliases": ["01"], "cover": "evening" }]
```

按数组顺序播放。`aliases` 和 `cover` 可省略，封面取自演示站已有的 WebP 图片。换文件后刷新页面即可。只列出匹配的本地曲目，全部缺失时沿用原来的示例。文档站、静态构建和向导下载包都不会带上这些本地文件。

## 用 Vercel 分别托管

日常开发用 `dev`。每次推送后，Vercel 会分别构建演示站和文档站，预览地址保持不变。等两个项目都显示 **Ready**，检查两站之间的链接、建站向导和下载包。确认无误后，把 `dev` 合入 `main` 发布。

在 Vercel 的 **Settings → Git** 中，把两个项目连接到同一个仓库，生产分支选 `main`。两个项目都从仓库根目录构建，使用 Node.js 24、`npm ci` 和 **Other** 框架预设。

| 项目   | Build Command        | Output Directory |
| ------ | -------------------- | ---------------- |
| 演示站 | `npm run build:demo` | `dist-demo`      |
| 文档站 | `npm run build:docs` | `dist-docs`      |

构建脚本会为这两个站点生成 `.vercel/output`，保留中英文 404 页面，并允许文档站跨域下载演示站的模板包。普通博客仍使用 `npm run build`，无需这些设置。

两个项目的 **Production** 环境都设置以下变量。使用自己的域名时只填协议和域名，不带子目录。

- `AWAI_DEMO_URL=https://awai-demo.vercel.app`
- `AWAI_DOCS_URL=https://awai-docs.vercel.app`

在两个项目的 **Preview** 环境中，给 `dev` 分支单独设置这两个变量，分别填演示站和文档站的分支地址。导航、搜索结果和下载链接在构建时写入，修改地址后需要重新部署两个站点。

没有 Git 工作区时，演示站构建会按 `VERCEL_GIT_COMMIT_SHA` 从公开仓库读取源码。浅克隆缺少已发布的模板时，构建脚本会按固定的提交号获取它。仅在官方仓库使用该构建方式。

## 旧链接与留言

`dsyfb437/awai` 的 Pages 工作流会为旧版演示站和手册生成跳转页。旧的 `/awai/guide/preview/` 仍能打开向导，原来的章节和小节转到文档站。订阅地址仍可读取。其他仓库使用同一工作流时，会按自己的 Pages 域名和子目录发布博客。

演示站通过 `AWAI_DEMO_TWIKOO` 读取评论服务的 HTTPS 地址，沿用迁移前的 `/awai/` 评论路径。留空时使用示例数据。

## 访问统计

在 Umami 中为两个域名分别添加网站，再到各自的 Vercel 项目设置 **Production** 环境变量。演示站用 `AWAI_DEMO_UMAMI`，文档站用 `AWAI_DOCS_UMAMI`。值都用 JSON，把跟踪代码里的 `src` 填入 `scriptUrl`，把各自的 `data-website-id` 填入 `websiteId`。

未设置变量的站点和 Vercel 预览部署不加载统计脚本。文档站统计页面访问和来源，保留 UTM 渠道参数，忽略搜索词和页内锚点，不启用回放。向导下载包不含这两个站点的统计配置。

## 公开试排稿件

正式演示站另有一篇[公开试排稿件](./guide/preview.md#给一篇公开文章加试排链接)。在演示站的 Production 环境中将 `AWAI_DEMO_ARTICLE_ORIGIN` 设为原站的 HTTPS 地址，不带路径。构建时只读取该站的 `/api/awai-preview.json` 和其中列出的 WebP 配图，浏览器仍从演示站同源读取。若原站不可用，构建会失败，上一版继续提供服务。

本地已有原站构建产物时，可用 `AWAI_DEMO_ARTICLE_DIR` 指定目录。它优先于远程地址。两项都留空时使用《给自己寄明信片》。
