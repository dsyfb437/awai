---
title: Comments, analytics and feeds
description: Comment providers, page views, Umami, sharing and feeds.
order: 5
group: Configuration
---

## Pick a comment service

Open `site/services.ts`. The live demo’s guestbook accepts public comments. Its service address is injected on the official deployment only. A fresh copy of the demo stores sample messages in the current browser.

- **Twikoo**. Set `twikoo.envId` to your service endpoint or environment ID. Allow the blog’s origin in the service settings. Leave `twikoo.lang` set to `'auto'` to match each edition, or choose a fixed language such as `'en'`. On multilingual sites, `'auto'` also localizes the comment box placeholder. Set `placeholder: null` in `twikoo` to use the dashboard text across editions. Single-language sites already use the dashboard text.
- **Giscus**. Enable GitHub Discussions, install the app and copy the repository, category and IDs from the [configuration page](https://giscus.app/).
- **Waline**. Set `waline.serverURL` to the server address without `/api`.
- **Artalk**. Set `artalk.server` to the server address and `artalk.site` to the site name in the dashboard. Keep the original site name when moving an existing comment section.
- **Disqus**. Enter the site shortname.

The template sets `twikoo.lang`, `giscus.lang`, `waline.lang` and `artalk.locale` to `'auto'` to follow the page language. Updates preserve your existing settings. Set the Disqus language in its dashboard.

If you host the Artalk client yourself, use matching versions of `Artalk.mjs` and `Artalk.css`. The template uses 2.11.0. For Japanese or Traditional Chinese, copy `i18n/ja.mjs` or `i18n/zh-TW.mjs` into an `i18n/` folder next to `Artalk.mjs`. If a pack fails to load, Japanese falls back to English and Traditional Chinese to Simplified Chinese.

Keep your chosen services in `commentOrder`. Check an existing thread after changing permalinks. Never put an admin password or a private key in a client-side setting.

For example, to show Giscus first and use Waline for page views, configure both services and edit these two exports in `site/services.ts`.

```ts
export const commentOrder: CommentService[] = ['giscus', 'waline'];
export const viewCounter: Counter | 'auto' | 'none' = 'waline';
```

An empty `commentOrder` disables all providers. Turn off `demoComments` in `site/sections.ts` to hide local examples as well. For a single post, use `comment: false` in the frontmatter.

## Counts and analytics

Enable `apps.blog.post.showViews` in `site/config.yaml`. In `site/services.ts`, set `viewCounter` to `auto` to use the first available counter from Twikoo, Waline or Artalk. Choose a specific provider by name, or use `none` to hide the count.

For Umami, copy the source URL and website ID from your tracking script. Replace the sample values below in `site/services.ts`.

```ts
export const umami = {
  enabled: true,
  scriptUrl: 'https://stats.example.org/script.js',
  websiteId: 'your-website-id',
};
```

Check a page view on the configured public domain.

Add `excludeSearch: true` to `umami` to record `/search/?q=astro` as `/search/` and keep only the origin of external referrers. To keep campaign tags, also set `keepCampaigns: true`. This preserves `utm_source`, `utm_medium`, `utm_campaign` and `utm_content`. Add `doNotTrack: true` to skip browsers that have Do Not Track enabled.

If your Umami dashboard supports performance and error reports, set `performance: true`, `errors: true`, or both. Both options are off by default. Performance metrics are sent on navigation or when you leave the page. Errors include the exception type and locations in bundled scripts. Awai omits raw messages that might contain input. Session replay is a separate setting.

## Share posters

Enable both `apps.blog.post.showShare` and `apps.blog.post.sharePoster` in `site/config.yaml`. Open a published post and choose the poster option below the article. The browser generates a 1080 × 1440 PNG with a QR code pointing to the article. Drafts and password-protected posts skip this step.

## Subscriptions

On [Categories](https://azusaaa.com/awai/en/categories/) or [Tags](https://azusaaa.com/awai/en/tags/), open the feed icon next to a name and copy the RSS or Atom URL. The links are specific to a language and a topic. They change when a topic is renamed. Only public posts appear in these feeds. A topic with no public posts has no feed. Disabling a category or tag index removes its feeds. To keep both indexes and only the site-wide feeds, set `apps.blog.feed.topics` to `false`.

The feeds are `rss.xml` and `atom.xml` under each edition. Set `apps.blog.feed.contentMode` to `summary` for excerpts, or `full` for full posts. Open both files on the deployed site and check an article link and its image.
