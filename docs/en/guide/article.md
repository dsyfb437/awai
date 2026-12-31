---
title: Post layout
description: Post metadata, table of contents, age notice and recommendations.
order: 9
group: Features
---

Edit the existing `apps.blog.post` block in `site/config.yaml`. Settings under `list` apply to the home page and archives.

## Post details

```yaml
apps:
  blog:
    post:
      showAuthor: true
      showWordCount: false
      showReadingTime: true
      showToc: true
      outdatedAfterDays: 0
```

| Option                             | Effect                                                                                        |
| ---------------------------------- | --------------------------------------------------------------------------------------------- |
| `showAuthor`                       | Use the post’s `author`, falling back to the site author.                                     |
| `showUpdated`                      | Show the update date if it differs from publication.                                          |
| `showWordCount`, `showReadingTime` | Display the word count and reading time above the title.                                      |
| `showViews`                        | Show a [view counter](services.md) when a provider is configured.                             |
| `showCover`                        | Show the [cover](covers.md) above the article body.                                           |
| `showToc`                          | Generate the table of contents from headings.                                                 |
| `imageCaptions`, `imageZoom`       | Control captions and the image viewer independently.                                          |
| `showShare`, `sharePoster`         | Enable sharing. The downloadable [poster](analytics.md#share-posters) also needs `showShare`. |

The age notice counts from `updated`, or `published` if you have never revised the post. Set `outdatedAfterDays` to `0` to hide it. An individual post can override the site value in its frontmatter.

## Links below the post

Use `showNavigation` for the previous and next posts, `showBacklinks` for posts linking here, `showSourceLink` for `sourceLink`, and `showProject` for [project links](projects.md). The series list appears before the body when `showSeries` is enabled.

## Recommendations

These settings are under `apps.blog`, alongside `post`.

```yaml
isRelatedPostsEnabled: true
relatedPostsCount: 4
relatedPostsMode: smart
randomPostsCount: 0
```

`smart` weighs titles, tags and categories. Choose `taxonomy` to ignore titles. The count is an upper limit. If nothing matches, Awai omits the section. Use `randomPostsCount` to add a second selection, excluding the current post, drafts, password-protected posts and entries already recommended.
