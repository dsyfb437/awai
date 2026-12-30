---
title: 'Setup wizard'
description: 'Try the layout with your own Markdown and download a starter site.'
order: 10
tool: preview
---

## Bring a post

The [setup wizard](https://azusaaa.com/awai/en/guide/preview/) opens with three sample posts. Try a layout, then drop in your Markdown files and images or choose **Import posts** (**Import** on mobile). Your layout stays in place.

The preview runs in your browser. You can preview MDX without running its components and export plain Markdown. Use the [migration tools](migration.md) for raw HTML, password-protected posts, custom fields and existing URL structures.

Start with **Journal** for a list with covers on the right. **Technical** hides covers, sets the reading width to `48rem` and adds Projects. **Portfolio** uses a grid, opens with an introduction and includes Projects, Gallery and About. Once you change the pages or the introduction manually, changing presets keeps that choice.

Open **Site** and check **Show author and bio on home** to write a [`site/home.md` file](site-and-navigation.md#a-short-introduction) into the ZIP. You can add selected posts and links there later.

The preview renders inline and display math, highlights common code languages and recognizes callouts such as `> [!TIP]`. Unsupported snippets stay as plain text. External pictures are not fetched. Check diagrams, custom components and code folding in a local build.

![Trying a layout with three example posts](../../preview/trial-en.webp)

A link from a published post can open the reader directly. Change the font, color or line height while reading. Changing the layout or cover position takes you back to the list. Only the posts you select are imported into the generated blog.

## Download a site

Open **Site** to choose a name, language and pages. Click **Get blog** to review the posts and check for missing images. Imported posts start as drafts. Only mark the ones you want to publish. Click **Download ZIP** and extract the archive. Include the hidden `.github/` folder when pushing to GitHub.

```sh
npm ci
npm run dev:drafts
```

The wizard writes your choices to `site/config.yaml`. The ZIP keeps the `examples` folders so you can switch back to the demo. Your new site uses the `minimal` preset, which excludes the samples from the published blog.

Preview ordinary posts with `npm run dev`. Read [Your first post](getting-started.md) and [Deploy the blog](deployment.md) before going live.

![Choosing a language and pages](../../preview/settings-en.webp)

The wizard creates a single-language blog. Add [a second language](languages.md) after unpacking. The import keeps `lang` and `translationKey` on individual posts.

## Link to a sample

The wizard opens the samples by default. Links ending in `#try-sample` still work. To link to the instructions without opening the preview, use `guide/preview/#start`. To open one public post instead, put a file such as `sample.json` under `public/`. Include only material you intend to publish. The image map is optional. Use paths on the same origin.

```json
{
  "markdown": "# 海边\n\n![站台](platform.jpg)",
  "images": { "platform.jpg": "/media/platform.webp" }
}
```

Set `AWAI_TRY_ARTICLE=/sample.json` in the build environment. For the included GitHub Pages workflow, add `AWAI_TRY_ARTICLE` with the value `/sample.json` under Settings → Secrets and variables → Actions → Variables in your repository. Include your base path if needed, for example `/notes/sample.json`. Rebuild and link to `guide/preview/#try-article`. Only the configured file can be opened this way. The URL cannot specify another document.

## Compare styles

Choose `list`, `grid` or `columns`. The callout styles are `github`, `obsidian`, `vitepress` and `docusaurus`. Your choices here affect the preview only until you export them.
