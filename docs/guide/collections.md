---
title: 动态与番组计划
description: Markdown 动态、Memos、JSON 和 Bangumi 收藏。
order: 11
group: 页面与组件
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

## 接入番组计划

在 `site.sections` 加入 `bangumi`。到番组计划个人主页，取 `/user/` 后的用户名或数字 ID，写进 `bangumi.userId`。留空时个人站显示空书架，只有 `demo` 预设会展示样本。

```ts
// site/sections.ts 中 bangumi 的相应字段
userId: '你的用户名',
apiUrl: 'https://api.bgm.tv',
subjectBaseUrl: 'https://bgm.tv/subject/',
mode: 'dynamic',
nsfw: 'hide',
categories: { book: true, anime: true, music: false, game: false, real: false },
categoryOrder: ['anime', 'book'],
pagination: { limit: 50, delay: 50, maxTotal: 1000 },
```

`categories` 对应书籍、动画、音乐、游戏、三次元五类收藏，`categoryOrder` 控制标签页顺序。`mode: 'dynamic'` 在读者打开页面时取数，`'static'` 在构建时取数，更新收藏后需要重新部署。

`nsfw` 按数据源的标记处理条目。`hide` 隐藏这类条目，`blur` 模糊封面，`off` 保留原样。默认用 `hide`。

`limit` 是每次请求几条（1–50），`maxTotal` 是**每个分类**最多读取几条，`delay` 是连续两批之间等待的毫秒数。比如只想展示少量收藏，可将 `maxTotal` 改成 30。在 `/bangumi/` 核对启用的分类、收藏状态和条目链接。没有看到收藏时，可先退出番组账号确认对应条目公开可见。
