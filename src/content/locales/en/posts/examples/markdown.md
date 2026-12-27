---
slug: markdown
published: 2026-12-05
updated: 2026-12-14
seriesOrder: 1
seriesSlug: writing
seriesDescription: Start with paragraphs, images and tables. Then try code groups, equations and links between posts.
seriesImage: /media/notebook.webp
title: "Writing in Markdown"
description: "A few examples, with the source and the result side by side."
category: Writing
tags: ["Markdown","Typography"]
series: Writing guide
image: /media/notebook.webp
imageAlt: An open notebook, a fountain pen and a red hair clip by the window
---

## Paragraphs and quotes

Leave a blank line between paragraphs. Try `**bold**` for **emphasis**, `~~words~~` to ~~cross something out~~ and `>` for a quotation.

> Moonlight came in through the door. Delighted, I got up and went out.

From Su Shi’s *A Night Walk at Chengtian Temple*, in my translation.

### Section links

Second- and third-level headings appear in the table of contents. Click the hash next to a heading to copy its link. You can jump to the [table below](#tables) or open [[markdown-extensions#two-pictures-side-by-side|the next post at its image grid]].

## Lists

```markdown
1. Create a post.
2. Add a title and write the first paragraph.
   - Keep the pictures next to the post.
   - Use headings to break up longer sections.
```

1. Create a post.
2. Add a title and write the first paragraph.
   - Keep the pictures next to the post.
   - Use headings to break up longer sections.

## Tables

```markdown
| Format | File extension |
| --- | --- |
| Plain text with Markdown | `.md` |
| A post with components | `.mdx` |
```

| Format | File extension |
| --- | --- |
| Plain text with Markdown | `.md` |
| A post with components | `.mdx` |

## Pictures and covers

Click the photo to enlarge it. This one lives in the shared `public/media/` folder.

```markdown
![Three lit windows on a street after the rain](/media/evening.webp)
```

![Three lit windows on a street after the rain](/media/evening.webp)

The cover belongs in the front matter. It can be a different image.

```yaml
image: /media/notebook.webp
imageAlt: An open notebook by the window
```

## Math

Write `$\pi r^2$` for an inline formula like $\pi r^2$. Put `$$` on separate lines above and below a display equation.

```latex
$$
A = \pi r^2
$$
```

$$
A = \pi r^2
$$
