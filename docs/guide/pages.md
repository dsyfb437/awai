---
title: 关于、项目、相册与链接页
description: 按需开放栏目，给关于页放资料卡，添加一个项目和一本相册。
order: 5
---

## 开放要用的栏目

打开 `site/sections.ts`，`enabledSections` 列出要构建的页面。比如使用 `minimal` 预设，只开放关于、项目和相册，把三元表达式里的 `? ['about']` 改成 `? ['about', 'projects', 'gallery']`。改完重启开发服务或重新构建。

| 栏目键                 | 入口                       | 内容放在哪里                             |
| ---------------------- | -------------------------- | ---------------------------------------- |
| `about`                | `/about/`                  | `profile`                                |
| `projects`             | `/projects/`               | `src/content/projects/`                  |
| `gallery`              | `/gallery/`                | `albums` 和 `public/` 下的图片           |
| `friends`、`booknav`   | `/friends/`、`/booknav/`   | `directory.friends`、`directory.booknav` |
| `guestbook`、`sponsor` | `/guestbook/`、`/sponsor/` | 评论服务、`support`                      |
| `dynamic`、`bangumi`   | `/dynamic/`、`/bangumi/`   | `activity`、`bangumi`                    |
| `guide`                | `/guide/`                  | `docs/guide/` 中的系列文章               |

移除栏目键也会停用该栏目的详情页。用 `group` 生成的菜单会跟着调整；手工写的外链或正文链接需要自行更新。

## 关于页的介绍、卡片和统计

`profile.introduction` 是开场文字，`contactEmail` 填上后会显示邮件链接。`timeline` 接收 `{ date, text }` 数组，按写入的顺序展示。用 `[]` 可以收起时间线或资料卡。

把卡面存成 `public/media/profile.webp`，将下面的对象加入 `profile.cards`。使用 `minimal` 时，要改当前预设下原本为空的那一边。

```ts
{ title: '我的 GitHub', href: 'https://github.com/你的用户名', image: 'media/profile.webp' }
```

`href` 是点卡面打开的主页。服务若提供动态生成的卡面，可在同一项增添 `live`，值填图片服务的完整网址。访问时先显示 `image`，新卡面成功加载再替换。数据的新鲜程度也取决于卡面服务自身的缓存。

`profile.showStats` 控制文章数与字数。`founded` 用 `YYYY-MM-DD`，`timezone` 填 `Asia/Shanghai` 这样的时区名。建站天数由浏览器计算，文章统计会重新读取部署生成的 `/api/site-stats.json`，发布新稿后随部署更新。

## 添加项目

新建 `src/content/projects/notebook.md`。标题和摘要出现在列表，正文构成项目详情页。

```markdown
---
title: Notebook
description: 一个整理阅读笔记的小工具。
published: 2026-12-06
status: 进行中
tags: [工具]
link: https://example.org/notebook
---

## 用法

打开项目主页即可查看笔记。
```

打开 `/projects/` 按状态筛选，再点进 `/projects/notebook/`。`link` 可省略，`status` 可以填写自己的状态名。`draft: true` 的项目不发布。

有多个地址时，直接把上面的 `link` 一行换成列表。旧版的单个网址仍然可用。

```yaml
link:
  - label: 源码
    icon: fa7-brands:github
    value: https://github.com/dsyfb437/awai
  - label: 使用手册
    value: /guide/
```

`value` 可以是 HTTPS 网址、`mailto:` 地址或以 `/` 开头的站内路径。站内路径会自动加上部署子目录。`icon` 可以省略，找不到图标时只显示文字。封面用 `image`，可填写文章旁的相对路径、`public/` 下的站点路径或图片网址。需要手动排序时加 `order`，数值大的在前，未填时放在已排序的项目后面。

## 建一本相册

先把照片放进 `public/media/`，再往 `albums` 加一项。第一张是列表封面，`alt` 同时用作照片说明。

```ts
{
  slug: 'winter',
  title: '冬日',
  date: '2026-12-06',
  tags: ['日常'],
  photos: [{ src: 'media/winter.webp', alt: '下过雪的窗台' }],
}
```

在 `/gallery/winter/` 点照片可放大，桌面端可用方向键翻页。给相册添加 `password` 和 `hint` 可启用详情页口令。列表封面和静态图片网址仍然公开，只放适合公开的照片。

## 友链、书签、留言与支持

`directory.friends`、`directory.booknav` 每一项填 `title`、`url`、`description`、`group`。同组的条目可一起筛选。`support.description` 是支持页说明，`support.methods` 中每一项填 `name` 和 `href`。

要开放留言，在 `enabledSections` 加入 `guestbook`，再配置 Twikoo 或 Giscus。没有配置服务时，`demoComments` 决定显示本浏览器的演示留言，还是显示「留言暂时关闭」。
