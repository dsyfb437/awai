<h1 align="center">Awai <sub>あわい</sub></h1>

<p align="center">An Astro theme for personal blogs, with multilingual publishing and section-level search.</p>

<p align="center">
  <a href="https://awai-demo.vercel.app/"><strong>Live demo</strong></a> ·
  <a href="https://awai-docs.vercel.app/">Documentation</a> ·
  <a href="https://awai-demo.vercel.app/en/setup/">Setup wizard</a> ·
  <a href="https://github.com/dsyfb437/awai/generate">Use this template</a> ·
  <a href="./README.zh-CN.md" lang="zh-CN">简体中文</a>
</p>

<a href="https://awai-demo.vercel.app/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/preview/desktop-dark-en.webp">
    <img src="./docs/preview/desktop-en.webp" alt="The Awai home page on desktop and mobile, in light and dark modes">
  </picture>
</a>

<p align="center">
  <a href="https://awai-demo.vercel.app/en/setup/#try-sample"><strong>Try your own Markdown</strong></a> ·
  <a href="https://awai-demo.vercel.app/en/posts/markdown-extensions/">Article layout</a> ·
  <a href="./docs/preview/mobile-en.webp">Mobile view</a>
</p>

**[Profile header](./docs/en/guide/site-and-navigation.md#profile-header)** · [What’s new in 1.12](https://github.com/dsyfb437/awai/releases/tag/v1.12.0)

<table>
  <tr>
    <td width="33%" align="center">
      <a href="./docs/preview/home-none-en.webp">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="./docs/preview/home-none-dark-en.webp">
          <img src="./docs/preview/home-none-en.webp" alt="The page starts with the post list">
        </picture>
      </a><br>Posts first
    </td>
    <td width="33%" align="center">
      <a href="./docs/preview/home-half-en.webp">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="./docs/preview/home-half-dark-en.webp">
          <img src="./docs/preview/home-half-en.webp" alt="A short profile with the first post in view">
        </picture>
      </a><br>Half screen
    </td>
    <td width="33%" align="center">
      <a href="./docs/preview/home-full-en.webp">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="./docs/preview/home-full-dark-en.webp">
          <img src="./docs/preview/home-full-en.webp" alt="A full-screen profile with an arrow to the posts">
        </picture>
      </a><br>Full screen
    </td>
  </tr>
</table>

**[Post layouts](./docs/en/guide/site-and-navigation.md#home-page-layout)**

<table>
  <tr>
    <td width="33%" align="center"><a href="./docs/preview/list-en.webp"><img src="./docs/preview/list-en.webp" alt="List"></a><br>List</td>
    <td width="33%" align="center"><a href="./docs/preview/grid-en.webp"><img src="./docs/preview/grid-en.webp" alt="Grid"></a><br>Grid</td>
    <td width="33%" align="center"><a href="./docs/preview/plain-en.webp"><img src="./docs/preview/plain-en.webp" alt="Without covers"></a><br>Without covers</td>
  </tr>
</table>

## Features

- **Writing.** Use [Markdown](https://awai-demo.vercel.app/en/posts/markdown/) or [MDX](https://awai-demo.vercel.app/en/posts/markdown-extensions/) with collapsible code blocks, math, callouts, Mermaid and PlantUML.
- **Reading and search.** Posts with headings get a table of contents. Link posts with `[[post-slug]]` and Awai lists backlinks on the destination page. [Search for “cover”](https://awai-demo.vercel.app/en/search/?q=cover) to try jumping straight to a section.
- **Layouts and pages.** Choose a list, a grid or columns for the home page. Mobile layouts can differ from desktop. Enable projects, galleries, links, short updates or a guestbook as needed.
- **Languages.** The interface supports English, 日本語, 简体中文 and 繁體中文. You can translate just a few posts. Each edition gets its own search index, RSS and Atom feeds.
- **Comments and analytics.** Connect Twikoo, Giscus, Waline, Artalk or Disqus, including more than one on the same page. Use your own Umami instance for analytics.
- **Customization.** Enable the optional music player or a desktop companion. Add your own CSS, JavaScript or Astro components to the home page, footer and posts.

## Getting started

Awai requires [Node.js](https://nodejs.org/) 22.23.4 or later. We recommend Node.js 24 and the npm version that comes with it.

[Download the stable release](https://awai-demo.vercel.app/setup/awai.zip) and unzip it. To try the latest changes on `main`, [use the GitHub template](https://github.com/dsyfb437/awai/generate) and clone your new repository.

Run these commands in the directory containing `package.json`.

```sh
npm ci
npm run setup -- --language en
```

Choose a site name, author and pages. Save your settings, run `npm run dev` and open the URL printed in the terminal.

The repository starts with the `demo` preset. Setup switches `site.preset` in `site/config.yaml` to `minimal`, which hides the examples. To explore the demo locally first, run `npm run dev` right after `npm ci`.

In the [setup wizard](https://awai-demo.vercel.app/en/setup/), choose a header, try your own background image and preview your Markdown. Click **Get blog**, unzip the download and follow `awai/START.md`.

### Write a post

Add a `.md` or `.mdx` file under `src/content/posts/`, or use the CLI to create a draft.

```sh
npm run new-post -- hello "First post"
npm run dev:drafts
```

Edit `src/content/posts/hello.md` and preview it at `/__drafts/`. Set `draft` to `false` when the post is ready. Its default URL is `/posts/hello/`. If you create the file by hand, only `title` and `published` are required. See the [complete example](./docs/en/guide/getting-started.md#write-your-first-post).

### Build and deploy

```sh
npm run doctor
npm run preview
```

The first command builds the site and its search index, then checks internal links and assets. Use the second to preview the result and try full-text search.

- **GitHub Pages.** The [workflow](./.github/workflows/pages.yml) is included. Under **Settings → Pages**, set **Source** to **GitHub Actions** and push to `main`.
- **Other static hosts.** Set `site.site` and `site.base` in `site/config.yaml`. Use `npm run doctor -- --production` as the build command and `dist/` as the output directory. See [Deployment](./docs/en/guide/deployment.md).

### Migrate an existing blog

Import Markdown posts and local images from [Hexo](./docs/en/guide/from-hexo.md), [Firefly](./docs/en/guide/from-firefly.md) or [Fuwari](./docs/en/guide/from-fuwari.md). The importer reports URL changes and posts that need review. Trial imports go into a separate directory and leave your existing blog untouched. See the [migration guide](./docs/en/guide/migration.md).

## Project structure

```text
site/
  config.yaml       Site address, layouts, languages and typography
  navigation.ts     Header and footer links
  sections.ts       Profile, albums, links and other pages
  services.ts       Comments, page views and analytics
  widgets.ts        Music player and companion
  site.css          Custom styles
src/content/
  posts/            Posts and their images
  projects/         Project pages
  dynamic/          Short updates
  locales/          Content in other languages
public/             Static files copied as-is
```

Add a bio, an illustration or a [profile header](./docs/en/guide/site-and-navigation.md#profile-header) above your posts in [`site/home.md`](./docs/en/guide/site-and-navigation.md#a-short-introduction). Put custom components and scripts in [`site/extensions/`](./docs/en/guide/customization.md). Both are optional.

## Commands

| Command                                  | Purpose                                            |
| ---------------------------------------- | -------------------------------------------------- |
| `npm run dev`                            | Start the development server                       |
| `npm run new-post -- hello "First post"` | Create a draft at `src/content/posts/hello.md`     |
| `npm run dev:drafts`                     | Preview drafts at `/__drafts/`                     |
| `npm run dev:locale -- ja`               | Preview a configured Japanese edition              |
| `npm run build`                          | Build the static site                              |
| `npm run doctor`                         | Build and check internal links, images and anchors |
| `npm run preview`                        | Preview the last build locally                     |
| `npm run theme:check`                    | Use Git to check for updates and conflicts         |

## Documentation and support

[![Awai documentation with a chapter list, article and section links](./docs/preview/handbook-en.webp)](https://awai-docs.vercel.app/)

- [Documentation](https://awai-docs.vercel.app/) · [Offline guide](./docs/en/guide.md) · [Settings index](https://awai-docs.vercel.app/en/reference/) · [Troubleshooting](./docs/en/guide/faq.md)
- [Site configuration](./docs/en/guide/site-and-navigation.md) · [Navigation](./docs/en/guide/navigation.md) · [Writing posts](./docs/en/guide/writing.md) · [Pages](./docs/en/guide/pages.md) · [Comments](./docs/en/guide/services.md) · [Analytics](./docs/en/guide/analytics.md)
- [Updates and compatibility](./docs/en/guide/compatibility.md) · [Releases](https://github.com/dsyfb437/awai/releases) · [Report an issue](https://github.com/dsyfb437/awai/issues/new/choose)

## Credits and license

Awai builds on the layouts, navigation and build integration in [AstroWind](https://github.com/arthelokyo/astrowind). Its callouts, full-text feeds, parts of the comment system, activity feed and Bangumi pages draw on [Firefly](https://github.com/CuteLeaf/Firefly), which is based on [Fuwari](https://github.com/saicaca/fuwari). Thank you to their authors and contributors.

[Pagefind](https://pagefind.app/) powers search, [Expressive Code](https://expressive-code.com/) renders code blocks, and [PhotoSwipe](https://photoswipe.com/) opens images at full size. Diagrams use [Merman](https://github.com/Latias94/merman), [@p10node/plantuml](https://www.npmjs.com/package/@p10node/plantuml) and [Panzoom](https://github.com/timmywil/panzoom).

The theme is [MIT-licensed](./LICENSE.md). [Third-party notices](./licenses/) · [Demo asset credits](./docs/assets.md)
