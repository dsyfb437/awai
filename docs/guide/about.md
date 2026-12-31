---
title: 关于页
description: 个人简介、资料卡、时间线和建站天数。
order: 15
group: 页面配置
---

在 [`site.sections`](pages.md) 加入 `about`。个人资料写在 `site/sections.ts` 的 `profile` 中。

## 简介与时间线

`profile.introduction` 是开场文字，`contactEmail` 填上后会显示邮件链接。`timeline` 接收 `{ date, text }` 数组，按写入的顺序展示。用 `[]` 可以收起时间线或资料卡。

需要写一段自我介绍，可以新建 `src/content/spec/about.md`，正文会放在开场文字与资料卡之间。

## 资料卡

把卡面存成 `public/media/profile.webp`，将下面的对象加入 `profile.cards`。

```ts
{ title: '我的 GitHub', href: 'https://github.com/你的用户名', image: 'media/profile.webp' }
```

`href` 是点卡面打开的主页。服务若提供动态生成的卡面，可在同一项增添 `live`，值填图片服务的完整网址。访问时先显示 `image`，新卡面成功加载再替换。数据的新鲜程度也取决于卡面服务自身的缓存。

## 文章数与建站时间

`profile.showStats` 控制文章数与字数。`founded` 用 `YYYY-MM-DD`，`timezone` 填 `Asia/Shanghai` 这样的时区名。建站天数由浏览器计算，文章统计会重新读取部署生成的 `/api/site-stats.json`，发布新稿后随部署更新。
