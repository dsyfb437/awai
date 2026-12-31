---
title: Comments
description: Twikoo, Giscus, Waline, Artalk, Disqus and post views.
order: 12
group: Features
---

## Pick a comment service

Open `site/services.ts`. The live demo’s guestbook accepts public comments. Its service address is injected on the official deployment only. A fresh copy of the demo stores sample messages in the current browser.

### Twikoo

Set `twikoo.envId` to your service endpoint or environment ID. Allow the blog’s origin in the service settings. Leave `twikoo.lang` set to `'auto'` to match each edition, or choose a fixed language such as `'en'`. On multilingual sites, `'auto'` also localizes the comment box placeholder. Set `placeholder: null` in `twikoo` to use the dashboard text across editions. Single-language sites already use the dashboard text.

### Giscus

Enable GitHub Discussions, install the app and copy the repository, category and IDs from the [configuration page](https://giscus.app/).

### Waline

Set `waline.serverURL` to the server address without `/api`.

### Artalk

Set `artalk.server` to the server address and `artalk.site` to the site name in the dashboard. Keep the original site name when moving an existing comment section.

### Disqus

Enter the site shortname.

## Comment languages

The template sets `twikoo.lang`, `giscus.lang`, `waline.lang` and `artalk.locale` to `'auto'` to follow the page language. Updates preserve your existing settings. Set the Disqus language in its dashboard.

If you host the Artalk client yourself, use matching versions of `Artalk.mjs` and `Artalk.css`. The template uses 2.11.0. For Japanese or Traditional Chinese, copy `i18n/ja.mjs` or `i18n/zh-TW.mjs` into an `i18n/` folder next to `Artalk.mjs`. If a pack fails to load, Japanese falls back to English and Traditional Chinese to Simplified Chinese.

## Multiple providers

Keep your chosen services in `commentOrder`. Check an existing thread after changing permalinks. Never put an admin password or a private key in a client-side setting.

For example, to show Giscus first and use Waline for page views, configure both services and edit these two exports in `site/services.ts`.

```ts
export const commentOrder: CommentService[] = ['giscus', 'waline'];
export const viewCounter: Counter | 'auto' | 'none' = 'waline';
```

An empty `commentOrder` disables all providers. Turn off `demoComments` in `site/sections.ts` to hide local examples as well. For a single post, use `comment: false` in the frontmatter.

## Post views

Enable `apps.blog.post.showViews` in `site/config.yaml`. In `site/services.ts`, set `viewCounter` to `auto` to use the first available counter from Twikoo, Waline or Artalk. Choose a specific provider by name, or use `none` to hide the count.

Counts are skipped on localhost and for posts with passwords or comments disabled. Site-wide [analytics and feeds](analytics.md) are independent of this number.
