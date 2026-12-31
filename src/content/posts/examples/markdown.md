---
title: Markdown 排版
slug: markdown
pinned: true
published: 2026-12-05
updated: 2026-12-14
description: 引用、表格、插图和公式，附源码。
category: 写作
tags: [Markdown, 排版]
series: 写作指南
seriesOrder: 1
seriesSlug: writing
seriesDescription: 从段落、图片和表格写起，再试试代码组、公式和站内卡片。
seriesImage: /media/notebook.webp
---

## 段落和引用

同一段里可以有**粗体**、*斜体*、~~删除线~~和 `行内代码`。

> 月色入户，欣然起行。

苏轼《[记承天寺夜游](https://zh.wikisource.org/wiki/記承天寺夜遊)》

<details>
<summary>查看这段的 Markdown 源码</summary>

```markdown
同一段里可以有**粗体**、*斜体*、~~删除线~~和 `行内代码`。

> 月色入户，欣然起行。

苏轼《[记承天寺夜游](https://zh.wikisource.org/wiki/記承天寺夜遊)》
```

</details>

### 小节链接

点标题旁的井号就能复制这一节的链接。试试跳到[下面的表格](#表格)，再从目录回来。

也可以直接跳到另一篇文章里的[[markdown-extensions#代码分组|代码选项卡]]、[[markdown-extensions#并排放两张图|并排插图]]和[[markdown-extensions#在-mdx-中使用组件|能切换字号的 MDX 组件]]。

## 列表

```markdown
1. 新建一篇文章。
2. 写好标题和正文。
   - 图片放在文章旁边。
   - 较长的段落按小节分开。
```

1. 新建一篇文章。
2. 写好标题和正文。
   - 图片放在文章旁边。
   - 较长的段落按小节分开。

## 表格

```markdown
| 格式 | 文件扩展名 |
| --- | --- |
| 普通文章 | `.md` |
| 带组件的文章 | `.mdx` |
```

| 格式 | 文件扩展名 |
| --- | --- |
| 普通文章 | `.md` |
| 带组件的文章 | `.mdx` |

## 插图和封面

这里的图片就放在文章旁边的 `images/` 目录。方括号里写的是图片内容，点图可以看大图。

```markdown
![雨后街角，三个窗户亮着灯](./images/street.webp)
```

![雨后街角，三个窗户亮着灯](./images/street.webp)

首页封面单独在文章开头指定。下面这张图放在 `public/media/` 里。

```yaml
image: /media/evening.webp
imageAlt: 雨后街角亮着灯的窗
```

## 公式

把 LaTeX 放在两个 `$` 之间，公式会排在行内，例如 `$\pi r^2$` 写成 $\pi r^2$。单独占一行时，上下各写一行 `$$`。

```latex
$$
A = \pi r^2
$$
```

$$
A = \pi r^2
$$
