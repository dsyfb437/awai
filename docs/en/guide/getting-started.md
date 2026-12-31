---
title: Installation and your first post
description: Install Awai, write a post and try section search.
order: 1
group: Getting started
---

Each post is a Markdown or MDX file under `src/content/posts/`.

If you already have `awai-blog.zip`, [start with the wizard download](#start-with-the-wizard).

## Installation

Awai requires [Node.js](https://nodejs.org/) 22.23.4 or later. We recommend Node.js 24.

[Create a repository from the template](https://github.com/dsyfb437/awai/generate) and clone it, or [download the source](https://github.com/dsyfb437/awai/archive/refs/heads/main.zip) and unzip it. In the directory containing `package.json`, run the following commands.

```sh
npm ci
npm run setup -- --language en
```

The setup command asks for a site name, author, description, URL and optional pages. Leave the URL blank for local development or GitHub Pages. Enter `y` to save the settings to [`site/config.yaml`](site-and-navigation.md).

```sh
npm run dev
```

Open the address printed by the dev server. The home page has no posts yet. Setup switches `site.preset` from `demo` to `minimal`, so the files in `src/content/posts/examples/` stay on disk but disappear from the blog.

## Write your first post

Create `bus.md` in `src/content/posts/`.

```markdown title="src/content/posts/bus.md"
---
title: The bus home
published: 2026-12-30
---

I waited half an hour at the south gate before I noticed a note taped to the back of the sign.

## The last bus

The 10:30 pm bus now leaves from the library.
```

Save the file. **The bus home** now appears on the home page. Its default URL, `/posts/bus/`, comes from the filename, so you can change the title without breaking the link.

Only `title` and `published` are required. The home page uses the first paragraph as the summary. Open the post and look for **The last bus** in the table of contents. It comes from the `##` heading.

## Publish

Press `Ctrl+C` to stop the dev server. The `doctor` command builds the site and checks links and assets. Use `preview` to view that build locally.

```sh
npm run doctor
npm run preview
```

Awai builds the search index along with the static site. Open the preview URL, search for **library** and select **The last bus** to jump straight to the section.

To publish on [GitHub Pages](deployment.md#github-pages), choose **GitHub Actions** under **Settings → Pages** in your repository and push the source to `main`. For [other static hosts](deployment.md), the output directory is `dist/`.

For covers, tags and series, see [Writing in Markdown](writing.md).

## Write a draft

To keep a post out of the build, add `draft: true` to its frontmatter. You can also create a draft from the command line.

```sh
npm run new-post -- hello "First post"
npm run dev:drafts
```

The first command creates `src/content/posts/hello.md` with today’s date and `draft: true`. The second prints a preview URL ending in `/__drafts/`. Set `draft` to `false` when the post is ready.

Drafts stay out of the published site, search and feeds. Files in a public repository are still readable, and everything in `public/` is copied to the published site.

## Start with the wizard

Unzip the [wizard](preview.md) download and run `npm ci` in `awai/`. The ZIP includes your settings, so skip `npm run setup`.

`START.md` lists the files you imported. Use `npm run dev:drafts` for drafts or `npm run dev` for published posts. If you started with an empty blog, run `npm run dev` and [create bus.md](#write-your-first-post).
