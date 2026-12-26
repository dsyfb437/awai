---
title: 安装与第一篇文章
description: 从空博客开始，写一篇草稿，在本地看过再发表。
order: 1
group: 开始使用
aliases: [本地预览, 写第一篇文章]
---

想先看看成品，可以直接逛[演示站](https://azusaaa.com/awai/)。下面用同一篇 `hello.md` 走一遍建站、写作和发布前的预览。

## 用向导下载的博客

在[建站向导](preview.md)里下载的 `awai-blog.zip` 已经写好了配置。解压后进入 `awai/`，安装 Node.js 24，运行 `npm ci` 和 `npm run dev`。选过稿件却没在首页看到，可以先[预览草稿](#先在本地看草稿)。如果想把博客放到 GitHub Pages，推送时别漏掉隐藏的 `.github/` 目录。

## 在本地打开 Awai

1. 安装 [Node.js](https://nodejs.org/)，推荐 24。用 `node -v` 检查版本，最低要求是 22.22.3。
2. 点 [Use this template](https://github.com/dsyfb437/awai/generate) 创建仓库，再克隆到本地。只想在本地试一下，也可以下载 [Awai 1.5.0 源码包](https://github.com/dsyfb437/awai/archive/refs/tags/v1.5.0.zip) 并解压。
3. 在有 `package.json` 的目录打开终端，安装依赖。如果目录里只看到一个 `awai-1.5.0` 文件夹，先进入这个文件夹。

```sh
npm ci
```

如果只想在本地看示例，运行 `npm run dev`，打开终端显示的地址。模板用 `demo` 预设展示文章、项目、相册和动态。看完按 Ctrl+C 停止预览。

## 从空博客开始

```sh
npm run setup
```

向导会依次询问以下几项。

| 提示               | 怎么填                                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------------- |
| 站名               | 写在导航和浏览器标签上的名字                                                                            |
| 作者署名、站点简介 | 可以留空，也可以以后再填                                                                                |
| 网站完整地址       | 有子目录也一起填，例如 `https://example.org/notes/`。本地试用或用仓库自带的 GitHub Pages 工作流时可留空 |
| 栏目               | 输入 `about,projects` 开放关于和项目，或输入 `0` 只保留文章和归档                                       |

最后输入 `y` 保存，直接回车会取消。向导只修改 `site/config.yaml`，把原配置备份到 `.astro/setup/`。终端会显示具体文件名。

保存后使用 `minimal` 预设。首页暂时没有文章，导航里有文章、归档和你选的栏目。空首页上的写作提示只在本地开发时显示。想在首页显示刚才填的简介，可以打开 [showDescription](site-and-navigation.md#首页与归档)。

示例还在各个内容目录的 `examples/` 下。想再看时，把 `site.preset` 改回 `demo` 并重启预览。`demo` 也会显示你自己的公开文章。

## 先在本地看草稿

```sh
npm run new-post -- hello "第一篇文章"
npm run dev:drafts
```

第一条命令创建 `src/content/posts/hello.md`，并自动填好日期和 `draft: true`。如果已经跟着 README 建过 `hello.md`，可以换个文件名。第二条命令启动本地服务。打开终端里的「草稿入口」，默认是 `http://127.0.0.1:4326/__drafts/`。点开「第一篇文章」。

文件开头两道 `---` 之间是文章信息。在第二道 `---` 下方写正文，保存后刷新。

```markdown
## 第一段

总算有地方写东西了。
```

以后每篇文章换一个文件名即可。想用 [MDX 组件](extensions.md)，新建时写 `hello.mdx`。同名的 `.md` 或 `.mdx` 已存在时，命令会停下，不会覆盖原稿。

> 草稿不会出现在正式站点的文章列表、搜索和订阅里。公开仓库里的源稿仍然能被读到，`public/` 下的文件也会原样发布。未发表的文章和配图可以一起留在本地，用 `./images/cover.webp` 引用随文图片。

## 发表一篇文章

在 `hello.md` 顶部把 `draft: true` 改成 `draft: false`。手动建文件时，最少只需填 `title` 和 `published`。下面是一份完整的例子。

```markdown title="src/content/posts/hello.md"
---
title: 第一篇文章
published: 2026-12-15
draft: false
---

## 第一段

总算有地方写东西了。
```

按 Ctrl+C 停止草稿预览，运行 `npm run dev`。从首页打开「第一篇文章」，默认地址是 `/posts/hello/`。想加分类、封面或摘要，可以继续看[文章开头可以写什么](writing.md#文章开头可以写什么)。

## 查看发布后的效果

停止开发服务，运行以下命令。

```sh
npm run doctor
npm run preview
```

打开这次终端显示的地址。在搜索页输入「第一篇文章」，确认能从结果回到刚才的文章。现在文件还在本机，下一步是[发布到网上](deployment.md)。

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
