---
title: 'Site name and navigation'
description: 'Choose the menu, type and colors.'
order: 5
group: Your site
---

## Start in site/config.yaml

Set `site.name`, `site.author` and `metadata.description`. Use `site.preset: minimal` to show your own posts, then choose [sections](pages.md) to keep. The site address and path also control links, social previews and feeds.

For separate social images, set `metadata.openGraph.images` to a list with a URL such as `'/notes/share-{lang}.png'` and the image width and height. A blog at `/notes/` with English and Japanese editions would use `public/share-en.png` and `public/share-ja.png`. Omit `{lang}` to share one image.

## Header and footer

Edit `site/navigation.ts` for labels, order and groups. The built-in link helpers include the current base path. Use a full URL for an external destination. Set `ui.navIcons` to `true` or `false` to override the icon choice in that file.

## Type and color

Try `ui.fonts.body: system` and `ui.fonts.heading: serif`. An inherited heading uses the body typeface. Choose a preset such as `jade` or quote a hex color like `'#39c5bb'` under `ui.accent`. The [wizard](preview.md) shows both light and dark modes. The [settings index](reference.md) lists the available keys.
