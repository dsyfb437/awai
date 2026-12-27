---
title: 'Site name and navigation'
description: 'Choose the menu, type and colors.'
order: 5
group: Your site
---

## Start in site/config.yaml

Set `site.name`, `site.author` and `metadata.description`. Use `site.preset: minimal` to show your own posts, then choose [sections](pages.md) to keep. The site address and path also control links, social previews and feeds.

For separate social images, set `metadata.openGraph.images` to a list with a URL such as `'/notes/share-{lang}.png'` and the image width and height. A blog at `/notes/` with English and Japanese editions would use `public/share-en.png` and `public/share-ja.png`. Omit `{lang}` to share one image.

## A short introduction

A new blog opens with the latest posts. To introduce yourself above the list, create `site/home.md`. This example assumes that the About page is enabled and you have a post with the slug `reading-notes`.

```markdown
---
title: Lin
links:
  - text: About me
    href: /about/
  - text: GitHub
    href: https://github.com/your-name
featured: [reading-notes]
---

I live by the sea and sometimes take the slow train into the hills.
```

The introduction appears on page one only. All fields are optional. The wizard puts your bio in `description`. Edit that field or remove it and write Markdown below the frontmatter. Internal URLs in `links` include your deployment base automatically.

List up to three post IDs or slugs in `featured`. Awai keeps this order and skips missing, draft and password-protected posts. This selection does not affect pagination. Use `pinned: true` in a post to move it to the front of the regular list.

Use `site/home.md` for the primary language. Additional editions use their folder names, such as `site/home.ja.md` or `site/home.zh-TW.md`. Set `hidden: true` to hide an introduction, including the built-in example in demo mode. For an interactive element, see [Home.astro](customization.md#home-page).

## Header and footer

Edit `site/navigation.ts` for labels, order and groups. The built-in link helpers include the current base path. Use a full URL for an external destination. Set `ui.navIcons` to `true` or `false` to override the icon choice in that file.

To use the same picture in the header, footer, browser tab and generated post images, put it in `public/images/avatar.webp` and set `ui.avatar` to `images/avatar.webp`. It also serves as the default social image when you have not set one.

## Type and color

Try `ui.fonts.body: system` and `ui.fonts.heading: serif`. An inherited heading uses the body typeface. Choose a preset such as `jade` or quote a hex color like `'#39c5bb'` under `ui.accent`. The [wizard](preview.md) shows both light and dark modes. The [settings index](reference.md) lists the available keys.
