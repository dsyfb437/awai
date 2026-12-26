---
title: 'Troubleshooting'
description: 'Missing articles, broken links and empty search results.'
order: 15
group: Reference
---

## Why is the home page empty?

Open `/__drafts/` with `npm run dev:drafts`. Check the `draft` flag and the collection directory. In minimal mode the `examples/` folders are excluded. In a [translated site](languages.md) make sure you are looking at the correct language.

## Where is search?

Development mode can search titles and sections. For the full Pagefind index use `npm run build` followed by `npm run preview`. If it works locally but not online, check `site.base` and deploy the entire output.

## Why are pictures missing?

Keep the filename case intact. A file in `public/media/` is referenced as `/media/file.webp`. A picture next to the Markdown uses `./file.webp`. Check the relative path again after moving a translation.

## What should I include in a bug report?

Mention the Awai version, your Node version, the command and the first error. A short sample post helps. Remove service credentials, private posts and personal data.
