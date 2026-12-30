---
title: 'Your first post'
description: 'Start from a ZIP or a template, preview a draft and publish it.'
order: 1
group: Getting started
---

Use [Node.js 24](https://nodejs.org/). Start with either the [wizard ZIP](#start-with-the-wizard) or the [repository](#start-with-the-repository). Run the commands in the folder containing `package.json`.

## Start with the wizard

Unzip `awai-blog.zip` from the [setup wizard](preview.md). Inside `awai/`, run `npm ci`. You can skip the repository setup below.

- **Empty blog** — [Write a draft](#write-a-draft).
- **Imported drafts** — Run `npm run dev:drafts` and open the address ending in `/__drafts/`. Edit the `index.md` indicated in `START.md`, then [publish](#publish).
- **Already marked posts for publication?** Run `npm run dev` to view them on the home page.

## Start with the repository

[Create a repository from the template](https://github.com/dsyfb437/awai/generate) and clone it, or [download the source](https://github.com/dsyfb437/awai/archive/refs/heads/main.zip) and unzip it.

```sh
npm ci
npm run setup -- --language en
```

Choose a name. You can leave the URL blank for local previews or GitHub Pages. To keep just the posts and archive, enter `0` when asked about pages. Type `y` to save.

The setup command updates `site/config.yaml` and saves the old file in `.astro/setup/`. Your home page starts empty. The `minimal` preset hides the example posts.

## Write a draft

```sh
npm run new-post -- hello "First post"
npm run dev:drafts
```

If you already created `hello.md`, run just the second command. Open the address ending in `/__drafts/` and select **First post**. In `src/content/posts/hello.md`, write a paragraph below the second `---`. Save the file and check the preview.

Drafts stay out of the published site, search and feeds. Anyone with access to your repository can still read the source files, including drafts.

## Publish

Change `draft: true` to `draft: false` in the post. Press Ctrl+C to stop the draft server.

```sh
npm run doctor
npm run preview
```

Open the preview URL. Follow the link to your post from the home page, then search for a sentence from it. The site is still local. [Choose where to publish it](deployment.md).

To add a cover, tags or a series, see [Writing posts](writing.md).
