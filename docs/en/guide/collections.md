---
title: Updates and collections
description: Short posts, Memos, JSON feeds and Bangumi.
order: 11
group: Pages and widgets
---

## One file per update

Enable `dynamic` and write a file in `src/content/dynamic/`. Set `published` in the front matter. Use an offset when the time matters. Add `pinned: true` to keep an entry at the top. Images can live in `public/media/`.

To create a draft from the terminal, run the following commands. Set `draft` to `false` in the generated file when it is ready.

```sh
npm run new-dynamic -- "Finished my first book of the year."
npm run dev:drafts
```

## An external source

For Memos, edit `activity.memos` in `site/sections.ts`. Use your instance URL and a user resource name, or leave `parent` blank for all public entries.

```ts
memos: {
  enable: true,
  apiUrl: 'https://memos.example.org',
  parent: 'users/1',
  pageSize: 100,
  maxPages: 10,
}
```

Memos takes priority over JSON. To use JSON instead, disable Memos and set `activity.source` to an HTTPS endpoint. See `/api/dynamic.json` on the built site for the format. The endpoint must allow requests from your blog. To return to local files, clear `activity.source` and leave Memos disabled.

## Bangumi

Add `bangumi` to `site.sections` and set `bangumi.userId` in `site/sections.ts` to the public username or numeric ID. Set `bangumi.mode` to `dynamic` for updates when the reader opens the page or `static` for a snapshot at build time. Use `categories` to enable tabs and `categoryOrder` to arrange them. Only the demo includes sample titles. With an empty account field the minimal preset shows an empty shelf.
