---
title: Writing posts
description: Frontmatter, covers, series, math and code blocks.
order: 2
group: Getting started
---

## A small post

Create `src/content/posts/river/index.md`. Keep `river.webp` next to it.

```markdown
---
title: The last ferry
published: 2026-12-07
description: We made it by a minute.
category: Notes
tags: [Travel, Boats]
image: ./river.webp
imageAlt: The lit deck of a ferry across the river
draft: true
---

We reached the pier at six.

## On the other bank

The bus was still there.
```

This post is a draft. Run `npm run dev:drafts` and open `/__drafts/` to read it. Set `draft` to `false` to publish.

### Common fields

| Field                   | Example                              | Purpose                                           |
| ----------------------- | ------------------------------------ | ------------------------------------------------- |
| `title`                 | `The last ferry`                     | Post title, required                              |
| `published`             | `2026-12-07`                         | Publication date, required                        |
| `updated`               | `2026-12-09`                         | Last revision                                     |
| `slug`                  | `river`                              | Stable identifier if you rename the file          |
| `description`           | `We made it by a minute.`            | Summary, otherwise taken from the first paragraph |
| `image`, `imageAlt`     | `./river.webp`, `The ferry at night` | Cover and alternative text                        |
| `category`              | `Notes`                              | One category                                      |
| `tags`                  | `[Travel, Boats]`                    | List of tags                                      |
| `draft`                 | `true`                               | Only show in draft previews                       |
| `pinned`                | `true`                               | Pin to the top of the post list                   |
| `comment`               | `false`                              | Disable comments on this post                     |
| `series`, `seriesOrder` | `Winter reading`, `1`                | Series name and position                          |
| `project`               | `reading-list`                       | Link to a [project](projects.md#add-a-project)    |
| `translationKey`        | `river`                              | Pair [translations](languages.md)                 |

Use `lang` to specify the language of this post without changing the site interface.

## Dates and series

A plain date keeps its calendar day. Include the offset for a timestamp, for example `2026-12-07T18:00:00+08:00`. Set `series` and a numeric `seriesOrder` to connect chapters.

For a [series page](https://awai-demo.vercel.app/en/series/writing/), add these fields to one published post.

```yaml
series: Winter reading
seriesOrder: 1
seriesSlug: winter-desk
seriesDescription: Books I read this winter.
seriesImage: /media/desk.webp
```

Put the picture in `public/media/desk.webp` or use a full image URL. Other posts need just `series` and `seriesOrder`. Cover, slug and description must agree wherever you repeat them. The URL is `/series/winter-desk/`. Choose a slug with lowercase letters, digits and hyphens to keep the URL stable if you rename the series. Use the same slug to link translated series pages. If omitted, the slug is generated from the title. Drafts and protected posts stay out of the series.

## Backlinks

Link to a post with `[[reading-notes]]`, a post card or a regular Markdown link. On the next build, the destination will list the referring post once under **Posts linking here**. Awai ignores code samples, self-links, other sites, drafts and password-protected posts. Regular links must resolve to the actual post URL, including any deployment base. Set `apps.blog.post.showBacklinks` to `false` to omit this section. For project journals, see [Projects](projects.md#add-a-project).

## Formatting

Use `##` for a section and `###` for a subsection. Write inline math as `$x^2$`. For a display equation, put `$$` on a line of its own before and after the equation. The [demo post](https://awai-demo.vercel.app/en/posts/markdown-extensions/) shows the source and the rendered result.

Use these options after the opening backticks of a code block.

| Opening line               | Effect                               |
| -------------------------- | ------------------------------------ |
| `css title="main.css" {3}` | Show a filename and highlight line 3 |
| `ts nobadge`               | Hide the language badge              |
| `ts nocollapse`            | Keep long blocks open                |
| `ts collapse={4-10}`       | Collapse lines 4 through 10          |

The copy button includes collapsed lines. Edit `site/code.ts` to set the color schemes, line numbers, folding threshold and number of visible lines.

## Passwords

`password` protects the published body, but the hint, title, summary and any public assets remain visible. Keep private material out of public repositories. A password in public front matter is visible to anyone who opens the source.

See [Post layout](article.md) for the table of contents and related posts, or [Cover images](covers.md) for thumbnails and image sources.
