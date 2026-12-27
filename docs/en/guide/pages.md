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

`friends` and `booknav` group items by their `group`. Add a `title`, `url` and a short description. The guestbook needs a [comment service](services.md) to store public replies.
