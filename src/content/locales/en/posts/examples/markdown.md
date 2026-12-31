---
slug: markdown
pinned: true
published: 2026-12-05
updated: 2026-12-14
seriesOrder: 1
seriesSlug: writing
seriesDescription: Start with paragraphs, images and tables. Then try code groups, equations and links between posts.
seriesImage: /media/notebook.webp
title: "Markdown examples"
description: "Quotes, tables, images and math, with the Markdown behind each example."
category: Writing
tags: ["Markdown","Typography"]
series: Writing guide
---

## Paragraphs and quotes

Mix **bold**, *italics*, ~~strikethrough~~ and `inline code` in a paragraph.

> Moonlight came in through the door. Delighted, I got up and went out.

Su Shi, *A Night Walk at Chengtian Temple*

<details>
<summary>Show the Markdown for this passage</summary>

```markdown
Mix **bold**, *italics*, ~~strikethrough~~ and `inline code` in a paragraph.

> Moonlight came in through the door. Delighted, I got up and went out.

Su Shi, *A Night Walk at Chengtian Temple*
```

</details>

### Section links

Click the hash next to a heading to copy its link. Jump to [the table](#tables), then use the outline to come back.

You can also link to a section in another post. Try the [[markdown-extensions#grouping-commands|code tabs]], [[markdown-extensions#two-pictures-side-by-side|image grid]] or [[markdown-extensions#using-components-in-mdx|type size picker in MDX]].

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
