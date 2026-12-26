---
title: 'Updates and collections'
description: 'Write a short update or show your Bangumi collection.'
order: 7
group: Your site
---

## One file per update

Enable `dynamic` and write a file in `src/content/dynamic/`. Set `published` in the front matter. Use an offset when the time matters. Add `pinned: true` to keep an entry at the top. Images can live in `public/media/`.

## An external source

Check the dynamic settings in `site/sections.ts` to switch from files to a JSON endpoint or Memos. Only point the browser at public entries. Test the URL from the deployed origin as well as the local preview.

## Bangumi

Enable `bangumi`. Put the public username or numeric ID in `site/sections.ts`, then choose the tabs, page size and content filter. Only the demo includes sample titles. With an empty account field the minimal preset shows an empty shelf.
