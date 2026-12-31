---
title: Gallery
description: Album covers, folders and external photos.
order: 17
group: Pages
---

Add `gallery` to [`site.sections`](pages.md). Edit `albums` in `site/sections.ts`.

## Add an album

Save the first photo as `public/media/winter.webp` and add this entry to `albums` in `site/sections.ts`. The first photo is the cover. Awai uses `alt` as the caption.

```ts
{
  slug: 'winter',
  title: 'Winter',
  date: '2026-12-06',
  tags: ['Photos'],
  photos: [{ src: 'media/winter.webp', alt: 'Snow on the windowsill' }],
}
```

Open `/gallery/winter/`. Select a photo to enlarge it, then use the arrow keys to move between photos. You can add `password` and `hint` to the album. The cover and original files in `public/` remain public.

## Load photos from a folder

For a larger album, replace `photos` with `scan: true` and put your files in `public/gallery/winter/`. Awai reads JPG, PNG, WebP, AVIF and GIF files at build time. It places a file named `cover.webp` first and sorts the rest by filename. If both settings are present, the photos you listed manually come first.

For external photos, put one HTTPS address per line in `urls.txt` in the album folder. An optional caption follows a space. This file is public too.

```text
https://example.org/images/winter.webp Street after snowfall
```
