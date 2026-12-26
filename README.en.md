<h1 align="center">Awai <sub>あわい</sub></h1>

<p align="center">An Astro blog theme based on AstroWind, with Chinese and English interfaces. Write in Markdown or MDX and publish to any static host.</p>

<p align="center">
  <a href="https://azusaaa.com/awai/"><strong>Live demo</strong></a> ·
  <a href="https://azusaaa.com/awai/guide/preview/">Setup wizard</a> ·
  <a href="https://azusaaa.com/awai/guide/">Guide (中文)</a> ·
  <a href="https://astro.build/themes/details/awai/">Astro Themes</a> ·
  <a href="https://github.com/dsyfb437/awai/generate">Use this template</a> ·
  <a href="./README.md" lang="zh-CN">简体中文</a>
</p>

<p align="center">
  <a href="https://github.com/dsyfb437/awai/releases/tag/v1.4.0"><img alt="Awai 1.4.0" src="https://img.shields.io/badge/Awai-1.4.0-186a85"></a>
  <a href="./package.json"><img alt="Astro 7" src="https://img.shields.io/badge/Astro-7-bc52ee"></a>
  <a href="./LICENSE.md"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-64748b"></a>
</p>

<a href="https://azusaaa.com/awai/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/preview/desktop-dark.webp">
    <img src="./docs/preview/desktop.webp" alt="Awai demo with three seaside illustrations to the right of the post titles and excerpts">
  </picture>
</a>

[Mobile](./docs/preview/mobile.webp) · [Without covers](./docs/preview/plain.webp) · [Dark mode](./docs/preview/desktop-dark.webp) · [Short essay](./docs/preview/sea-post.webp) · [Technical post](./docs/preview/article.webp) · [Layout picker](./docs/preview/layouts.webp)

[Page two of the demo](https://azusaaa.com/awai/2/) shows posts without covers. To see your own posts, [open the setup wizard](https://azusaaa.com/awai/guide/preview/), drop in a few Markdown files and images, then try different widths, fonts and colors. The wizard uses Chinese labels. Files stay in your browser.

[![Awai setup wizard with a live homepage preview](./docs/preview/trial.webp)](https://azusaaa.com/awai/guide/preview/)

Choose **站点** to enter a title, author, avatar and navigation links. Click **下载博客** to review the files and **下载源码包** to save a ZIP. Extract it, open the `awai` directory and run `npm ci`, then `npm run dev` using Node.js 24. Selected posts start as drafts unless you opt in to publishing them. Use `npm run dev:drafts` to preview drafts. Anyone with access to a public repository can read draft source files.

[Site settings](./docs/preview/settings.webp) · [Mobile reading preview](./docs/preview/measure.webp) · [Search](./docs/preview/search.webp) · [Leave feedback](https://azusaaa.com/awai/guestbook/)

To apply only the appearance to an existing site, click **下载外观**, save `awai-style.yaml` next to `package.json` and run `npm run setup -- --appearance awai-style.yaml`. Review the changes before confirming. Restart the dev server to see your new layout.

## Quick start

Skip the following setup steps if the wizard already generated your blog.

[Use this template](https://github.com/dsyfb437/awai/generate) and clone your repository, or download and unzip the [Awai 1.4.0 source](https://github.com/dsyfb437/awai/archive/refs/tags/v1.4.0.zip). We recommend Node.js 24. The minimum version is 22.22.3. Open the directory containing `package.json` and run `npm ci`.

To see the demo, run `npm run dev` and open the URL printed in the terminal. Stop the server with Ctrl+C before changing presets.

For a new blog, edit the matching keys in [site/config.yaml](./site/config.yaml). Keep the other settings in place. You can also run `npm run setup` to choose a name, URL and optional pages. The wizard prompts in Chinese.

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

## Customize your blog

Keep custom code in `site/extensions/`. Add `style.css` for site-wide styles, `Footer.astro` above the footer or `AfterPost.astro` below the article body. The updater preserves this folder.

For interactions, export a default function from `client.js` or `post.js`. Awai calls it on each page visit and runs the cleanup function you return when you leave. The article script and component skip password-protected posts. TypeScript entry points work too. [Clock and copy button examples](./docs/guide/customization.md)

| To change                                                        | Edit                                       |
| ---------------------------------------------------------------- | ------------------------------------------ |
| Site name, domain, enabled pages, language, fonts and pagination | [site/config.yaml](./site/config.yaml)     |
| Navigation and footer links                                      | [site/navigation.ts](./site/navigation.ts) |
| Link colors and reading width                                    | [site/site.css](./site/site.css)           |
| Content of optional pages                                        | [site/sections.ts](./site/sections.ts)     |
| Comment providers, analytics and cover services                  | [site/services.ts](./site/services.ts)     |

Browse the [writing examples](https://azusaaa.com/awai/posts/markdown-extensions/), [try section search](https://azusaaa.com/awai/search/?q=MDX) or look up a setting in the [configuration reference](https://azusaaa.com/awai/guide/reference/). The guide is in Chinese.

Moving from Hexo, Firefly or Fuwari? Run `npm run migrate -- --from hexo --source ../old-blog` with your source type and directory. This prints a read-only plan. [Migration guide](./docs/guide/migration.md)

## Deployment

Run `npm run doctor` to build the site and check configuration keys, duplicate slugs, generated post URLs, local links, anchors and images. It works without contacting link targets. The production check also rejects placeholder domains and localhost.

Set `site.timeZone` in `site/config.yaml` for dated permalinks, archive entries and timestamps. Omit this field to use UTC. A calendar date like `2026-01-01` stays on that day. Before switching time zones, compare your old and new sitemaps. List separately deployed paths on the same domain in `site.hostedPaths`, for example `['/wiki/']`.

For **GitHub Pages**, select **GitHub Actions** in **Settings → Pages**, then push to `main` or run **Deploy to GitHub Pages** from the Actions tab. The workflow uses the site's Pages URL and base path.

For [Cloudflare Pages](./docs/guide/deployment.md#cloudflare-pages), [Vercel](./docs/guide/deployment.md#vercel) or another static host, set your origin and base path in `site/config.yaml`, run `npm run doctor -- --production`, and publish `dist/`. Use `npm run preview` to check the production build locally.

[Guide](./docs/guide.md) · [FAQ](./docs/guide/faq.md) · [Changelog](./CHANGELOG.md) · [Report a problem](https://github.com/dsyfb437/awai/issues/new/choose)

## Credits and license

Awai builds on the layouts, navigation and build integration in [AstroWind](https://github.com/arthelokyo/astrowind). Its callouts, full-text feeds, parts of the comment system, activity feed and Bangumi pages draw on [Firefly](https://github.com/CuteLeaf/Firefly), which is based on [Fuwari](https://github.com/saicaca/fuwari). Thank you to their authors and contributors.

[Pagefind](https://pagefind.app/) powers search, [Expressive Code](https://expressive-code.com/) renders code blocks, and [PhotoSwipe](https://photoswipe.com/) opens images at full size. Diagrams use [Merman](https://github.com/Latias94/merman), [@p10node/plantuml](https://www.npmjs.com/package/@p10node/plantuml) and [Panzoom](https://github.com/timmywil/panzoom).

The theme is [MIT-licensed](./LICENSE.md). [Third-party notices](./licenses/) · [Demo asset credits](./docs/assets.md)
