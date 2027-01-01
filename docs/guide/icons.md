---
title: 动态图标
description: 预览导航图标，复制图标名。
order: 7.5
group: 基础配置
tool: icons
---

## 给链接加图标

在 `site/navigation.ts` 里，找到当前预设的 `headerData.links`，把复制的名字填进链接的 `icon` 字段。要加一组新链接，可以把下面这段放进 `links` 数组。

```ts
{
  text: '工具',
  icon: 'awai:settings',
  links: [
    { text: 'Wiki', href: 'https://wiki.example.com/', icon: 'awai:book' },
    { text: 'GitHub', href: 'https://github.com/your-name', icon: 'awai:code' },
  ],
},
```

菜单标题和普通顶栏链接用 `showLinkIcons`，下拉菜单里的链接用 `showMenuIcons`。按[演示站的设置](navigation.md#菜单图标)，上面的「工具」只显示文字，展开后能看到书和括号。

## 选择图标

内置栏目按地址匹配图标，改菜单文字不影响匹配。手动指定的 `icon` 优先。比如同一个 Wiki 链接用 `awai:book` 会翻页，换成 `tabler:book` 就是静态图标。开启系统的「减少动态效果」后，两者都会保持静止。

<details>
<summary>全部图标名</summary>

- 常用 · `awai:home`、`awai:posts`、`awai:category`、`awai:tag`、`awai:archive`、`awai:series`、`awai:search`、`awai:about`
- 栏目 · `awai:projects`、`awai:dynamic`、`awai:gallery`、`awai:bangumi`、`awai:booknav`、`awai:friends`、`awai:guestbook`、`awai:sponsor`
- 工具 · `awai:memo`、`awai:code`、`awai:book`、`awai:door`、`awai:settings`、`awai:mail`、`awai:rss`、`awai:github`

</details>

这些预设在 `main` 分支上可用，适用于导航栏。页脚仍使用 `tabler:*` 等普通图标。
