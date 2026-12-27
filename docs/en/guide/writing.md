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

## Covers

Put a file next to the post and set `image: ./images/desk.webp` to get responsive sizes. For a shared file under `public/media/`, use `image: /media/desk.webp`. Public files are copied as supplied. A post can also point to an HTTPS image.

For posts with no cover or `image: api`, set `randomCoverProviders` in `site/services.ts` and choose `apps.blog.randomCoverMode` in `site/config.yaml`. The default `build` resolves a direct link. Choose `refresh` to contact the service in the browser, or `off` to disable random covers.

With `cache`, Awai downloads the image at build time and crops it to 16:9. The browser chooses a local WebP up to 1440 pixels wide. Use an HTTPS provider that allows redistribution and serves static JPEG, PNG, WebP or AVIF files up to 8 MiB and 36 megapixels. Only same-origin redirects are followed. The fallback URLs are public. Keep credentials out of them.

Run `npm run build` and `npm run preview`. Look for `_astro/cover-*.webp` in the network panel. Development mode still uses the provider directly. Keep `.astro/awai-covers/` between builds for seven days of reuse. The GitHub Pages workflow in the 1.6 starter does this for `cache` mode. Configure the directory yourself with older workflows or other hosts. On the first build after expiry, a failed refresh keeps the last good image. A cold build tries up to three providers before falling back to browser requests. Clear the cache to request new pictures sooner.

## Formatting

Use `##` for a section, `###` for a subsection and `$x^2$` for inline math. Give display equations their own pair of `$$` lines. Put a filename after the language in a code fence, for example `css title="main.css" {3}`. The copy button includes the collapsed lines.

## Passwords

`password` protects the published body, but the hint, title, summary and any public assets remain visible. Keep private material out of public repositories. A password in public front matter is visible to anyone who opens the source.
