---
title: About page
description: Bio, profile cards, timeline and site statistics.
order: 15
group: Pages
---

Add `about` to [`site.sections`](pages.md). Edit `profile` in `site/sections.ts`.

## Profile

Use `introduction` for the first paragraph and `contactEmail` for the email link. Add milestones to `profile.timeline` as objects with `date` and `text`. Use `showStats` for the post and word counts, and `founded` for the start date in `YYYY-MM-DD` format.

To include a bio between the introduction and the profile cards, create `src/content/spec/about.md`.

## Profile cards

Save a card as `public/media/profile.webp` and add an item to `profile.cards`.

```ts
{ title: 'GitHub', href: 'https://github.com/your-name', image: 'media/profile.webp' }
```

An optional `live` URL replaces the local picture when the remote image loads. An empty array hides the cards.

The browser calculates the age of the site from `founded` and `timezone`. Post and word counts come from `/api/site-stats.json`, which updates with each build.
