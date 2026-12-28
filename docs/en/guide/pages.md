---
title: 'Choosing pages'
description: 'About, project pages, the gallery and links.'
order: 6
group: Your site
---

## Start small

In `site/config.yaml` set `site.preset: minimal` and pick a few entries under `site.sections`. The demo always shows all of them.

```yaml
site:
  preset: minimal
  sections: [about, projects, friends, guestbook]
```

Use `site/sections.ts` for the profile, timeline, cards, links, albums and support details. Keep the labels you want in `site/navigation.ts`. A new site can leave its timeline and cards empty.

## Projects

Put a Markdown file under `src/content/projects/`. Give it a title, date, description and link. Use a short slug so the project has a permanent page.

```yaml
---
title: Reading list
slug: reading-list
published: 2026-12-01
description: Books on my desk.
tags: [Reading]
link: https://example.org/books/
---
```

Set `project: notebook` in a **post** to link it to `src/content/projects/notebook.md`. The article links to the project, and the project lists the related posts under **Development notes**. Only published projects and public posts qualify. Set `apps.blog.post.showProject` to `false` to switch both links off.

## Gallery

Choose a slug and set the album title, date and photos in `site/sections.ts`. For a scanned album use `public/gallery/<slug>/` and enable `scan`. Verify that every picture is meant for a public URL. Avoid publishing private originals or files containing location data.

## Directories and messages

Add `friends` to `site.sections` in `site/config.yaml`. Switch to `minimal` to display your own links. Edit the existing `directory` in `site/sections.ts`.

```ts
export const directory: DirectorySettings = {
  friendColumns: 3,
  friendCategories: ['Notes', 'Photos'],
  shuffleFriends: 'daily',
  friends: [
    {
      title: 'Side streets',
      url: 'https://example.org/',
      description: 'Weekend walks with a camera.',
      tags: ['Photos', 'Notes'],
    },
  ],
  booknav: [],
};
```

Choose `2` or `3` for `friendColumns`. Three columns on a wide screen become two on smaller screens and one on phones. This setting leaves articles and bookmarks alone.

Set `friendCategories` to `true` for filters in first appearance order. An array puts those labels first, followed by any remaining labels. Empty categories stay hidden. Set it to `false` to hide the filters and keep search. A link can have a `group`, several `tags`, or both. Search matches the name, URL, description and labels.

| `shuffleFriends`    | When the order changes                                                              |
| ------------------- | ----------------------------------------------------------------------------------- |
| `false`             | Keep the order in the file for links of equal weight.                               |
| `'build'` or `true` | Shuffle once per build for everyone.                                                |
| `'daily'`           | Each browser shuffles on the first visit of its local day. Reloads keep that order. |
| `'visit'`           | Shuffle on every page load or refresh.                                              |

Higher `weight` comes first. The default is `0`. Only links of equal weight change places. Searching and filtering keep the relative order. Daily mode stores just a date and a random number for this page. When storage is blocked, the date alone determines the order. Links remain readable without JavaScript.

Use `avatar` for a public asset path or HTTPS image, or `hidden: true` to leave out an entry. Bookmarks live in `directory.booknav` and keep their own group filters. The guestbook needs a [comment service](services.md) to store public replies.

Existing `group` and boolean `shuffleFriends` settings keep working. The updater preserves `site/sections.ts`. To use the new options in an older file, import `DirectorySettings` as shown below and change just the declaration to `export const directory: DirectorySettings = {`. Keep your entries and remove the old `DirectoryItem` type if unused.

```ts
import type { DirectorySettings } from '../src/utils/friends';
```
