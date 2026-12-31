---
title: 项目
description: 项目页、截图、外部链接和关联文章。
order: 16
group: 页面配置
---

在 [`site.sections`](pages.md) 加入 `projects`。在 `src/content/projects/` 里每个项目写一篇 Markdown。

## 添加项目

新建 `src/content/projects/notebook.md`。请把顶层 `examples/` 留给演示站。标题和摘要出现在列表，正文构成项目详情页。想在列表里附一张截图，在文件旁放一张 `notebook.webp`，并在文件开头的 YAML 里加一行 `image: ./notebook.webp`。电脑上图在右边，窄屏上图在标题上方。留空时只显示文字。

```markdown
---
title: Notebook
description: 一个整理阅读笔记的小工具。
published: 2026-12-06
status: 进行中
tags: [工具]
link: https://example.org/notebook
---

## 用法

打开项目主页即可查看笔记。
```

打开 `/projects/` 按状态筛选，再点进 `/projects/notebook/`。`link` 可省略，`status` 可以填写自己的状态名。`draft: true` 的项目不发布。

## 关联文章

要把一篇开发记录挂到这里，在**文章**的文件头写 `project: notebook`。填项目文件名去掉后缀后的标识。发布后，文章末尾能点到项目，项目页下方也会列出关联的文章。项目没开放、项目还是草稿，或者文章有口令时，不显示这组链接。想统一关闭，改 `apps.blog.post.showProject: false`。

## 多个项目链接

有多个地址时，直接把上面的 `link` 一行换成列表。只有一个地址时直接写网址即可。

```yaml
link:
  - label: 源码
    icon: fa7-brands:github
    value: https://github.com/dsyfb437/awai
  - label: 使用手册
    value: https://awai-docs.vercel.app/
```

`value` 可以是 HTTPS 网址、`mailto:` 地址或以 `/` 开头的站内路径。站内路径会自动加上部署子目录。`icon` 可以省略，找不到图标时只显示文字。封面用 `image`，可填写文章旁的相对路径、`public/` 下的站点路径或图片网址。需要手动排序时加 `order`，数值大的在前，未填时放在已排序的项目后面。
