---
title: Navigation and footer
description: Menus, groups, icons and footer links.
order: 7
group: Site settings
---

## Header and footer

Edit `site/navigation.ts` for labels, order and groups. The built-in link helpers include the current base path. Use a full URL for an external destination. Set `ui.navIcons` to `true` or `false` to override the icon choice in that file.

In the `minimal` branch of `headerData.links`, a menu with an archive link, a group and an external link can look like this.

```ts
[
  link('Archive', 'archive'),
  ...group('Collections', ['gallery', 'booknav']),
  { text: 'GitHub', href: 'https://github.com/your-name', external: true },
];
```

## Menu behavior

Enable `gallery` and `booknav` in [`site.sections`](pages.md) first. The group skips disabled pages. The minimal preset adds enabled pages in order and groups them under **Explore** when you select more than three. Use `showSearch`, `showToggleTheme` and `showRssFeed` for the header tools. Set `isSticky` to keep the header in view and `hideOnScroll` to let it disappear when scrolling down.

## Menu icons

On `main`, the demo uses text for the top level and matches each dropdown icon to its page heading. Keep `ui.navIcons` set to `inherit` and use these settings in `headerData` to get the same layout.

```ts
showLinkIcons: false,
showMenuIcons: true,
```

Pick an [animated icon](icons.md) and paste its name into the link’s `icon` field. For example, `icon: 'awai:book'` turns a page on hover. You can still use `tabler:book` for a static icon.

If you omit `showMenuIcons`, dropdowns follow `showLinkIcons`. Groups with six or more links use two columns on desktop.

## Reading progress

On `main`, keep `isSticky: true` and `hideOnScroll: false` to show reading progress. Once you scroll past the post title, the desktop menu gives way to the category and title. Click the title to bring the menu back. On a phone, use the menu button as usual.

The progress bar reaches the end when the last line of the post comes into view. Comments and the footer don’t count.

## Footer

Edit `footerData.socialLinks`. Each icon needs a destination and an accessible label. The built-in feed links use `getAsset` to include your base path.

To use the same picture in the header, footer, browser tab and generated post images, put it in `public/images/avatar.webp` and set `ui.avatar` to `images/avatar.webp`. It also serves as the default social image when you have not set one.
