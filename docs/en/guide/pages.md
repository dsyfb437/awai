---
title: Enable pages
description: Section keys, menu labels and custom guides.
order: 14
group: Pages
---

## Start small

In `site/config.yaml` set `site.preset: minimal` and pick a few entries under `site.sections`. The demo always shows all of them.

```yaml
site:
  preset: minimal
  sections: [about, projects, friends, guestbook]
```

Use `site/sections.ts` for the profile, timeline, cards, links, albums and support details. Keep the labels you want in `site/navigation.ts`. A new site can leave its timeline and cards empty.

Restart the dev server after changing `site.sections`. To rename a page, set `sectionTitles` in `site/sections.ts` to `{ ...sectionNames, about: 'About me' }`. Its address stays the same. See [Navigation](navigation.md) for custom menus.

## Pages and files

| Page                                | URL           | Source                  |
| ----------------------------------- | ------------- | ----------------------- |
| [About](about.md)                   | `/about/`     | `profile`               |
| [Projects](projects.md)             | `/projects/`  | `src/content/projects/` |
| [Gallery](gallery.md)               | `/gallery/`   | `albums`                |
| [Friends](friends.md)               | `/friends/`   | `directory.friends`     |
| [Bookmarks](friends.md)             | `/booknav/`   | `directory.booknav`     |
| [Guestbook](#guestbook-and-support) | `/guestbook/` | `site/services.ts`      |
| [Support](#guestbook-and-support)   | `/sponsor/`   | `support`               |
| [Short posts](collections.md)       | `/dynamic/`   | `activity`              |
| [Bangumi](bangumi.md)               | `/bangumi/`   | `bangumi`               |
| [Guide](#your-own-guide)            | `/guide/`     | `docs/en/guide/`        |

## Guestbook and support

Add `guestbook` to `site.sections` and [configure a comment service](services.md). Write any text you want above the form in `src/content/spec/guestbook.md`. Sample comments stay in the current browser.

The support page uses `sponsor`. Set `support.description` in `site/sections.ts` and add links to `support.methods`, for example `{ name: 'GitHub Sponsors', href: 'https://github.com/sponsors/your-name' }`.

## Your own guide

Add `guide` to `site.sections` by hand. The setup wizard leaves it out.

Each Markdown file in `docs/en/guide/` becomes a page. For example, `notes.md` becomes `/guide/notes/`. Start it with the following frontmatter.

```yaml
---
title: Reading notes
description: Two books I finished this month.
order: 40
group: Books
---
```

Use a different `order` for each chapter and keep the chapters in a group together. A relative link such as `[Index](getting-started.md)` also works on GitHub. The Chinese guide lives in `docs/guide/`.
