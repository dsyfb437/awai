---
title: 安装与第一篇文章
description: 把演示站跑起来，再切到空博客，发表自己的第一篇文章。
order: 1
aliases: [本地预览, 写第一篇文章]
---

## 在本地打开 Awai

在 [GitHub 仓库](https://github.com/dsyfb437/awai)点 **Use this template → Create a new repository**，把新仓库克隆到本地。只想看看效果，也可以从[发行页](https://github.com/dsyfb437/awai/releases)下载源码，解压后进入有 `package.json` 的目录。

用 `node -v` 看一下 Node.js 版本。主题需要 22.22.3 或更高版本，演示站使用 Node.js 24。在这个目录运行：

```sh
npm ci
npm run dev
```

打开终端打印的本地地址。默认的 `demo` 预设附带五篇文章、相册、动态和留言示例，第一次预览用不到外部账号。

## 从空博客开始

打开 `site/preset.ts`，把最后的值改为 `'minimal'`，然后重启 `npm run dev`。

```ts title="site/preset.ts"
export const preset: 'demo' | 'minimal' = 'minimal';
```

首页现在应该是空的，导航保留文章、归档和关于。`src/content/posts/examples/` 里的示例仍然可以当写作参考。你写在 `src/content/posts/` 其他位置的稿件，在两种预设下都能发表。

## 先在本地看草稿

在项目根目录运行下面两条命令。第一条在 `src/content/posts/` 新建 `hello.md`，并把 `draft` 设为 `true`。第二条启动草稿预览。

```sh
npm run new-post -- hello "第一篇文章"
npm run dev:drafts
```

打开终端打印的「草稿入口」，默认是 `http://127.0.0.1:4326/__drafts/`。如果站点挂在子目录，地址也会带上子目录。保存后刷新就能看见改动。需要用组件时，把文件名写成 `hello.mdx`。相同文件名的 Markdown 或 MDX 已经存在时，命令会退出。

草稿入口只在本机开发服务中注册。普通预览、公开文章列表、搜索、RSS 和 Atom 都会跳过草稿。发布前，把准备好的那一篇改为 `draft: false`，从首页再检查一遍标题、封面和链接。

草稿配图可以放在文章旁边，用 `./images/cover.webp` 这样的相对路径引用。正式构建会跳过只由草稿引用的图片。若公开文章也用了同一张图，它会随公开文章发布。

`public/` 里的文件会原样发布。源码仓库如果是公开的，读者也能直接看到提交过的草稿和附件。未公开的内容请留在本地。

## 发表一篇文章

在刚才的 `src/content/posts/hello.md` 里填入以下内容，也可以手动创建这个文件。两行 `---` 之间是文章信息，下面是正文。

```markdown title="src/content/posts/hello.md"
---
title: 第一篇文章
published: 2026-12-06
description: 今天把博客搭起来了。
category: 随笔
tags: [日常]
---

## 开头

这是我的第一篇文章。
```

保存后从首页点进「第一篇文章」。默认地址是 `/posts/hello/`，点「本文目录」里的「开头」可以跳到那一节。如果首页没出现这篇，先看文件是否误放进 `examples/`，再检查有没有 `draft: true`。

## 查看发布后的效果

开发预览适合边写边看。全文索引在构建时生成，检查搜索、订阅和部署链接时用成品预览。

```sh
npm run build
npm run preview
```

打开这次终端给的地址，在搜索页输入文章标题。以后只改 Markdown，直接保存即可。切换预设、改路由或刚装过依赖时，重启开发服务。
