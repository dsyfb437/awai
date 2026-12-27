---
title: 'Customizing the theme'
description: 'Where to keep your own styles and components.'
order: 8.5
group: Your site
---

## Small changes

Keep site-specific CSS in `site/site.css`. Check both color schemes, narrow screens and keyboard focus. If the setting exists in the [reference](reference.md), start there.

## Home page

For text and links, start with [the Markdown introduction](site-and-navigation.md#a-short-introduction). To add a custom element, create `site/extensions/Home.astro`. It renders once on the first page, below the optional introduction and above the posts. Read `Astro.props.language` to choose text for each edition.

```astro
---
const { language } = Astro.props;
---

<p lang={language}>{language === 'en' ? 'Reading lately' : '最近在读'} · Kafka on the Shore</p>
```

## Components and scripts

Use `site/extensions/Footer.astro` for a footer addition and `site/extensions/AfterPost.astro` for content below a post. Check the example modules under `site/extensions/` before attaching a listener. Going from one article to another can replace the body without a full reload.

## Before updating

Save a copy of your content, configuration, public files and custom code. Keep theme changes separate from your writing. Compare the old site and the new one locally, including a draft, an existing URL and a page with custom scripts.
