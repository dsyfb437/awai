---
title: 从 Firefly 迁移
description: 检查受保护的文章、系列、提示框和随文图片。
order: 13
group: 迁移
---

## 先确认哪些文章可以公开

假设 [Firefly](https://github.com/CuteLeaf/Firefly) 源码在 Awai 旁边的 `firefly/`。在 Awai 根目录运行以下命令。`--source` 指向包含 `src/content/posts/` 和 `public/` 的整个项目，这样才能找到随文图片。

```sh
npm run migrate -- --from firefly --source ../firefly
```

`draft: true` 会保留。带有口令、口令提示或可见性限制的稿件只出现在待核对列表中。先把这些稿件留在原站。去掉口令后直接发布会让内容公开。

## 检查文章地址和提示框

```sh
npm run migrate -- --from firefly --source ../firefly --out ../trial-firefly --check
```

- 旧地址按 `/posts/` 和文章标识推算。原来部署在 `/blog/` 时，两个命令都加 `--old-base /blog/`。如果改过路由或用了别名，逐篇核对地址。
- `published`、`updated`、`tags`、`category`、`description`、`pinned`、`series` 和 `seriesOrder` 等常用字段会保留。无偏移的日期时间默认按 UTC 解释。旧站按本地时间写作时传 `--timezone Asia/Shanghai`。
- 打开一篇包含 `:::warning`、代码组或题目卡片的文章。迁移时保留这些段落，对照[写作手册](./writing.md)检查渲染。配置过专用组件的 `.mdx` 请按[组件文档](./extensions.md)逐篇处理。

完成后[对照迁移报告](./migration.md)。友链、个人资料、评论服务和相册由新站单独配置。
