---
title: 番组计划
description: 账号、收藏分类和更新方式。
order: 20
group: 页面配置
---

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

## 分类和更新方式

`categories` 对应书籍、动画、音乐、游戏、三次元五类收藏，`categoryOrder` 控制标签页顺序。`mode: 'dynamic'` 在读者打开页面时取数，`'static'` 在构建时取数，更新收藏后需要重新部署。

`nsfw` 按数据源的标记处理条目。`hide` 隐藏这类条目，`blur` 模糊封面，`off` 保留原样。默认用 `hide`。

`limit` 是每次请求几条（1–50），`maxTotal` 是**每个分类**最多读取几条，`delay` 是连续两批之间等待的毫秒数。比如只想展示少量收藏，可将 `maxTotal` 改成 30。在 `/bangumi/` 核对启用的分类、收藏状态和条目链接。没有看到收藏时，可先退出番组账号确认对应条目公开可见。
