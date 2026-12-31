---
title: 多语言写作
description: 切换界面语言，为文章添加译文。
order: 9
group: 文章写作
---

## 只换界面语言

在 `site/config.yaml` 里设置 `i18n.language`。可选 `zh-CN`、`zh-TW`、`en`、`ja`。只写一种语言时，保留 `locales: []`，导航就不会多出按钮。已有站点不填 `locales` 也一样。

菜单、日期、搜索、代码折叠、留言和订阅等界面跟随站点语言。自己写的站名、简介、文章、栏目内容和第三方服务里的文字仍由你决定。演示站的手册和建站向导提供中英文两版。

## 同时发布中文和英文

```yaml title="site/config.yaml"
i18n:
  language: zh-CN
  locales: [en]
  textDirection: ltr
```

原来的 `src/content/posts/` 和文章网址都不动。把英文稿放到 `src/content/locales/en/posts/`。项目和动态分别用同级的 `projects/` 和 `dynamic/`。如果站点放在 `/notes/`，英文首页就是 `/notes/en/`。

```text
src/content/
├── posts/sea.md
└── locales/en/posts/sea.md
```

同一篇文章用相同的 slug，写在同一层级且文件同名时可以都省略 slug。两篇的标题、日期和栏目可以不同。若需要不同的网址，在两份稿件里填相同的 `translationKey`。

```yaml title="src/content/posts/sea.md"
---
title: 去海边
slug: haibian
translationKey: sea-trip
published: 2026-12-07
---
```

```yaml title="src/content/locales/en/posts/sea.md"
---
title: A trip to the coast
slug: coast
translationKey: sea-trip
published: 2026-12-08
---
```

同一语言下，一个键只能指向一篇已发布的文章。搜索、订阅和网页里的 `hreflang` 都不会引用草稿。文章内的双链只在当前语言查找。

打开导航栏的语言菜单，带对勾的是当前语言。选另一种语言就能读到同一篇文章的译文。还没发布译文时，语言旁会标出「首页」，点进去会到该语言的首页。

![中文首页的语言菜单，简体中文旁有对勾](../preview/languages.webp)

## 预览和发布

写稿时用 `npm run dev` 预览主语言，或者用 `npm run dev:locale -- en` 单独预览已配置的英文版。开发服务器每次只启动一种语言，不显示切换入口。

要试语言切换，在项目根目录运行 `npm run build`，再用 `npm run preview`。先打开原文，切换到译文，检查地址、封面、站内搜索和订阅源。相对路径以译文自己的文件夹为准，几种语言共用的图可以放到 `public/media/`。

每种语言有自己的 Pagefind 索引、RSS 和 Atom。整站只需要发布一次 `dist/`。请把配置中的语言代码留给译文，避免再把 `public/en/` 一类目录作为静态资源目录。
