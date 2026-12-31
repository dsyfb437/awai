---
title: 动态
description: 本地 Markdown、Memos 和 JSON 数据源。
order: 19
group: 页面配置
---

## 用文件写动态

在 `site/config.yaml` 的 `site.sections` 中加入 `dynamic`，在 `site/sections.ts` 保留 `activity.source: ''` 和 `activity.memos.enable: false`。切换栏目后重启预览。

```sh
npm run new-dynamic -- "读完了今年的第一本书。"
npm run dev:drafts
```

命令会在 `src/content/dynamic/` 下按时间新建草稿。打开终端显示的「草稿入口」检查内容，准备发表时把 `draft` 改为 `false`。也可以手动创建 `src/content/dynamic/winter.md`，写上时间和正文。

```markdown
---
published: 2026-12-06T18:30:00+08:00
pinned: true
location: 书桌
---

读完了今年的第一本书。
```

打开 `/dynamic/`，这条动态会置顶。`pinned` 和 `location` 可省略，`draft: true` 会从列表排除。图片写成 `![书桌](/media/desk.webp)`，文件放在 `public/media/desk.webp`。`itemsPerPage` 决定每页条数，`showComments` 控制单条留言入口，需要同时启用评论。

## 换成 Memos 或 JSON

已有 Memos 实例时，改 `activity.memos`。`apiUrl` 填实例根地址，`parent` 填要筛选的用户资源名，也可以留空。实例需要允许公开读取动态，以及从博客域名跨域访问。

```ts
memos: {
  enable: true,
  apiUrl: 'https://memos.example.org',
  parent: 'users/1',
  pageSize: 100,
  maxPages: 10,
}
```

`pageSize` 是 Memos 每批条数，`maxPages` 限制最多取几批，和动态页面每页展示的 `itemsPerPage` 分开设置。启用 Memos 后优先读取 Memos。若已有公开的动态 JSON，关闭 Memos，把完整 HTTPS 网址写入 `activity.source`。打开自己站点的 `/api/dynamic.json` 可看实际结构。根是数组，每条有 `id`、毫秒时间戳 `published`、`html`、`images`、`searchText`、`pinned` 和 `location`。
