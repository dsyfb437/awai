---
title: Site configuration
description: Name, URL, home page, typography and colors.
order: 6
group: Site settings
---

## Start in site/config.yaml

Edit the existing `site` and `metadata` blocks. Keep the other settings in each block. This example puts a blog with an About page and a Projects page at `https://example.org/notes/`.

```yaml
site:
  name: The Coastal Line
  author: Shio
  preset: minimal
  sections: [about, projects]
  site: 'https://example.org'
  base: '/notes/'
  timeZone: Europe/London

metadata:
  description: I live by the sea and take the slow train to the mountains.
```

- `name` appears in the header and browser tab. Posts without an author use `site.author`.
- `minimal` hides the demo posts. Choose the [pages to publish](pages.md) in `sections`.
- Use `base: '/'` for a blog at the root of a domain. The included [GitHub Pages workflow](deployment.md#github-pages) sets both the address and the base path at build time.
- `timeZone` controls how timestamps appear in posts, archives and permalinks. A date without a time, such as `2026-12-07`, keeps its calendar day.

For separate social images, set `metadata.openGraph.images` to a list with a URL such as `'/notes/share-{lang}.png'` and the image width and height. A blog at `/notes/` with English and Japanese editions would use `public/share-en.png` and `public/share-ja.png`. Omit `{lang}` to share one image.

### Configure the site from the terminal

The setup command edits `site/config.yaml`. Preview a change to the site name and the list of pages before saving it.

```sh
npm run setup -- --name "The Coastal Line" --sections about,projects --dry-run
```

Replace `--dry-run` with `--yes` to apply the changes and switch to the `minimal` preset. Setup backs up the previous file in `.astro/setup/`. If you use YAML anchors or multiline values, edit the file directly.

## Home page layout

Edit the existing `apps.blog` section in `site/config.yaml`. This example shows six posts per page in a grid on desktop and a list on mobile.

```yaml
apps:
  blog:
    postsPerPage: 6
    list:
      layout: grid
      mobileLayout: list
      showCovers: true
      descriptionLines: 2
```

| Setting            | Choices                                                                                                                 |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `layout`           | `list` puts one post on each row, `grid` aligns pairs of posts at the top, and `columns` lets them stack independently. |
| `mobileLayout`     | Choose another layout below 48rem, or use `inherit` to keep the desktop setting.                                        |
| `showCovers`       | Hide list images with `false`. The cover above a post uses a separate setting, `apps.blog.post.showCover`.              |
| `descriptionLines` | Limit the summary to a number of lines. Set it to `0` to show the whole summary.                                        |

Try the [three layouts](preview.md) in the wizard. Readers can also choose a layout if you enable `apps.blog.list.allowLayoutSwitch`.

## A short introduction

A new blog opens with the latest posts. To introduce yourself above the list, create `site/home.md`. This example assumes that the About page is enabled and you have a post with the slug `reading-notes`.

```markdown
---
title: Shio
links:
  - text: About me
    href: /about/
  - text: GitHub
    href: https://github.com/your-name
featured: [reading-notes]
---

I live by the sea and sometimes take the slow train into the hills.
```

The introduction appears on page one only. All fields are optional. The wizard puts your bio in `description`. Edit that field or remove it and write Markdown below the frontmatter. Internal URLs in `links` include your deployment base automatically.

List up to three post IDs or slugs in `featured`. Awai keeps this order and skips missing, draft and password-protected posts. This selection does not affect pagination. Use `pinned: true` in a post to move it to the front of the regular list.

Use `site/home.md` for the primary language. Additional editions use their folder names, such as `site/home.ja.md` or `site/home.zh-TW.md`. Set `hidden: true` to hide an introduction, including the built-in example in demo mode. For an interactive element, see [Home.astro](customization.md#home-page).

### Home illustration

To use the [demo’s seascape](https://awai-demo.vercel.app/), add `illustration: shoreline` below `title` in `site/home.md`. The sun turns into a moon in dark mode.

For a text-only opening, replace that line with `opening: split`. The title sits on the left, with the bio and links on the right. On phones, the title comes first. Featured posts follow the introduction.

Leave both fields out to keep the compact layout (`opening: compact`). If you set both, the illustration takes precedence. The illustration and split layout are available on `main` and are not included in the 1.11.0 release ZIP.

To use your own images, put them in `public/images/` and add these fields to the frontmatter.

```yaml
illustration: /images/harbor.webp
illustrationDark: /images/harbor-night.webp
illustrationAlt: Sailboats in the harbor
```

Omit `illustrationDark` to use one image in both modes. HTTPS URLs also work. Leave out `illustrationAlt` for decorative images. The heading defaults to your site name. An optional `subtitle` appears beside it on wide screens.

### Profile header

Try all three heights in the [setup wizard](preview.md#set-up-the-home-page). Half and full headers require 1.12 or the main branch.

Set `height` in `site/home.md` to show the posts first (`none`), leave room for the first post below your profile (`half`) or fill the screen (`full`). In full-screen mode, the arrow takes readers to the posts. Omit `height` to keep your existing introduction or illustration.

|                                 `none`                                 |                                     `half`                                      |                                        `full`                                        |
| :--------------------------------------------------------------------: | :-----------------------------------------------------------------------------: | :----------------------------------------------------------------------------------: |
| ![The page starts with the post list](../../preview/home-none-en.webp) | ![A short profile with the first post in view](../../preview/home-half-en.webp) | ![A full-screen profile with an arrow to the posts](../../preview/home-full-en.webp) |

Shio is a fictional author. Use your own name for `title`. Put your portrait in `public/images/me.webp` or omit `avatar`.

```markdown
---
height: full
title: Shio
avatar: /images/me.webp
background: sea
weather: auto
links:
  - { text: Archive, href: /archive/, icon: 'awai:book' }
  - { text: RSS, href: /rss.xml, icon: 'awai:rss' }
---

I live by the sea and take the slow train to the mountains.
```

Use `background: sea` for the coast or `background: sky` for the town. Both skies follow the reader’s local clock. The browser simulates occasional rain and, from December to February, snow. It needs no location data. Set `weather: clear` to keep the day and night cycle without rain or snow.

To use a photo, choose **Custom image** in the [setup wizard](preview.md) or put your images in `public/images/`. In `site/home.md`, replace `background: sea` with the lines below. Omit the second line to use the same image in both color modes.

```yaml
background: /images/home.webp
backgroundDark: /images/home-dark.webp
```

You can also use full HTTPS URLs. Images fill the header and crop from the center. Omit `background` to keep the page color. Add `avatarLink: /about/` to link the portrait to your About page.

## Type and color

Set typography, accent color and reading width under `ui` in `site/config.yaml`.

```yaml
ui:
  accent: jade
  theme: system
  fonts:
    body: system
    heading: serif
  reading:
    width: 44
    size: 18
    leading: 1.9
```

Use `system` to follow the reader’s color scheme, `light` or `dark` for an initial choice, or `light:only` or `dark:only` for a fixed theme. For custom accent colors, quote the hex value, for example `'#39c5bb'`.

Set the width in rem (36–52), size in pixels (16–22) and line height as a ratio (1.5–2.2). To follow the site stylesheet, use `inherit` for that field. See the [settings index](reference.md) for the complete list.
