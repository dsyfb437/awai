---
title: 排版预览
description: 比较三种首页布局和四种提示框，选好后复制设置。
order: 10
tool: preview
---

## 应用到自己的博客

打开[在线预览](https://azusaaa.com/awai/guide/preview/)，选一组首页布局和提示框样式。这里的选择不会改动首页。手机上也能比较两栏，实际首页在宽度不足 `36rem` 时会收成一列。

打开 `site/config.yaml`，找到 `apps.blog` 下已有的 `list` 和 `post`，分别改里面的 `layout` 和 `calloutTheme`。不要再粘贴第二份 `apps`。保存后重启开发服务。

- `layout` 可选 `list`、`grid`、`columns`。想让手机和电脑用不同的排法，见[首页与归档](site-and-navigation.md#首页与归档)。如果开了 `allowLayoutSwitch`，浏览器会记住读者上次的选择。用隐私窗口打开页面，再核对默认值。
- `calloutTheme` 可选 `github`、`obsidian`、`vitepress`、`docusaurus`。把下面两行放进自己的 Markdown 文章，就能在预览里核对效果。[更多提示框写法](writing.md#提示框)

```md
> [!TIP]
> 不填摘要时，文章列表会显示正文里第一段有文字的内容。
```

例如电脑上用网格，手机上用列表，文章里的提示框用 Obsidian 样式。

```yaml
apps:
  blog:
    list:
      layout: grid
      mobileLayout: list
    post:
      calloutTheme: obsidian
```

[返回配置速查](reference.md)
