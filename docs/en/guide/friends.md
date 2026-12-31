---
title: Friends and bookmarks
description: Avatars, filters, columns and shuffling.
order: 18
group: Pages
---

## Add a friend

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

## Columns and filters

Choose `2` or `3` for `friendColumns`. Three columns on a wide screen become two on smaller screens and one on phones. This setting leaves articles and bookmarks alone.

Set `friendCategories` to `true` for filters in first appearance order. An array puts those labels first, followed by any remaining labels. Empty categories stay hidden. Set it to `false` to hide the filters and keep search. A link can have a `group`, several `tags`, or both. Search matches the name, URL, description and labels.

## Sort order

| `shuffleFriends`    | When the order changes                                                              |
| ------------------- | ----------------------------------------------------------------------------------- |
| `false`             | Keep the order in the file for links of equal weight.                               |
| `'build'` or `true` | Shuffle once per build for everyone.                                                |
| `'daily'`           | Each browser shuffles on the first visit of its local day. Reloads keep that order. |
| `'visit'`           | Shuffle on every page load or refresh.                                              |

Higher `weight` comes first. The default is `0`. Only links of equal weight change places. Searching and filtering keep the relative order. Daily mode stores just a date and a random number for this page. When storage is blocked, the date alone determines the order. Links remain readable without JavaScript.

Use `avatar` for a public asset path or HTTPS image, or `hidden: true` to leave out an entry. Bookmarks live in `directory.booknav` and keep their own group filters.

## Older configurations

Existing `group` and boolean `shuffleFriends` settings keep working. The updater preserves `site/sections.ts`. To use the new options in an older file, import `DirectorySettings` as shown below and change just the declaration to `export const directory: DirectorySettings = {`. Keep your entries and remove the old `DirectoryItem` type if unused.

```ts
import type { DirectorySettings } from '../src/utils/friends';
```

## Bookmarks

Add `booknav` to `site.sections`. Each entry in `directory.booknav` takes the same `title`, `url` and `description`. Use `group` to categorize bookmarks. To add a note below your friend links, edit `src/content/spec/friends.md`.
