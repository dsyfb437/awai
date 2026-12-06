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

## 发表一篇文章

新建 `src/content/posts/hello.md`。两行 `---` 之间是文章信息，下面是正文。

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
