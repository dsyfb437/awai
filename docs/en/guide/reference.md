---
title: Settings index
description: Look up a setting, its options and its default value.
order: 28
group: Reference
tool: reference
---

Set these keys in `site/config.yaml`. A dot separates levels in the YAML file. The values below come from a fresh checkout. Keep `true` and `false` unquoted.

## Site address

| Key                    | Template                    | Use                                                                                 |
| ---------------------- | --------------------------- | ----------------------------------------------------------------------------------- |
| `site.name`            | `Awai`                      | Site name in the header and page titles. If omitted, `Website`.                     |
| `site.author`          | `''`                        | Default byline when a post has no author.                                           |
| `site.site`            | `https://example.org`       | Public origin, without the deployment path.                                         |
| `site.base`            | `/`                         | Site directory such as /notes/.                                                     |
| `site.trailingSlash`   | `true`                      | Add a final slash to page URLs. If omitted, `false`.                                |
| `site.hostedPaths`     | `[]`                        | Other projects served under the same domain. Excludes their paths from link checks. |
| `site.timeZone`        | `Asia/Shanghai`             | IANA time zone for archive dates and dated URLs. If omitted, `UTC`.                 |
| `site.preset`          | `demo`                      | Use minimal for your own content or demo for examples.                              |
| `site.sections`        | `[about]`                   | Sections to enable under minimal. Start with about.                                 |
| `metadata.description` | `用 Markdown 和 MDX 写作。` | Home page and feed description. If omitted, `''`.                                   |

## Languages and typography

| Key                  | Template  | Use                                                                                         |
| -------------------- | --------- | ------------------------------------------------------------------------------------------- |
| `i18n.language`      | `zh-CN`   | Primary interface. Use zh-CN, zh-TW, en or ja. If omitted, `en`.                            |
| `i18n.locales`       | `[]`      | Additional language folders. Keep empty for a single language. [Translations](languages.md) |
| `i18n.textDirection` | `ltr`     | Writing direction, ltr or rtl.                                                              |
| `ui.accent`          | `default` | Preset or a quoted hex color.                                                               |
| `ui.avatar`          | `''`      | Avatar in the header, footer, favicon and generated social images, relative to `public/`.   |
| `ui.reading.width`   | `inherit` | Reading width in rem, 36–52, or inherit.                                                    |
| `ui.reading.size`    | `inherit` | Body size in px, 16–22, or inherit.                                                         |
| `ui.reading.leading` | `inherit` | Line height from 1.5 to 2.2, or inherit.                                                    |
| `ui.navIcons`        | `inherit` | Override the navigation icon setting.                                                       |
| `ui.theme`           | `system`  | Initial color mode. Append :only to fix light or dark.                                      |
| `ui.fonts.body`      | `inter`   | Body face, inter, system or serif.                                                          |
| `ui.fonts.heading`   | `inherit` | Heading face or inherit.                                                                    |
| `ui.fonts.subset`    | `true`    | Subset the bundled font.                                                                    |

## Post list

| Key                                | Template  | Use                                                                                                                                                                 |
| ---------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps.blog.isEnabled`              | `true`    | Enable blog features. If omitted, `false`.                                                                                                                          |
| `apps.blog.postsPerPage`           | `5`       | Articles per list page. If omitted, `6`.                                                                                                                            |
| `apps.blog.list.isEnabled`         | `true`    | Generate the post list.                                                                                                                                             |
| `apps.blog.list.pathname`          | `/`       | Location of the list.                                                                                                                                               |
| `apps.blog.list.layout`            | `list`    | Choose list, grid or columns. [Compare layouts](preview.md)                                                                                                         |
| `apps.blog.list.mobileLayout`      | `inherit` | Override the layout on narrow screens.                                                                                                                              |
| `apps.blog.list.allowLayoutSwitch` | `false`   | Let readers choose a layout.                                                                                                                                        |
| `apps.blog.list.showDescription`   | `false`   | Include the site description on the list. If omitted, `true`.                                                                                                       |
| `apps.blog.list.descriptionLines`  | `0`       | Maximum lines per excerpt. Zero removes the limit.                                                                                                                  |
| `apps.blog.list.showCovers`        | `true`    | Show cover images.                                                                                                                                                  |
| `apps.blog.list.coverPosition`     | `right`   | Place a cover on the right or left. If omitted, `left`.                                                                                                             |
| `apps.blog.list.coverPlaceholder`  | `true`    | Display a small placeholder for local covers.                                                                                                                       |
| `apps.blog.randomCoverMode`        | `build`   | For unassigned covers, use `build` for a direct link, `cache` for local WebP sizes, `refresh` for a browser request, or `off`. Set providers in `site/services.ts`. |

## List metadata and archives

| Key                                 | Template     | Use                                          |
| ----------------------------------- | ------------ | -------------------------------------------- |
| `apps.blog.list.showDate`           | `true`       | Show publication dates. If omitted, `false`. |
| `apps.blog.list.showCategory`       | `true`       | Display categories. If omitted, `false`.     |
| `apps.blog.list.tagCount`           | `0`          | Number of tags to show.                      |
| `apps.blog.list.showWordCount`      | `false`      | Display character counts on the list.        |
| `apps.blog.list.showReadingTime`    | `false`      | Display estimated reading time on the list.  |
| `apps.blog.list.showLock`           | `true`       | Flag password-protected posts.               |
| `apps.blog.list.showCategoryBar`    | `false`      | Show a category bar.                         |
| `apps.blog.list.collapsibleArchive` | `false`      | Allow archive groups to collapse.            |
| `apps.blog.category.isEnabled`      | `true`       | Generate category pages.                     |
| `apps.blog.category.pathname`       | `categories` | Category index path.                         |
| `apps.blog.tag.isEnabled`           | `true`       | Generate tag pages.                          |
| `apps.blog.tag.pathname`            | `tags`       | Tag index path.                              |

## Article pages

| Key                                | Template        | Use                                                             |
| ---------------------------------- | --------------- | --------------------------------------------------------------- |
| `apps.blog.post.isEnabled`         | `true`          | Generate individual article pages.                              |
| `apps.blog.post.permalink`         | `/posts/%slug%` | Article path. Keep a fixed prefix and include %slug% or %id%.   |
| `apps.blog.post.showAuthor`        | `false`         | Include author names.                                           |
| `apps.blog.post.showUpdated`       | `true`          | Show the revision date.                                         |
| `apps.blog.post.showReadingTime`   | `true`          | Show estimated reading time.                                    |
| `apps.blog.post.showWordCount`     | `true`          | Show character counts.                                          |
| `apps.blog.post.showViews`         | `true`          | Show a count when the comment service supports one.             |
| `apps.blog.post.viewTimeoutMs`     | `12000`         | How long to wait for the view counter in milliseconds.          |
| `apps.blog.post.outdatedAfterDays` | `30`            | Warn when an article passes this age. Zero disables the notice. |
| `apps.blog.post.showCover`         | `true`          | Display the article cover.                                      |
| `apps.blog.post.showToc`           | `true`          | Build the table of contents.                                    |
| `apps.blog.post.showSourceLink`    | `true`          | Display the link to the original source.                        |
| `apps.blog.post.showBacklinks`     | `true`          | List public posts that link to the current one.                 |
| `apps.blog.post.showProject`       | `true`          | Connect project pages with their public posts by project ID.    |
| `apps.blog.post.showSeries`        | `true`          | Link chapters in a series.                                      |
| `apps.blog.post.showNavigation`    | `true`          | Show previous and next links.                                   |
| `apps.blog.post.showShare`         | `true`          | Show sharing controls.                                          |
| `apps.blog.post.sharePoster`       | `true`          | Let readers save a share image.                                 |

## Images and links

| Key                                  | Template | Use                                                  |
| ------------------------------------ | -------- | ---------------------------------------------------- |
| `apps.blog.post.imageCaptions`       | `true`   | Use image descriptions as captions.                  |
| `apps.blog.post.imageZoom`           | `true`   | Open images in the viewer.                           |
| `apps.blog.post.imageGrids`          | `true`   | Parse grouped images.                                |
| `apps.blog.post.externalLinksNewTab` | `false`  | Open external links in a new tab.                    |
| `apps.blog.post.noReferrerDomains`   | `[]`     | Domains to visit without a referrer.                 |
| `apps.blog.post.emailProtection`     | `true`   | Obfuscate email links in posts. If omitted, `false`. |
| `apps.blog.post.wikiLinks`           | `true`   | Resolve double-bracket references.                   |
| `apps.blog.post.postCards`           | `true`   | Show standalone references as post cards.            |
| `apps.blog.post.githubCards`         | `true`   | Render repository cards.                             |
| `apps.blog.post.githubCardStats`     | `true`   | Show repository statistics. If omitted, `false`.     |
| `apps.blog.post.githubUser`          | `''`     | Default account for the GithubStats component.       |

## Callouts, code and diagrams

| Key                                | Template | Use                                               |
| ---------------------------------- | -------- | ------------------------------------------------- |
| `apps.blog.post.calloutTheme`      | `github` | Choose github, obsidian, vitepress or docusaurus. |
| `apps.blog.post.pythonAdmonitions` | `true`   | Parse Python-style admonitions.                   |
| `apps.blog.post.codeGroups`        | `true`   | Allow tabbed code groups.                         |
| `apps.blog.post.codeLanguageIcons` | `true`   | Add icons to fenced code blocks.                  |
| `apps.blog.post.spoilers`          | `true`   | Hide marked spoilers until selected.              |
| `apps.blog.post.mermaid`           | `true`   | Render Mermaid blocks.                            |
| `apps.blog.post.plantuml`          | `true`   | Render supported PlantUML diagrams.               |
| `apps.blog.post.diagramControls`   | `true`   | Show diagram zoom controls.                       |
| `apps.blog.post.mdxComponents`     | `true`   | Style and activate the bundled MDX components.    |

## Feeds and suggestions

| Key                               | Template | Use                                                                             |
| --------------------------------- | -------- | ------------------------------------------------------------------------------- |
| `apps.blog.feed.topics`           | `true`   | Generate RSS and Atom feeds for categories and tags, excluding protected posts. |
| `apps.blog.feed.contentMode`      | `full`   | Choose full or summary for RSS and Atom.                                        |
| `apps.blog.isRelatedPostsEnabled` | `true`   | Show related articles. If omitted, `false`.                                     |
| `apps.blog.relatedPostsCount`     | `4`      | Maximum number of related articles.                                             |
| `apps.blog.relatedPostsMode`      | `smart`  | Choose the ranking method for related posts.                                    |
| `apps.blog.randomPostsCount`      | `0`      | Number of random suggestions. Zero disables them.                               |

## Search engines

| Key                               | Template  | Use                                                     |
| --------------------------------- | --------- | ------------------------------------------------------- |
| `metadata.robots.index`           | `true`    | Let search engines index the site. If omitted, `false`. |
| `metadata.robots.follow`          | `true`    | Let crawlers follow links. If omitted, `false`.         |
| `metadata.openGraph.type`         | `website` | Open Graph type for the site.                           |
| `apps.blog.post.robots.index`     | `true`    | Allow article indexing.                                 |
| `apps.blog.post.robots.follow`    | `true`    | Allow crawlers to follow links on articles.             |
| `apps.blog.list.robots.index`     | `true`    | Allow list indexing.                                    |
| `apps.blog.list.robots.follow`    | `true`    | Allow crawlers to follow links on lists.                |
| `apps.blog.category.robots.index` | `true`    | Allow category indexing.                                |
| `apps.blog.tag.robots.index`      | `true`    | Allow tag indexing. If omitted, `false`.                |

## Other settings

Use [`site/home.md`](site-and-navigation.md#a-short-introduction) for the home introduction. On `main`, [choose a split layout or an illustration](site-and-navigation.md#home-illustration) with `opening: split` or `illustration: shoreline`. Use `illustrationDark` for a separate nighttime image.

For a [profile header](site-and-navigation.md#profile-header), set `height` to `half` or `full`. Options include `avatar`, `avatarLink`, `background`, `backgroundDark` and `weather`. Use `height: none` to skip the introduction.

See [Navigation](navigation.md), [Sections](pages.md), [Comments](services.md), [Music and companions](widgets.md) and [Customizing the theme](customization.md) for settings outside YAML.
