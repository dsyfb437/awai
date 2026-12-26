---
title: 'Moving from Fuwari'
description: 'Check file names, images and links.'
order: 14
group: Migration
---

## Inspect the source

Check the case and spelling of file names in `src/content/posts/`. Compare each folder containing an `index.md` with its old URL. Keep the images with the corresponding post.

```sh
npm run migrate -- --from fuwari --source ../fuwari
```

## Try an isolated import

```sh
npm run migrate -- --from fuwari --source ../fuwari --out ../trial-fuwari --check
```

Open a post with a relative image and a link to another post. Inspect its cover separately from the body. Check tags and dates before you import the rest. Review the [migration checklist](migration.md) before publishing.
