<h1 align="center">Awai <sub>あわい</sub></h1>

<p align="center">An Astro blog theme based on AstroWind, with Chinese and English interfaces. Write in Markdown or MDX and publish to any static host.</p>

<p align="center">
  <a href="https://azusaaa.com/awai/"><strong>Live demo</strong></a> ·
  <a href="https://azusaaa.com/awai/guide/">Guide (中文)</a> ·
  <a href="https://astro.build/themes/details/awai/">Astro Themes</a> ·
  <a href="https://github.com/dsyfb437/awai/generate">Use this template</a> ·
  <a href="./README.md" lang="zh-CN">简体中文</a>
</p>

<a href="https://azusaaa.com/awai/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/preview/desktop-dark.webp">
    <img src="./docs/preview/desktop.webp" alt="Awai home page with landscape covers on the left, titles and excerpts on the right, and a text-only post">
  </picture>
</a>

[Article preview](./docs/preview/article.webp) · [Mobile preview](./docs/preview/mobile.webp) · [Settings (中文)](./docs/guide/reference.md) · [Layout options (中文)](./docs/guide/preview.md) · [1.0 roadmap (中文)](./ROADMAP.md)

## Features

- Link posts and sections with `[[wiki links]]`. Standalone links become post cards. Render Mermaid and PlantUML diagrams at build time and use the [MDX components](./docs/guide/extensions.md) for steps, timelines and tabs.
- Add math and callouts, group code samples in tabs, collapse long snippets or embed components in MDX. [Writing examples](https://azusaaa.com/awai/posts/markdown-extensions/)
- Browse by tag, category or series. Full-text search links directly to the matching heading. [Try section search](https://azusaaa.com/awai/search/?q=MDX)
- Add captions from image alt text, show a series index and link to adjacent posts. [Post settings](./docs/guide/writing.md) cover word counts, page views, share posters and stale post notices.
- Enable a project index, photo gallery, activity feed or guestbook individually. Publish full posts or summaries through RSS and Atom.
- Set the interface to Chinese or English. Bring your own local fonts and optionally subset them at build time.
- Connect Twikoo, Giscus, Waline, Artalk or Disqus for public comments. The demo guestbook stores entries in the visitor’s browser.

## Quick start

Create a repository with **Use this template** and clone it, or download a [source release](https://github.com/dsyfb437/awai/releases). Install Node.js 22.22.3 or later, then run the following commands.

```sh
npm ci
npm run dev
```

Open the local address printed in the terminal. Add a Markdown or MDX file to `src/content/posts/` to write a post.

Run `npm run setup` before starting the dev server to set your name, site URL, description and optional pages. The wizard prompts in Chinese. You can also edit [site/config.yaml](./site/config.yaml) directly.

```yaml
site:
  name: My journal
  author: Alex
  preset: minimal
  sections: [about, projects]
i18n:
  language: en
```

Edit the matching keys and leave the other settings in place. Restart the dev server after switching presets. The `minimal` preset excludes the top-level `examples/` folders in posts, projects and updates. To see the examples again, switch to `demo`. Existing blogs keep their own site files when updating. The wizard only runs on sites with the new configuration.

Moving from Hexo, Firefly or Fuwari? Run `npm run migrate -- --from hexo --source ../old-blog` with the name of your old theme or generator. This prints a read-only plan. [Migration and staging (中文)](./docs/guide/migration.md)

## Updating Awai

[Awai 1.0 RC1](https://github.com/dsyfb437/awai/releases/tag/v1.0.0-rc.1) is a release candidate. On beta.13 through beta.15, update to `v0.1.0-beta.18` first. The older updater cannot read RC tags. From beta.16 onward you can go straight to RC1. Keep a separate backup before a two-step update, since rollback restores only the last step.

Run `npm run theme:check` to review the changes. Run `npm run theme:update`, then `npm ci` and `npm run build` before publishing. To pin the version you reviewed, append its tag to both commands, for example `-- v1.0.0-rc.1`. Release candidates skip newer betas. Stable installations skip all prereleases. To undo the last update, run `npm run theme:rollback`, reinstall dependencies and rebuild.

Awai leaves `src/content/`, `public/`, and `site/` alone. If both you and Awai changed a theme file, the update stops before writing files. For beta.12 or earlier, run the new [upgrade script](./scripts/upgrade.mjs) from your existing blog directory with `node ../awai-updater/scripts/upgrade.mjs check`, then replace `check` with `apply`. [Upgrade guide (中文)](./docs/guide/deployment.md#更新已有博客)

| To change                                                        | Edit                                       |
| ---------------------------------------------------------------- | ------------------------------------------ |
| Site name, domain, enabled pages, language, fonts and pagination | [site/config.yaml](./site/config.yaml)     |
| Navigation and footer links                                      | [site/navigation.ts](./site/navigation.ts) |
| Link colors and reading width                                    | [site/site.css](./site/site.css)           |
| Content of optional pages                                        | [site/sections.ts](./site/sections.ts)     |
| Comment providers, analytics and cover services                  | [site/services.ts](./site/services.ts)     |

Create a draft with `npm run new-post -- hello "My first post"`. Run `npm run dev:drafts` and open the local draft URL printed in the terminal. Change `draft` to `false` when the post is ready. Keep unpublished sources out of public repositories.

## Deployment

Run `npm run doctor` to build the site and check configuration keys, duplicate slugs, generated post URLs, local links, anchors and images. It works without contacting link targets. The production check also rejects placeholder domains and localhost.

Set `site.timeZone` in `site/config.yaml` for dated permalinks, archive entries and timestamps. Existing configs without this field use UTC. A calendar date like `2026-01-01` stays on that day. Before switching time zones, compare your old and new sitemaps. List separately deployed paths on the same domain in `site.hostedPaths`, for example `['/wiki/']`.

For **GitHub Pages**, select **GitHub Actions** in **Settings → Pages**, then push to `main` or run **Deploy to GitHub Pages** from the Actions tab. The workflow uses the site's Pages URL and base path.

For [Cloudflare Pages](./docs/guide/deployment.md#cloudflare-pages), [Vercel](./docs/guide/deployment.md#vercel) or another static host, set your origin and base path in `site/config.yaml`, run `npm run doctor -- --production`, and publish `dist/`. Use `npm run preview` to check the production build locally.

## Credits and license

Awai builds on the layouts, navigation and build integration in [AstroWind](https://github.com/arthelokyo/astrowind). Its callouts, full-text feeds, parts of the comment system, activity feed and Bangumi pages draw on [Firefly](https://github.com/CuteLeaf/Firefly), which is based on [Fuwari](https://github.com/saicaca/fuwari). Thank you to their authors and contributors.

[Pagefind](https://pagefind.app/) powers search, [Expressive Code](https://expressive-code.com/) renders code blocks, and [PhotoSwipe](https://photoswipe.com/) opens images at full size. Diagrams use [Merman](https://github.com/Latias94/merman), [@p10node/plantuml](https://www.npmjs.com/package/@p10node/plantuml) and [Panzoom](https://github.com/timmywil/panzoom).

The theme is [MIT-licensed](./LICENSE.md). [Third-party notices](./licenses/) · [Demo asset credits](./docs/assets.md)
