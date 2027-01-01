---
title: Troubleshooting
description: Demo content, search, missing images and broken links.
order: 29
group: Reference
---

## Why is the home page empty?

Start `npm run dev:drafts` and open the address ending in `/__drafts/`. Set `draft: false` in the post when it is ready. For an imported post, look for `src/content/posts/<folder>/index.md`.

If the file is missing, reopen the [wizard](preview.md), choose **Get blog** and tick the post before downloading. **Save style only** downloads a YAML file with the appearance settings.

## Why do I still see the demo?

Set `site.preset` to `minimal` in `site/config.yaml`, then restart the dev server. Keep your posts outside `examples/`. If you see the wrong language, check [which edition you are previewing](languages.md).

## Where is search?

Development mode can search titles and sections. Run `npm run doctor`, then `npm run preview` to search the full text. If this works locally, make sure the deployed site includes `pagefind/`.

## Why are pictures missing?

Match the filename case exactly. Use `./cover.webp` for a picture beside the post, or `/media/cover.webp` for `public/media/cover.webp`. If you move a translation, check the relative path again.

## Why do links return 404?

For a blog at `https://example.org/notes/`, set `site.site` to `https://example.org` and `site.base` to `/notes/`. In `dist/rss.xml`, each post URL should contain `/notes/` once. Check the [deployment steps](deployment.md) and rebuild.

## Why can’t another reader see my comment?

The starter can preview comments in your own browser. The official demo has a separate public guestbook. Connect [your own comment service](services.md) before inviting readers to leave messages.

## What should I include in a bug report?

[Open an issue](https://github.com/dsyfb437/awai/issues/new/choose) with the Awai version, Node.js version, command and first error. Remove credentials, private posts and personal information from any examples.
