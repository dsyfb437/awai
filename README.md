<h1 align="center">Awai <sub>あわい</sub></h1>

<p align="center">A blog theme for Astro. Write in Markdown or MDX, with section search, RSS and Atom.<br>
Available in English, 日本語, 简体中文 and 繁體中文.</p>

<p align="center">
  <a href="https://azusaaa.com/awai/en/"><strong>Live demo</strong></a> ·
  <a href="https://azusaaa.com/awai/en/guide/preview/">Build your blog</a> ·
  <a href="https://azusaaa.com/awai/en/guide/">Documentation</a> ·
  <a href="https://github.com/dsyfb437/awai/generate">Use this template</a> ·
  <a href="./README.zh-CN.md" lang="zh-CN">简体中文</a>
</p>

<a href="https://azusaaa.com/awai/en/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/preview/desktop-dark-en.webp">
    <img src="./docs/preview/desktop-en.webp" alt="Awai home page with selected posts and a list of illustrated essays">
  </picture>
</a>

[Mobile](./docs/preview/mobile-en.webp) · [Without covers](https://azusaaa.com/awai/en/2/) · [Dark mode](./docs/preview/desktop-dark-en.webp) · [A short essay](https://azusaaa.com/awai/en/posts/by-the-sea/) · [Code and diagrams](https://azusaaa.com/awai/en/posts/markdown-extensions/)

## Start with a post

[Open the setup wizard](https://azusaaa.com/awai/en/guide/preview/) and drop in a Markdown file, or try the three sample posts. Change the layout, open a post and adjust the reading width. Your files stay in your browser.

Under **Site**, name your blog. Choose **Get blog**, select any posts to keep, then **Download ZIP**. Unzip it and follow [the instructions for a wizard download](./docs/en/guide/getting-started.md#start-with-the-wizard) or open `awai/START.md`. The samples stay out of your published blog.

## Start from the template

[Create a repository](https://github.com/dsyfb437/awai/generate) and clone it, or [download the template](https://github.com/dsyfb437/awai/archive/refs/heads/main.zip) and unzip it. In the folder with `package.json`, use [Node.js 24](https://nodejs.org/) and run

```sh
npm ci
npm run setup -- --language en
```

Give the blog a name, then enter `y` to save. You can leave the URL blank for local previews or GitHub Pages.

```sh
npm run new-post -- hello "First post"
npm run dev:drafts
```

Open the address ending in `/__drafts/`. Edit `src/content/posts/hello.md`, then set `draft: false` when you want the post to appear on the home page. [Preview and publish your first post](./docs/en/guide/getting-started.md#publish).

## Make it yours

| I want to…               | Start here                                                                                                                                                                                                      |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Publish the blog         | [GitHub Pages](./docs/en/guide/deployment.md#github-pages) · [Cloudflare Pages or Vercel](./docs/en/guide/deployment.md#cloudflare-pages-and-vercel) · [Other hosts](./docs/en/guide/deployment.md#other-hosts) |
| Bring an existing blog   | [Hexo](./docs/en/guide/from-hexo.md) · [Firefly](./docs/en/guide/from-firefly.md) · [Fuwari](./docs/en/guide/from-fuwari.md)                                                                                    |
| Write and organize posts | [Images and series](./docs/en/guide/writing.md) · [Wiki links, diagrams and MDX](./docs/en/guide/extensions.md) · [Translations](./docs/en/guide/languages.md)                                                  |
| Change the home page     | [Layout and navigation](./docs/en/guide/site-and-navigation.md) · [Optional pages](./docs/en/guide/pages.md) · [Custom components](./docs/en/guide/customization.md)                                            |
| Connect a service        | [Comments and analytics](./docs/en/guide/services.md) · [Updates and collections](./docs/en/guide/collections.md) · [Music and companions](./docs/en/guide/widgets.md)                                          |

[Find a setting](https://azusaaa.com/awai/en/guide/reference/) · [Troubleshooting](./docs/en/guide/faq.md) · [Report an issue](https://github.com/dsyfb437/awai/issues/new/choose) · [Releases](https://github.com/dsyfb437/awai/releases) · [Astro Themes](https://astro.build/themes/details/awai/)

## Credits and license

Awai builds on the layouts, navigation and build integration in [AstroWind](https://github.com/arthelokyo/astrowind). Its callouts, full-text feeds, parts of the comment system, activity feed and Bangumi pages draw on [Firefly](https://github.com/CuteLeaf/Firefly), which is based on [Fuwari](https://github.com/saicaca/fuwari). Thank you to their authors and contributors.

[Pagefind](https://pagefind.app/) powers search, [Expressive Code](https://expressive-code.com/) renders code blocks, and [PhotoSwipe](https://photoswipe.com/) opens images at full size. Diagrams use [Merman](https://github.com/Latias94/merman), [@p10node/plantuml](https://www.npmjs.com/package/@p10node/plantuml) and [Panzoom](https://github.com/timmywil/panzoom).

The theme is [MIT-licensed](./LICENSE.md). [Third-party notices](./licenses/) · [Demo asset credits](./docs/assets.md)
