---
title: 'Translating a post'
description: 'Keep existing URLs and add a second language to the same site.'
order: 5.5
group: Your site
---

## One language

Set `i18n.language` in `site/config.yaml` to `en`, `ja`, `zh-CN` or `zh-TW`. With `locales: []` there is no switcher. The language of a post may differ from the user interface. Set `lang` in its front matter. Your own text is never translated automatically.

## Two editions

```yaml
i18n:
  language: en
  locales: [ja]
  textDirection: ltr
```

Keep English posts in `src/content/posts/`. Put Japanese posts in `src/content/locales/ja/posts/`. Use sibling `projects/` and `dynamic/` directories for the other collections. On a site under `/notes/` the second home page is `/notes/ja/`. Do not put unrelated public files under that language prefix.

## Pair articles

By default, matching slugs (or matching file paths relative to the posts folder) connect two posts. For different slugs set the same `translationKey` in both files.

```yaml title="src/content/posts/sea.md"
---
title: A trip to the coast
slug: coast
translationKey: sea-trip
published: 2026-12-07
---
```

```yaml title="src/content/locales/ja/posts/sea.md"
---
title: 海を見に
slug: umi
translationKey: sea-trip
published: 2026-12-08
---
```

Each key is unique within an edition. A missing or unpublished translation sends the visitor to the other home page. Only published translations appear in alternate links. Each edition has its own Pagefind index, RSS and Atom feeds.

## Preview both

For live editing use `npm run dev` for the main language or `npm run dev:locale -- ja` for the Japanese edition in this example. Each development server runs one language, so the switcher is hidden.

To test the switcher, run `npm run build`, then `npm run preview`. Check both URLs before deploying the entire `dist/` directory. The English and Chinese demos include translated guides and setup tools. Japanese and Traditional Chinese localize the site interface. Custom content, navigation labels and external comment widgets are up to you.
