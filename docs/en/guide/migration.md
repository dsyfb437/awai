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

Read `../trial/migration-report.json`. Check `review` for skipped posts and compare `oldPath` and `newPath` against the old sitemap. Keep this report private. It may contain draft filenames.

## Bring the posts into Awai

Back up the new blog. Merge the selected folders from `../trial/src/content/posts/` and the matching files from `../trial/public/awai-files/` into the same locations in your blog. Keep any existing files.

Run `npm run doctor`, then `npm run preview`. Check a post with a picture and an internal link. Look for a draft in search and in the feeds to make sure it stays out. Set up redirects for changed URLs before [going live](deployment.md).
