---
title: Projects
description: Project pages, screenshots, links and related posts.
order: 16
group: Pages
---

Add `projects` to [`site.sections`](pages.md). Keep one Markdown file per project in `src/content/projects/`.

## Add a project

Create `src/content/projects/notebook.md`. Its filename gives the project its address, `/projects/notebook/`. Put a screenshot next to the file if you want to use the optional `image` field.

```markdown
---
title: Notebook
published: 2026-12-06
description: A small tool for organizing reading notes.
tags: [Reading]
status: In progress
link: https://example.org/notebook/
---

The project page shows the notes and the books they came from.
```

Use `image: ./notebook.webp` for a local screenshot. Use `draft: true` to hide the project. Projects with an `order` come first, highest value first.

## Development notes

Set `project: notebook` in a **post** to link it to `src/content/projects/notebook.md`. The article links to the project, and the project lists the related posts under **Development notes**. Only published projects and public posts qualify. Set `apps.blog.post.showProject` to `false` to switch both links off.

## More than one link

Replace the `link` line with a list. Local paths pick up the blog’s base path automatically.

```yaml
link:
  - label: Source
    icon: fa7-brands:github
    value: https://github.com/dsyfb437/awai
  - label: Documentation
    value: https://awai-docs.vercel.app/en/
```
