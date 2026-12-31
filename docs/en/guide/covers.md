---
title: Cover images
description: Local images, remote providers and caching.
order: 10
group: Features
---

## Covers

Place the cover next to the post and set `image: ./cover.webp` in its frontmatter. For a shared image in `public/media/`, use `image: /media/cover.webp`. A local image next to the post gets responsive sizes. Files in `public/` are copied as supplied. Add `imageAlt` to describe the picture.

`apps.blog.list.showCovers` controls thumbnails. `apps.blog.post.showCover` controls the full-width image on the post. Both live in `site/config.yaml`.

## Random covers

For posts with no cover or `image: api`, set `randomCoverProviders` in `site/services.ts` and choose `apps.blog.randomCoverMode` in `site/config.yaml`. The default `build` resolves a direct link. Choose `refresh` to contact the service in the browser, or `off` to disable random covers.

With `cache`, Awai downloads the image at build time and crops it to 16:9. The browser chooses a local WebP up to 1440 pixels wide. Use an HTTPS provider that allows redistribution and serves static JPEG, PNG, WebP or AVIF files up to 8 MiB and 36 megapixels. Only same-origin redirects are followed. The fallback URLs are public. Keep credentials out of them.

Run `npm run build` and `npm run preview`. Look for `_astro/cover-*.webp` in the network panel. Development mode still uses the provider directly. Keep `.astro/awai-covers/` between builds for seven days of reuse. The GitHub Pages workflow in the starter does this for `cache` mode. Configure the directory yourself with older workflows or other hosts. On the first build after expiry, a failed refresh keeps the last good image. A cold build tries up to three providers before falling back to browser requests. Clear the cache to request new pictures sooner.
