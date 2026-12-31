---
title: Bangumi
description: Public profile, categories and refresh options.
order: 20
group: Pages
---

## Connect your account

Add `bangumi` to `site.sections` and set `bangumi.userId` in `site/sections.ts` to the public username or numeric ID. The ID is the part after `/user/` on your Bangumi profile. These are the relevant fields in `site/sections.ts`.

```ts
userId: 'your-username',
apiUrl: 'https://api.bgm.tv',
subjectBaseUrl: 'https://bgm.tv/subject/',
mode: 'dynamic',
nsfw: 'hide',
categories: { book: true, anime: true, music: false, game: false, real: false },
categoryOrder: ['anime', 'book'],
pagination: { limit: 50, delay: 50, maxTotal: 1000 },
```

## Refresh and filters

Set `bangumi.mode` to `dynamic` for updates when the reader opens the page or `static` for a snapshot at build time. Use `categories` to enable tabs and `categoryOrder` to arrange them. Only the demo includes sample titles. With an empty account field the minimal preset shows an empty shelf.

`pagination.limit` is the batch size (1–50). `delay` is the interval in milliseconds between batches. `maxTotal` caps each category separately. For entries marked NSFW, `nsfw` accepts `hide`, `blur` or `off`.
