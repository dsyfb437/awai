---
title: Animated icons
description: Preview navigation icons and copy their names.
order: 7.5
group: Site settings
tool: icons
---

## Add an icon to a link

In `site/navigation.ts`, find your preset in `headerData.links` and paste the name into a link’s `icon` field. To add a new dropdown, insert this object into the `links` array.

```ts
{
  text: 'Tools',
  icon: 'awai:settings',
  links: [
    { text: 'Wiki', href: 'https://wiki.example.com/', icon: 'awai:book' },
    { text: 'GitHub', href: 'https://github.com/your-name', icon: 'awai:code' },
  ],
},
```

`showLinkIcons` controls top-level links and menu buttons. `showMenuIcons` controls the links inside each dropdown. With the [demo settings](navigation.md#menu-icons), **Tools** displays as text. Open it to see the book and brackets.

## Choosing an icon

Awai matches built-in sections by URL, so you can rename a link without losing its icon. An explicit `icon` takes precedence. For the Wiki link, `awai:book` turns a page and `tabler:book` stays still. Both stay still when the reader prefers reduced motion.

<details>
<summary>All icon names</summary>

- Navigation · `awai:home`, `awai:posts`, `awai:category`, `awai:tag`, `awai:archive`, `awai:series`, `awai:search`, `awai:about`
- Sections · `awai:projects`, `awai:dynamic`, `awai:gallery`, `awai:bangumi`, `awai:booknav`, `awai:friends`, `awai:guestbook`, `awai:sponsor`
- Tools · `awai:memo`, `awai:code`, `awai:book`, `awai:door`, `awai:settings`, `awai:mail`, `awai:rss`, `awai:github`

</details>

These presets are available for the header on `main`. Keep using regular icons such as `tabler:brand-github` in the footer.
