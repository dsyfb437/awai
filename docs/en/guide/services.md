---
title: 'Comments and feeds'
description: 'Connect your own services and check the public URLs.'
order: 8
group: Your site
---

## Pick a comment service

Open `site/services.ts`. The live demo’s guestbook accepts public comments. Its service address is injected on the official deployment only. A fresh copy of the demo stores sample messages in the current browser.

- **Twikoo**. Set `twikoo.envId` to your service endpoint or environment ID. Allow the blog’s origin in the service settings. Leave `twikoo.lang` set to `'auto'` to match each edition, or choose a fixed language such as `'en'`. On multilingual sites, `'auto'` also localizes the comment box placeholder. Set `placeholder: null` in `twikoo` to use the dashboard text across editions. Single-language sites already use the dashboard text.
- **Giscus**. Enable GitHub Discussions, install the app and copy the repository, category and IDs from the [configuration page](https://giscus.app/).
- **Waline** and **Artalk**. Supply the URL of a public server you control. Match the site name and language to that server.
- **Disqus**. Enter the site shortname.

Keep your chosen services in `commentOrder`. Check an existing thread after changing permalinks. Widget languages belong to the providers. Never put an admin password or a private key in a client-side setting.

## Counts and analytics

`viewCounter` can use a configured counter or be set to `none`. If you use Umami, supply your script URL and website ID in `site/services.ts` and check a page view on the real domain. Local previews are a poor way to measure public traffic.

Add `excludeSearch: true` to `umami` to record `/search/?q=astro` as `/search/` and keep only the origin of external referrers. To keep campaign tags, also set `keepCampaigns: true`. This preserves `utm_source`, `utm_medium`, `utm_campaign` and `utm_content`. Add `doNotTrack: true` to skip browsers that have Do Not Track enabled.

If your Umami dashboard supports performance and error reports, set `performance: true`, `errors: true`, or both. Both options are off by default. Performance metrics are sent on navigation or when you leave the page. Errors include the exception type and locations in bundled scripts. Awai omits raw messages that might contain input. Session replay is a separate setting.

## Subscriptions

On [Categories](https://azusaaa.com/awai/en/categories/) or [Tags](https://azusaaa.com/awai/en/tags/), open the feed icon next to a name and copy the RSS or Atom URL. The links are specific to a language and a topic. They change when a topic is renamed. Only public posts appear in these feeds. A topic with no public posts has no feed. Disabling a category or tag index removes its feeds. To keep both indexes and only the site-wide feeds, set `apps.blog.feed.topics` to `false`.

The feeds are `rss.xml` and `atom.xml` under each edition. Set `apps.blog.feed.contentMode` to `summary` for excerpts, or `full` for full posts. Open both files on the deployed site and check an article link and its image.
