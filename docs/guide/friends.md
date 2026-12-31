---
title: 友链与书签
description: 头像、分类、栏数和随机排序。
order: 18
group: 页面配置
---

## 添加友链

在 `site/config.yaml` 的 [`site.sections`](pages.md) 加上 `friends`，再编辑 `site/sections.ts` 里的 `directory`。演示模式使用示例名单，展示自己的友链时记得切到 `minimal`。

```ts
export const directory: DirectorySettings = {
  friendColumns: 3,
  friendCategories: ['随笔', '摄影'],
  shuffleFriends: 'daily',
  friends: [
    {
      title: '小路',
      url: 'https://example.org/',
      description: '周末带着相机出门。',
      tags: ['摄影', '随笔'],
    },
  ],
  booknav: [],
};
```

## 栏数与分类

`friendColumns` 可选 `2` 或 `3`。三栏版在宽屏上展开，窗口变窄时回到两栏，手机上只显示一栏。文章和书签页的宽度保持不变。

`friendCategories` 设为 `true` 时，按分类在名单中首次出现的顺序生成按钮。填数组可以把常用分类排在前面，其余自动追加。没有可见站点的分类不会出现。填 `false` 隐藏分类按钮，仍可搜索站名、网址、简介和分类。旧的 `group` 和新的 `tags` 可以一起用，重复的分类只显示一次。

## 随机排序

| `shuffleFriends`    | 什么时候换顺序                                                 |
| ------------------- | -------------------------------------------------------------- |
| `false`             | 固定。同权重按配置文件里的顺序显示                             |
| `'build'` 或 `true` | 构建时排一次。重新部署前，访客看到同一份名单                   |
| `'daily'`           | 每个浏览器按本地日期排一次。今天刷新顺序不变，明天再打开时重排 |
| `'visit'`           | 每次打开或刷新页面时重排                                       |

`weight` 越大越靠前，默认是 `0`。只在相同权重之间随机，想置顶一家可以单独设置 `weight: 10`。输入搜索词、切换分类都保留相对顺序。每日模式在浏览器本地只保存当天日期和一个随机数。禁止本地存储时按日期排列。关闭脚本后仍能按静态顺序浏览链接。

`avatar` 可以填 `'media/icon.webp'` 或 HTTPS 网址，加载失败时显示站名首字。设为 `hidden: true` 可以暂时隐藏一家。想在友链列表下方加一段说明，新建 `src/content/spec/friends.md`。

## 旧版配置

从旧版升级，原来的 `group` 和布尔值 `shuffleFriends` 可以继续用。升级器保留你的 `site/sections.ts`。如要在旧配置里用新选项，在文件开头加上下面一行，把原来的 `export const directory: … = {` 声明改成上例首行，保留自己的条目。旧的 `type DirectoryItem` 若已无引用就可以删掉。

```ts
import type { DirectorySettings } from '../src/utils/friends';
```

## 书签

在 `site.sections` 加入 `booknav`。书签写在 `directory.booknav`，每项同样填写 `title`、`url` 和 `description`。用 `group` 筛选书签，友链的排序设置不会影响这里。
