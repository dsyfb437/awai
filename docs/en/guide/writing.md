---
title: 'Writing in Markdown'
description: 'Post metadata, covers, section links and math.'
order: 3
group: Writing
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

An omitted summary is derived from the body. Keep a stable `slug` when renaming a file. Use `updated` for a revision and `lang` for the language of this post. [Translations](languages.md) use `translationKey` when the slugs differ.

## Dates and series

A plain date keeps its calendar day. Include the offset for a timestamp, for example `2026-12-07T18:00:00+08:00`. Set `series` and a numeric `seriesOrder` to connect chapters.

## Formatting

Use `##` for a section, `###` for a subsection and `$x^2$` for inline math. Give display equations their own pair of `$$` lines. Put a filename after the language in a code fence, for example `css title="main.css" {3}`. The copy button includes the collapsed lines.

## Passwords

`password` protects the published body, but the hint, title, summary and any public assets remain visible. Keep private material out of public repositories. A password in public front matter is visible to anyone who opens the source.
