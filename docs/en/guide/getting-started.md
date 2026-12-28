---
title: 'Your first post'
description: 'Download a site, preview a draft and publish when you’re ready.'
order: 1
group: Getting started
---

## Start with the wizard

The [setup wizard](preview.md) lets you try your own Markdown before installing anything. Download the ZIP, unpack it and open the `awai/` directory in a terminal. Keep the hidden `.github/` directory if you plan to publish on GitHub Pages.

Install [Node.js](https://nodejs.org/) 24 (minimum 22.23.4), then run

```sh
npm ci
npm run dev:drafts
```

Open the local address printed in the terminal. Add `/__drafts/` to the site’s base path to see unpublished posts. The normal home page lists published posts only.

## Start with the repository

[Create a repository from the template](https://github.com/dsyfb437/awai/generate) or [download the release](https://github.com/dsyfb437/awai/archive/refs/tags/v1.7.2.zip). Run `npm ci` in the directory containing `package.json`. Run `npm run setup -- --language en` for an interactive setup in English, or change the matching keys in `site/config.yaml` by hand.

```yaml
site:
  preset: minimal
  name: The local train
  author: Sam
  site: https://example.org
  base: /
metadata:
  description: Notes from the slow line.
i18n:
  language: en
  locales: []
```

Use your real address before publishing. The `minimal` preset hides the example posts. If you have a ZIP from the wizard, skip this step.

## Write a draft

```sh
npm run new-post -- hello "First post"
npm run dev:drafts
```

Find the new file under `src/content/posts/`. Write a paragraph after the second `---`, save and check the draft page. Drafts are excluded from published pages, search and feeds. Anyone with access to the source repository can still read them.

## Publish

Change `draft: true` to `draft: false`. Stop the dev server with Ctrl+C, run `npm run doctor` and `npm run preview`, then check the home page, post and search. Follow the [deployment guide](deployment.md) when you are ready to put the site online.
