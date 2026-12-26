---
title: 给静态博客加上评论区
slug: comments
published: 2026-12-02
description: 把评论存进 GitHub Discussions，或接到自己的 Twikoo 服务。
category: 建站
tags: [Giscus, Twikoo]
---

静态站点可以只托管 HTML，评论由单独的服务保存。这个主题已经接好了两种评论组件，选好服务后只需填写 `site/services.ts`。

## 用 Giscus 连接 GitHub Discussions

先在准备存评论的公开仓库里启用 Discussions，安装 giscus 应用并授权这个仓库。在配置页选中仓库和讨论分类后，页面会生成一段脚本。[Giscus 配置页](https://giscus.app/zh-CN)

把脚本里这四个值抄到主题配置中。

| 脚本属性 | `site/services.ts` 里的字段 |
| --- | --- |
| `data-repo` | `giscus.repo` |
| `data-repo-id` | `giscus.repoId` |
| `data-category` | `giscus.category` |
| `data-category-id` | `giscus.categoryId` |

重新构建并部署。读者登录 GitHub 后就可以留言，你也可以在 Discussions 里回复。

## 使用 Twikoo

如果已经部署了 Twikoo，把环境 ID 或服务地址填入 `twikoo.envId`。首次部署可以按官方文档选一个后端。[Twikoo 文档](https://twikoo.js.org/)

两种服务都配置时，文章下方会出现切换标签。Awai 官网用的是 Twikoo。下载的模板里没有填服务地址，试写的留言只保存在当前浏览器。

## 关闭单篇评论

在文章开头的两行 `---` 之间加上 `comment: false`，这篇文章下方的评论区就会关闭。其他文章可以继续收留言。
