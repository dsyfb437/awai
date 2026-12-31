---
title: 启用页面
description: 选择栏目，修改页面名称，编写自己的手册。
order: 14
group: 页面配置
---

## 开放要用的栏目

在 `site/config.yaml` 中把 `site.preset` 设为 `minimal`，再编辑 `site.sections`。比如只开放关于、项目和相册，可以这样写。改完重启开发服务或重新构建。

```yaml
site:
  preset: minimal
  sections: [about, projects, gallery]
```

填 `sections: []` 可以关闭全部可选栏目。栏目内的个人资料、相册、友链等在 `site/sections.ts` 里填写。没有内容时，栏目页会先留空，添加第一条内容后再出现搜索和筛选。

导航里的名称在 `site/sections.ts` 的 `sectionTitles` 中修改。例如 `{ ...sectionNames, about: '关于我' }` 只改文字，网址仍是 `/about/`。默认菜单会跟着栏目变化，自定义菜单见[导航与页脚](navigation.md)。

## 页面与配置文件

| 栏目                      | 地址          | 内容                    |
| ------------------------- | ------------- | ----------------------- |
| [关于](about.md)          | `/about/`     | `profile`               |
| [项目](projects.md)       | `/projects/`  | `src/content/projects/` |
| [相册](gallery.md)        | `/gallery/`   | `albums`                |
| [友链](friends.md)        | `/friends/`   | `directory.friends`     |
| [书签](friends.md)        | `/booknav/`   | `directory.booknav`     |
| [留言板](#留言板与支持页) | `/guestbook/` | `site/services.ts`      |
| [支持](#留言板与支持页)   | `/sponsor/`   | `support`               |
| [动态](collections.md)    | `/dynamic/`   | `activity`              |
| [番组计划](bangumi.md)    | `/bangumi/`   | `bangumi`               |
| [手册](#写自己的手册)     | `/guide/`     | `docs/guide/`           |

## 留言板与支持页

在 `site.sections` 中加入 `guestbook`，再[配置评论服务](services.md)。需要在留言前加一段说明，可以写在 `src/content/spec/guestbook.md`。示例留言只保存在当前浏览器。

支持页的键名是 `sponsor`。在 `site/sections.ts` 里填写 `support.description`，每个入口放进 `support.methods`，例如 `{ name: 'GitHub Sponsors', href: 'https://github.com/sponsors/your-name' }`。

## 写自己的手册

建站向导里没有 `guide`，需要手动加入 `site.sections`。

打开 `guide` 栏目后，`docs/guide/` 下的 Markdown 文件各自生成一页。比如 `docs/guide/notes.md` 的地址是 `/guide/notes/`，文章信息可以这样写。

```yaml
---
title: 读书笔记
description: 本月读完的两本书。
order: 40
group: 阅读
---
```

`order` 决定目录顺序和上下篇，给每篇用不同的数字。相同的 `group` 会放在同一组，按顺序连在一起写，翻页时就不会跳到别的组。引用另一章可以写 `[第一篇](getting-started.md)`。手册页面会把它转成站内网址，在 GitHub 也能点开。
