---
title: 安装与第一篇文章
description: 从空博客开始，写一篇草稿，在本地看过再发表。
order: 1
group: 开始使用
aliases: [本地预览, 写第一篇文章]
---

准备好 [Node.js 24](https://nodejs.org/)（最低 22.23.4）。下面两种方式选一种就好。

## 用向导下载的博客

解压[建站向导](preview.md)生成的 `awai-blog.zip`，在 `awai/` 里运行 `npm ci`。站名和外观已经写好了，可以跳过配置。

- 空站可以直接[新建草稿](#先在本地看草稿)。
- 带了草稿就运行 `npm run dev:drafts`，打开终端里的「草稿入口」。按 `START.md` 里的路径找到 `index.md`，写好后[发表](#发表一篇文章)。
- 已经勾选发表的文章，运行 `npm run dev` 就能在首页看到。

## 在本地打开 Awai

用[模板](https://github.com/dsyfb437/awai/generate)创建仓库并克隆到本地，或下载 [Awai 模板源码](https://github.com/dsyfb437/awai/archive/refs/heads/main.zip) 并解压。在有 `package.json` 的目录里运行 `npm ci`。

想先逛逛示例，运行 `npm run dev`，打开终端里的地址。看完按 Ctrl+C 停止预览。

## 从空博客开始

```sh
npm run setup
```

填好站名。只在本地试用或用 GitHub Pages，网址可以留空。栏目填 `about,projects` 会加上关于和项目，填 `0` 只保留文章和归档。

最后输入 `y` 保存。向导把原配置备份到 `.astro/setup/`，再修改 `site/config.yaml`。新站使用 `minimal` 预设，示例还在 `examples/` 里，首页暂时是空的。

## 先在本地看草稿

```sh
npm run new-post -- hello "第一篇文章"
npm run dev:drafts
```

第一条命令创建 `src/content/posts/hello.md`，并自动填好日期和 `draft: true`。如果已经跟着 README 建过 `hello.md`，直接运行第二条。第二条命令启动本地服务。打开终端里的「草稿入口」，默认是 `http://127.0.0.1:4326/__drafts/`。点开「第一篇文章」。

文件开头两道 `---` 之间是文章信息。在第二道 `---` 下方写正文，保存后刷新。

```markdown
## 第一段

总算有地方写东西了。
```

以后每篇文章换一个文件名即可。想用 [MDX 组件](extensions.md)，新建时写 `hello.mdx`。同名的 `.md` 或 `.mdx` 已存在时，命令会停下，不会覆盖原稿。

> 草稿不会出现在正式站点的文章列表、搜索和订阅里。公开仓库里的源稿仍然能被读到，`public/` 下的文件也会原样发布。未发表的文章和配图可以一起留在本地，用 `./images/cover.webp` 引用随文图片。

## 发表一篇文章

在文章顶部把 `draft: true` 改成 `draft: false`。手动建文件时，最少只需填 `title` 和 `published`。下面是一份完整的例子。

```markdown title="src/content/posts/hello.md"
---
title: 第一篇文章
published: 2026-12-15
draft: false
---

## 第一段

总算有地方写东西了。
```

按 Ctrl+C 停止草稿预览。运行 `npm run dev`，从首页打开刚才的文章。`hello.md` 的默认地址是 `/posts/hello/`。想加分类、封面或摘要，可以看[文章开头可以写什么](writing.md#文章开头可以写什么)。

## 查看发布后的效果

停止开发服务，运行以下命令。

```sh
npm run doctor
npm run preview
```

打开这次终端显示的地址。搜一句正文，确认能从结果回到刚才的文章。现在文件还在本机，下一步是[发布到网上](deployment.md)。

## 不用向导怎么设置

手动修改 `site/config.yaml` 里已有的字段，保留其他设置。下面的例子只开放关于和项目。

```yaml
site:
  name: 窗边
  author: 小林
  preset: minimal
  sections: [about, projects]
```

还可以先查看向导准备改动哪些字段。

```sh
npm run setup -- --name "窗边" --sections about,projects --dry-run
```

`--dry-run` 只打印计划。换成 `--yes` 会保存设置并切到 `minimal`。用 `npm run setup -- --help` 查看全部参数。自定义 YAML 结构、锚点和多行值请手动修改。
