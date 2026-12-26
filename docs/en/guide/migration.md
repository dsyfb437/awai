---
title: 'Moving an existing blog'
description: 'Check old addresses and attachments before moving a file.'
order: 11
group: Migration
---

## Read the report first

Start with a read-only pass over your previous site. Pick [Hexo](from-hexo.md), [Firefly](from-firefly.md) or [Fuwari](from-fuwari.md) and give the tool its project root.

```sh
npm run migrate -- --from firefly --source ../old
```

## Make a trial copy

Use a new empty output directory. Inspect the report before you copy any result into a real blog.

```sh
npm run migrate -- --from firefly --source ../old --out ../trial --check
```

Compare the first and last post, a renamed post and a draft. Open an article with a picture, a code block and an internal link. Keep the old sitemap until you’ve checked incoming links. Back up the source before merging the files.
