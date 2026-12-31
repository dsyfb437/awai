---
title: 安装与预览
description: 安装 Awai、写文章、预览草稿和搜索小节。
order: 1
group: 入门
aliases: [本地预览, 写第一篇文章]
---

使用 [Node.js](https://nodejs.org/) 22.23.4 或更高版本，推荐 24。

## 安装 Awai

下载[正式版源码](https://awai-demo.vercel.app/setup/awai-v1.11.0.zip)并解压。想试试主分支的最新改动，可以用 [GitHub 模板](https://github.com/dsyfb437/awai/generate)创建仓库并克隆到本地。

在 `package.json` 所在目录运行以下命令。

```sh
npm ci
```

直接运行 `npm run dev` 可以先看示例。用[建站向导](preview.md)下载的 `awai-blog.zip` 已经写入你的设置，跳到[预览自己的博客](#用向导下载的博客)。

## 从空博客开始

```sh
npm run setup
```

输入站名、署名和简介，选择要启用的栏目。本地预览或使用 GitHub Pages 时，网址可以留空。输入 `y` 保存到 [`site/config.yaml`](site-and-navigation.md)。

```sh
npm run dev
```

打开终端显示的地址，首页的文章列表应该是空的。`setup` 将 `site.preset` 从 `demo` 改为 `minimal`，隐藏了 `src/content/posts/examples/` 里的示例文章。

## 用向导下载的博客

解压后在 `awai/` 下运行 `npm ci`。`START.md` 列出了导入的文件和预览命令。向导默认把勾选的文章存为草稿，用 `npm run dev:drafts` 打开 `/__drafts/`。已发表的文章用 `npm run dev` 就能看到。

## 写第一篇文章

在 `src/content/posts/` 下新建 `bus.md`。

```markdown title="src/content/posts/bus.md"
---
title: 回家的公交车
published: 2026-12-30
---

在南门等了半个小时，才看见站牌背面贴了张通知。

## 末班车

晚上十点半的末班车改从图书馆门口发车了。
```

保存后，首页会多一篇「回家的公交车」。默认网址是 `/posts/bus/`，取自文件名。改标题不会改变网址。

`title` 和 `published` 是仅有的两个必填字段。这里没写摘要，首页就用正文第一段。点进文章，目录里的「末班车」来自二级标题 `## 末班车`。

## 发表一篇文章

按 `Ctrl+C` 停止开发服务。`doctor` 会构建站点并检查链接和资源，`preview` 用于在本地查看构建结果。

```sh
npm run doctor
npm run preview
```

全文索引在构建时生成。打开预览地址，搜索「图书馆」，点结果里的「末班车」就能直接读到那一段。

如果用 [GitHub Pages](deployment.md#github-pages)，在仓库的 **Settings → Pages** 里选择 **GitHub Actions**，把博客源码推送到 `main` 就能发布。使用[其他静态托管平台](deployment.md)时，构建输出目录是 `dist/`。

给文章加封面、标签或系列，见[写作指南](writing.md)。

## 先在本地看草稿

在文章开头的两行 `---` 之间加上 `draft: true`，这篇文章就会从首页隐藏。也可以用命令新建一篇草稿。

```sh
npm run new-post -- hello "第一篇文章"
npm run dev:drafts
```

第一条命令创建 `src/content/posts/hello.md`，填好当天的日期和 `draft: true`。第二条命令会在终端打印草稿入口 `/__drafts/`。写好后把 `draft` 改为 `false` 即可。

草稿不进公开站点、搜索和订阅。公开仓库中的源文件仍然可见，`public/` 下的文件也会原样发布。
