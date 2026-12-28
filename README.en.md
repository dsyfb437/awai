<h1 align="center">Awai <sub>あわい</sub></h1>

<p align="center">An Astro blog theme for writing in Markdown and MDX. Publish in English, Japanese, Simplified Chinese or Traditional Chinese.</p>

<p align="center">
  <a href="https://azusaaa.com/awai/en/"><strong>Live demo</strong></a> ·
  <a href="https://azusaaa.com/awai/en/guide/preview/">Setup wizard</a> ·
  <a href="https://azusaaa.com/awai/en/guide/">Guide</a> ·
  <a href="https://astro.build/themes/details/awai/">Astro Themes</a> ·
  <a href="https://github.com/dsyfb437/awai/generate">Use this template</a> ·
  <a href="./README.md" lang="zh-CN">简体中文</a>
</p>

<p align="center">
  <a href="https://github.com/dsyfb437/awai/releases/tag/v1.9.0"><img alt="Awai 1.9.0" src="https://img.shields.io/badge/Awai-1.9.0-186a85"></a>
  <a href="./package.json"><img alt="Astro 7" src="https://img.shields.io/badge/Astro-7-bc52ee"></a>
  <a href="./LICENSE.md"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-64748b"></a>
</p>

<a href="https://azusaaa.com/awai/en/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/preview/desktop-dark-en.webp">
    <img src="./docs/preview/desktop-en.webp" alt="Awai home page with a short introduction, selected posts and illustrated entries">
  </picture>
</a>

Try the [player and seagull](./docs/preview/widgets-en.webp) from the note in the [demo header](https://azusaaa.com/awai/en/). Play _Sunday_ and open a post to hear the track continue. Both features are off in the starter. [Set up audio, Live2D or Spine](./docs/en/guide/widgets.md).

[Mobile](./docs/preview/mobile-en.webp) · [Without covers](./docs/preview/plain-en.webp) · [Dark mode](./docs/preview/desktop-dark-en.webp) · [Short essay](./docs/preview/sea-post-en.webp) · [Technical post](./docs/preview/article-en.webp) · [Layout picker](./docs/preview/layouts-en.webp)

Open with the latest posts or [add a short introduction and a few favorites](./docs/en/guide/site-and-navigation.md#a-short-introduction). The demo groups its writing tutorials into [one series](https://azusaaa.com/awai/en/series/writing/). At the end of a post you can see which other posts link to it.

[Page two of the demo](https://azusaaa.com/awai/en/2/) shows posts without covers. If you use a random image service, you can [build responsive covers](./docs/en/guide/writing.md#covers) and serve them from your own site.

[Try three sample posts](https://azusaaa.com/awai/en/guide/preview/#try-sample) or [open the setup wizard](https://azusaaa.com/awai/en/guide/preview/), drop in a few Markdown files and images, then try different widths, fonts and colors. Files stay in your browser.

[![Awai setup wizard with a live homepage preview](./docs/preview/trial-en.webp)](https://azusaaa.com/awai/en/guide/preview/#try-sample)

Choose **Site** to enter a title, author, avatar and navigation links. Click **Get blog** to review the files and **Download ZIP** to save a ZIP. Extract it, open the `awai` directory and run `npm ci`, then `npm run dev` using Node.js 24. Selected posts start as drafts unless you opt in to publishing them. Use `npm run dev:drafts` to preview drafts. Anyone with access to a public repository can read draft source files.

[Site settings](./docs/preview/settings-en.webp) · [Mobile reading preview](./docs/preview/measure-en.webp) · [Search](./docs/preview/search-en.webp) · [Leave feedback](https://azusaaa.com/awai/en/guestbook/)

To apply only the appearance to an existing site, click **Save style**, save `awai-style.yaml` next to `package.json` and run `npm run setup -- --appearance awai-style.yaml`. Review the changes before confirming. Restart the dev server to see your new layout.

## Quick start

Skip the following setup steps if the wizard already generated your blog.

[Use this template](https://github.com/dsyfb437/awai/generate) and clone your repository, or download and unzip the [Awai 1.9.0 source](https://github.com/dsyfb437/awai/archive/refs/tags/v1.9.0.zip). We recommend Node.js 24. The minimum version is 22.23.4. Open the directory containing `package.json` and run `npm ci`.

To see the demo, run `npm run dev` and open the URL printed in the terminal. Stop the server with Ctrl+C before changing presets.

Run `npm run setup -- --language en` to set up an English blog. You can also edit the matching keys in [site/config.yaml](./site/config.yaml). Keep the other settings in place.

```yaml
site:
  name: My journal
  author: Alex
  preset: minimal
  sections: [about, projects]
i18n:
  language: en
```

The `minimal` preset hides the sample posts, projects and updates. Run `npm run dev:drafts` to read drafts created with `npm run new-post`. To publish a post straight away, create `src/content/posts/hello.md` with the following contents.

```markdown
---
title: My first post
published: 2026-12-15
---

I finally have a place to write.
```

Run `npm run dev` and open your post from the home page. For a private preview, use `npm run new-post -- notes "Notes"` and `npm run dev:drafts`. Set `draft: false` when the post is ready. Keep unpublished files out of public repositories.

## Publish a translation

Try switching between [the English essay](https://azusaaa.com/awai/en/posts/by-the-sea/) and [the Chinese original](https://azusaaa.com/awai/posts/by-the-sea/) using the language link in the header.

For a single language, set `i18n.language` and leave `i18n.locales` empty. For a second language, [add a translation](./docs/en/guide/languages.md). Existing post URLs stay the same.

## Customize your blog

Keep custom code in `site/extensions/`. Add `style.css` for site-wide styles, `Footer.astro` above the footer or `AfterPost.astro` below the article body. The updater preserves this folder.

For interactions, export a default function from `client.js` or `post.js`. Awai calls it on each page visit and runs the cleanup function you return when you leave. The article script and component skip password-protected posts. TypeScript entry points work too. [Custom components and scripts](./docs/en/guide/customization.md)

| To change                                                        | Edit                                       |
| ---------------------------------------------------------------- | ------------------------------------------ |
| Site name, domain, enabled pages, language, fonts and pagination | [site/config.yaml](./site/config.yaml)     |
| Navigation and footer links                                      | [site/navigation.ts](./site/navigation.ts) |
| Music player, timed lyrics and companions                        | [site/widgets.ts](./site/widgets.ts)       |
| Link colors and reading width                                    | [site/site.css](./site/site.css)           |
| Content of optional pages                                        | [site/sections.ts](./site/sections.ts)     |
| Comment providers, analytics and cover services                  | [site/services.ts](./site/services.ts)     |

Browse the [writing examples](https://azusaaa.com/awai/en/posts/markdown-extensions/), [try section search](https://azusaaa.com/awai/en/search/?q=MDX) or look up a setting in the [configuration reference](https://azusaaa.com/awai/en/guide/reference/).

Moving from Hexo, Firefly or Fuwari? Run `npm run migrate -- --from hexo --source ../old-blog` with your source type and directory. This prints a read-only plan. [Migration guide](./docs/en/guide/migration.md)

## Deployment

Run `npm run doctor` to build the site and check configuration keys, duplicate slugs, generated post URLs, local links, anchors and images. It works without contacting link targets. The production check also rejects placeholder domains and localhost.

Set `site.timeZone` in `site/config.yaml` for dated permalinks, archive entries and timestamps. Omit this field to use UTC. A calendar date like `2026-01-01` stays on that day. Before switching time zones, compare your old and new sitemaps. List separately deployed paths on the same domain in `site.hostedPaths`, for example `['/wiki/']`.

For **GitHub Pages**, select **GitHub Actions** in **Settings → Pages**, then push to `main` or run **Deploy to GitHub Pages** from the Actions tab. The workflow uses the site's Pages URL and base path.

For [Cloudflare Pages](./docs/en/guide/deployment.md#cloudflare-pages-and-vercel), [Vercel](./docs/en/guide/deployment.md#cloudflare-pages-and-vercel) or another static host, set your origin and base path in `site/config.yaml`, run `npm run doctor -- --production`, and publish `dist/`. Use `npm run preview` to check the production build locally.

[Guide](./docs/en/guide.md) · [FAQ](./docs/en/guide/faq.md) · [Changelog](./CHANGELOG.md) · [Report a problem](https://github.com/dsyfb437/awai/issues/new/choose)

## Credits and license

Awai builds on the layouts, navigation and build integration in [AstroWind](https://github.com/arthelokyo/astrowind). Its callouts, full-text feeds, parts of the comment system, activity feed and Bangumi pages draw on [Firefly](https://github.com/CuteLeaf/Firefly), which is based on [Fuwari](https://github.com/saicaca/fuwari). Thank you to their authors and contributors.

[Pagefind](https://pagefind.app/) powers search, [Expressive Code](https://expressive-code.com/) renders code blocks, and [PhotoSwipe](https://photoswipe.com/) opens images at full size. Diagrams use [Merman](https://github.com/Latias94/merman), [@p10node/plantuml](https://www.npmjs.com/package/@p10node/plantuml) and [Panzoom](https://github.com/timmywil/panzoom).

The theme is [MIT-licensed](./LICENSE.md). [Third-party notices](./licenses/) · [Demo asset credits](./docs/assets.md)
