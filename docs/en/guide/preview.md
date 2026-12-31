---
title: Setup wizard
description: Preview your Markdown and images, then download the site.
order: 5
group: Getting started
tool: preview
---

## Bring a post

The [setup wizard](https://awai-demo.vercel.app/en/setup/) opens with three sample posts. Try a layout, then drop in your Markdown files and images or choose **Import posts** (**Import** on mobile). Your layout stays in place.

Your files stay in the browser. You can preview MDX without running its components. Only plain Markdown can be exported. For an existing blog, use the [migration report](migration.md) to check old URLs and files that need manual review.

Start with **Journal** for a list with covers on the right. **Technical** hides covers, sets the reading width to `48rem` and adds Projects. **Portfolio** uses a grid, opens with an introduction and includes Projects, Gallery and About. Once you change the pages or the introduction manually, changing presets keeps that choice.

Open **Site** and check **Show author and bio on home** to write a [`site/home.md` file](site-and-navigation.md#a-short-introduction) into the ZIP. Check **Add the shoreline illustration** to preview the demo’s seascape. This option uses the `main` branch for your ZIP. Leave it off to use the stable release.

The preview renders inline and display math, highlights common code languages and recognizes callouts such as `> [!TIP]`. Unsupported snippets stay as plain text. External pictures are not fetched. Check diagrams, custom components and code folding in a local build.

![Trying a layout with three example posts](../../preview/trial-en.webp)

A link from a published post can open the reader directly. Change the font, color or line height while reading. Changing the layout or cover position takes you back to the list. Only the posts you select are imported into the generated blog.

## Download a site

1. Under **Site**, choose a name, language and pages.
2. Click **Get blog**. Select the posts to keep, or leave them unchecked to start with an empty blog. Attach any missing images.
3. Choose **Download ZIP**. Unzip `awai-blog.zip` and follow `awai/START.md` to [preview your first post](getting-started.md#start-with-the-wizard).

Selected posts start as drafts. To put them on the home page, check **Publish selected posts, except drafts**. Files marked `draft: true` stay drafts either way. Anyone with access to the repository can read their source.

The wizard saves your choices in `site/config.yaml`. The `minimal` preset keeps the sample posts out of the published blog. When [deploying to GitHub Pages](deployment.md#github-pages), include the hidden `.github/` folder.

![Choosing a language and pages](../../preview/settings-en.webp)

The wizard creates a single-language blog. Add [a second language](languages.md) after unpacking. The import keeps `lang` and `translationKey` on individual posts.

## Files and images

Drop in up to 20 posts (1 MB each) and 40 images, up to 32 MB combined. Use JPG, PNG, WebP, AVIF or GIF. Select the local images referenced by each post. The wizard matches them by filename. Rename any different images that share a name before adding them.

Each selected Markdown file becomes `src/content/posts/<slug>/index.md`. The wizard keeps the title, date, summary, tags, category, language and cover. If the filename can serve as the slug, Awai keeps it. Check `START.md` for the exact paths.

## Link to a sample

Open the [sample list](https://awai-demo.vercel.app/en/setup/#try-sample) or go straight to [“Which side faces the sea?”](https://awai-demo.vercel.app/en/setup/?post=by-the-sea#try-sample).

If you enable the guide on your own blog, the wizard stays at `guide/preview/`. Add `#start` to show the instructions first.

To open your own public post, put `sample.json` under `public/`. Only include material you intend to publish. The image map is optional. Use paths on the same origin.

```json
{
  "markdown": "# At the station\n\n![Platform](platform.jpg)",
  "images": { "platform.jpg": "/media/platform.webp" }
}
```

Set `AWAI_TRY_ARTICLE=/sample.json` in the build environment. For the included GitHub Pages workflow, add `AWAI_TRY_ARTICLE` with the value `/sample.json` under Settings → Secrets and variables → Actions → Variables in your repository. Include your base path if needed, for example `/notes/sample.json`. Rebuild and link to `guide/preview/#try-article`. Only the configured file can be opened this way. The URL cannot specify another document.

## Compare styles

Already have an Awai blog? Choose **Save style**, place `awai-style.yaml` next to `package.json` and run

```sh
npm run setup -- --appearance awai-style.yaml --dry-run
npm run setup -- --appearance awai-style.yaml
```

The first command lists the changes. The second asks before saving them. Restart the dev server to see the new layout. The file contains only appearance settings.
