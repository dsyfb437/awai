# Awai 演示站与文档站

[演示站](https://awai-demo.vercel.app/)与[文档站](https://awai-docs.vercel.app/)共用一份源码。发布自己的博客只需运行 `npm run build`，发布 `dist/`。

## 本地查看

在仓库根目录使用 Node.js 24，先运行 `npm ci`。演示站和向导的下载包都从当前 Git 提交生成，改过示例、样式或版本号后先在本地提交。文档正文仍在 `docs/guide/` 和 `docs/en/guide/`。

```sh
npm run build:demo
npm run build:docs
npm run check:showcase
npm run preview:sites
```

- [演示站](http://127.0.0.1:4411/)和[建站向导](http://127.0.0.1:4411/setup/)
- [文档站](http://127.0.0.1:4412/)和[配置速查](http://127.0.0.1:4412/reference/)

文档首页和安装页的「下载源码」使用演示站 `/setup/` 下的版本包。建站向导基于同一份源码生成博客。

两个站点的英文版都在 `/en/`。修改后重新构建即可刷新预览。要换端口，在构建、检查和预览时使用同一组环境变量。

### 本地试听

要在演示站试听自己的音频，启动预览时把 `AWAI_PREVIEW_MUSIC` 设为本机音乐文件夹的路径。目录里放音频和 `playlist.json`，例如下面这项会匹配 `沿海慢车.mp3` 或 `01.mp3`。

```json
[{ "title": "沿海慢车", "artist": "Awai", "aliases": ["01"], "cover": "evening" }]
```

按数组顺序播放。`aliases` 和 `cover` 可省略，封面取自演示站已有的 WebP 图片。换文件后刷新页面即可。只列出匹配的本地曲目，全部缺失时沿用原来的示例。文档站、静态构建和向导下载包都不会带上这些本地文件。

## 用 Vercel 分别托管

同一份源码建两个项目，根目录都选仓库根目录，覆盖默认构建命令和输出目录。两个项目都按静态文件发布。

| 项目   | Build Command        | Output Directory |
| ------ | -------------------- | ---------------- |
| 演示站 | `npm run build:demo` | `dist-demo`      |
| 文档站 | `npm run build:docs` | `dist-docs`      |

两个项目都设置以下变量。使用自己的域名时只填协议和域名，不带子目录。

- `AWAI_DEMO_URL=https://awai-demo.vercel.app`
- `AWAI_DOCS_URL=https://awai-docs.vercel.app`

两个站点都需要对方的地址，导航、旧书签和搜索结果会在构建时写入链接。没有 Git 工作区时，演示站构建会按 `VERCEL_GIT_COMMIT_SHA` 读取 Awai 公开仓库里对应的提交，生成向导用的原始模板。仅在官方仓库使用该构建方式。

## 旧链接与留言

`dsyfb437/awai` 的 Pages 工作流会为旧版演示站和手册生成跳转页。旧的 `/awai/guide/preview/` 仍能打开向导，原来的章节和小节转到文档站。订阅地址仍可读取。其他仓库使用同一工作流时，会按自己的 Pages 域名和子目录发布博客。

只有官方演示站在构建时读取 `AWAI_DEMO_TWIKOO` 和 `AWAI_DEMO_UMAMI`。前者是评论服务的 HTTPS 地址，后者是包含 `scriptUrl` 和 `websiteId` 的 JSON。留空即可在本地用示例数据。演示站沿用迁移前的 `/awai/` 评论路径，文档站和下载包都不带这两项服务配置。

正式演示站另有一篇[公开试排稿件](./guide/preview.md#给一篇公开文章加试排链接)。发布前可将 `AWAI_DEMO_ARTICLE_DIR` 指向原站已构建的公开目录。构建脚本只复制 `api/awai-preview.json` 列出的正文和 WebP 配图，浏览器仍从演示站同源读取。未指定这个目录时沿用《给自己寄明信片》。
