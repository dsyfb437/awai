---
title: 安装与第一篇文章
description: 用向导建站，预览草稿，发表自己的第一篇文章。
order: 1
aliases: [本地预览, 写第一篇文章]
---

## 在本地打开 Awai

在 [GitHub 仓库](https://github.com/dsyfb437/awai)点 **Use this template → Create a new repository**，把新仓库克隆到本地。只想看看效果，也可以从[发行页](https://github.com/dsyfb437/awai/releases)下载源码，解压后进入有 `package.json` 的目录。

用 `node -v` 看一下 Node.js 版本。主题需要 22.22.3 或更高版本，推荐 Node.js 24。打开含有 `package.json` 的目录，运行下面两条命令。

```sh
npm ci
npm run dev
```

打开终端打印的本地地址。默认的 `demo` 预设附带五篇文章、项目、相册、动态和留言示例。预览完按 Ctrl+C 停掉开发服务。只想搭自己的站，装好依赖就可以直接看下一节。

## 从空博客开始

```sh
npm run setup
npm run dev
```

向导会依次问站名、署名、简介、网址和栏目。最后一步输入 `y` 保存，直接回车会取消。

- 署名会用在没有单独写作者的文章上。署名和简介都可以留空。
- 有正式网址就填完整地址。填 `https://example.org/notes/` 时，向导会把域名和 `/notes/` 分开保存。请换成自己的域名。用仓库自带的 GitHub Pages 工作流时，网址也可以先留空。
- 栏目可以输入编号或键名。比如 `about,projects` 保留关于和项目，`0` 只留文章和归档两个主导航入口。[完整栏目表](pages.md#开放要用的栏目)

确认后向导只改 `site/config.yaml`，原文件会备份到 `.astro/setup/`。终端会显示备份路径。要撤回这次设置，先停掉开发服务，把那份 YAML 复制回 `site/config.yaml` 即可。`.astro/` 是本机缓存，长期保留的配置另行保存。

### 手动修改

在 `site/config.yaml` 里找到 `site` 下的同名字段，保留其余设置。

```yaml
site:
  name: 窗边
  author: 小林
  preset: minimal
  sections: [about, projects]
```

`minimal` 下只展示自己的内容。三个目录 `src/content/posts/`、`src/content/projects/`、`src/content/dynamic/` 各自的 `examples/` 都留给示例。新稿写在它们外面。第一次启用项目或动态时，即使还没写内容也能打开栏目页。

想再看一遍演示，把 `site.preset` 改为 `demo`，重启开发服务。再改回 `minimal` 时，自己的栏目列表仍然保留。`demo` 也会收录自己的公开稿件，发布前记得切回来。全文检索使用构建产物，切换后运行 `npm run doctor` 重建索引。

想改封面、目录或评论，可以在[配置速查](reference.md)里搜中文名。要看不同排法，用[排版预览](preview.md)里的同一组文章比较。

### 只看改动

```sh
npm run setup -- --name "窗边" --sections about,projects --dry-run
```

`--dry-run` 只打印计划。把它换成 `--yes` 会直接保存并切到 `minimal`，其他未指定的值保持原样。用 `npm run setup -- --help` 查看全部参数。多行值、锚点或自定义结构请手动修改。已有旧版站点先看[升级说明](deployment.md#更新已有博客)。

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
