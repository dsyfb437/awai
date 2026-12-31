---
title: Analytics and feeds
description: Umami, RSS, Atom and share posters.
order: 13
group: Features
---

## Counts and analytics

Article [view counts](services.md#post-views) come from your comment provider. Umami tracks visits across the site.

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

On [Categories](https://awai-demo.vercel.app/en/categories/) or [Tags](https://awai-demo.vercel.app/en/tags/), open the feed icon next to a name and copy the RSS or Atom URL. The links are specific to a language and a topic. They change when a topic is renamed. Only public posts appear in these feeds. A topic with no public posts has no feed. Disabling a category or tag index removes its feeds. To keep both indexes and only the site-wide feeds, set `apps.blog.feed.topics` to `false`.

The feeds are `rss.xml` and `atom.xml` under each edition. Set `apps.blog.feed.contentMode` to `summary` for excerpts, or `full` for full posts. Open both files on the deployed site and check an article link and its image.
