---
title: 'Setup wizard'
description: 'Try the layout with your own Markdown and download a starter site.'
order: 10
tool: preview
---

## Bring a post

Open the [setup wizard](https://azusaaa.com/awai/en/guide/preview/). Choose one or more Markdown files and select their local pictures separately. The preview runs in your browser. MDX can be inspected without running its components. Plain Markdown is supported for export. Use the [migration tools](migration.md) for raw HTML, password-protected posts, custom fields and existing URL structures.

![Trying a layout with three example posts](../../preview/trial-en.webp)

## Download a site

Open **Site** to choose a name, language and pages. Click **Get blog** to review the posts and check for missing images. Imported posts start as drafts. Only mark the ones you want to publish. Click **Download ZIP** and extract the archive. Include the hidden `.github/` folder when pushing to GitHub.

```sh
npm ci
npm run dev:drafts
```

The wizard writes your choices to `site/config.yaml`. Preview ordinary posts with `npm run dev`. Read [Your first post](getting-started.md) and [Deploy the blog](deployment.md) before going live.

![Choosing a language and pages](../../preview/settings-en.webp)

The wizard creates a single-language blog. Add [a second language](languages.md) after unpacking. The import keeps `lang` and `translationKey` on individual posts.

## Compare styles

Choose `list`, `grid` or `columns`. The callout styles are `github`, `obsidian`, `vitepress` and `docusaurus`. Your choices here affect the preview only until you export them.
