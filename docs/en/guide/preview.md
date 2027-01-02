---
title: Setup wizard
description: Preview your Markdown and images, then download the site.
order: 5
group: Getting started
tool: preview
---

## Set up the home page

Open the [setup wizard](https://awai-demo.vercel.app/en/setup/) and enter a site name under **Site**. On a phone, tap **Preview** to hide the controls and **Settings** to bring them back.

- **Posts first** starts with the list. To match the demo, choose **Bio and shoreline illustration** under **Above the posts**.
- **Half** shows your profile and the start of the first post.
- **Full** fills the screen with your profile. The arrow takes you to the posts.

For a half or full header, choose **Seaside**, **Town**, **Plain** or **Custom image**. One image works in both color modes. Choose **Add dark image** to use a different one in dark mode. Switch to the mobile preview to check the crop.

Choose a JPG, PNG, WebP or AVIF up to 12 MB. The wizard resizes each background locally to fit within 2560 pixels on its longest side and saves it in `public/images/`. After downloading, change the image in [`site/home.md`](site-and-navigation.md#profile-header).

Leave the author blank to show the site name. The wizard crops your avatar to a square up to 192 pixels wide.

![A half-height profile above the first post](../../preview/settings-en.webp)

## Bring a post

Drop your Markdown files and images into the preview or choose **Import posts** (**Import** on mobile) to replace the three samples. Your settings stay in place.

Under **Style**, pick a preset and adjust the covers, font and colors. Open a post to try a different column width, text size or line height. Changing the layout or cover position brings the list back into view.

![Moving the covers to the left under Style](../../preview/trial-en.webp)

Choose [pages](pages.md) under **Pages** in the order you want them to appear after Posts and Archive. If you choose more than three, they share a menu. Switching presets keeps the pages and header you picked.

The preview supports math, syntax highlighting and callouts such as `> [!TIP]`. It skips remote images and never runs HTML or MDX components. Check diagrams and code folding in a local build. For an existing blog, use the [migration report](migration.md) to review old URLs.

## Download a site

1. Choose **Get blog**. Leave the address blank for GitHub Pages or a local preview. For other hosts, enter the full address, including any subdirectory.
2. Select the posts to keep and attach any missing images, or leave the list unchecked to start with an empty blog. The summary shows the source version. A layout marked `main` uses the main branch.
3. Choose **Download ZIP**. Unzip `awai-blog.zip` and follow `awai/START.md` to [preview your first post](getting-started.md#start-with-the-wizard).

Selected posts start as drafts. To put them on the home page, check **Publish selected posts, except drafts**. Files marked `draft: true` stay drafts either way. Anyone with access to the repository can read their source.

The wizard saves your choices in `site/config.yaml`. The `minimal` preset keeps the sample posts out of the published blog. When [deploying to GitHub Pages](deployment.md#github-pages), include the hidden `.github/` folder.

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

Already have an Awai blog? Under **Style**, choose **Save style only**, place `awai-style.yaml` next to `package.json` and run

```sh
npm run setup -- --appearance awai-style.yaml --dry-run
npm run setup -- --appearance awai-style.yaml
```

The first command lists the changes. The second asks before saving them. Restart the dev server to see the new layout. The file contains only appearance settings.
