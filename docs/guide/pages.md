---
title: 关于、项目、相册与友链
description: 开放栏目，添加资料卡、项目、相册、友链和留言页。
order: 6
group: 站点设置
---

先在 `site/config.yaml` 打开栏目，再到对应文件填内容。想先看看成品，可以打开演示站的[项目](https://azusaaa.com/awai/projects/)、[相册](https://azusaaa.com/awai/gallery/)和[友链](https://azusaaa.com/awai/friends/)。

## 开放要用的栏目

在 `site/config.yaml` 中把 `site.preset` 设为 `minimal`，再编辑 `site.sections`。比如只开放关于、项目和相册，可以这样写。改完重启开发服务或重新构建。

```yaml
site:
  preset: minimal
  sections: [about, projects, gallery]
```

填 `sections: []` 可以关闭全部可选栏目。栏目内的个人资料、相册、友链等在 `site/sections.ts` 里填写。没有内容时，栏目页会先留空，添加第一条内容后再出现搜索和筛选。

| 栏目键                 | 入口                       | 内容放在哪里                             |
| ---------------------- | -------------------------- | ---------------------------------------- |
| `about`                | `/about/`                  | `profile`                                |
| `projects`             | `/projects/`               | `src/content/projects/`                  |
| `gallery`              | `/gallery/`                | `albums` 和 `public/` 下的图片           |
| `friends`、`booknav`   | `/friends/`、`/booknav/`   | `directory.friends`、`directory.booknav` |
| `guestbook`、`sponsor` | `/guestbook/`、`/sponsor/` | 评论服务、`support`                      |
| `dynamic`、`bangumi`   | `/dynamic/`、`/bangumi/`   | `activity`、`bangumi`                    |
| `guide`                | `/guide/`                  | `docs/guide/` 中的系列文章               |

向导里没有 `guide`，要在自己的博客里发布这份手册，可以手动把它写进 `sections`。移除栏目键也会停用该栏目的详情页。用 `group` 生成的菜单会跟着调整，手工写的外链或正文链接需要自行更新。

### 写自己的手册

打开 `guide` 栏目后，`docs/guide/` 下的 Markdown 文件各自生成一页。比如 `docs/guide/notes.md` 的地址是 `/guide/notes/`，文章信息可以这样写。

```yaml
---
title: 读书笔记
description: 本月读完的两本书。
order: 20
group: 阅读
---
```

`order` 决定目录顺序和上下篇，给每篇用不同的数字。相同的 `group` 会放在同一组，按顺序连在一起写，翻页时就不会跳到别的组。引用另一章可以写 `[第一篇](getting-started.md)`。手册页面会把它转成站内网址，在 GitHub 也能点开。

## 关于页的介绍、卡片和统计

`profile.introduction` 是开场文字，`contactEmail` 填上后会显示邮件链接。`timeline` 接收 `{ date, text }` 数组，按写入的顺序展示。用 `[]` 可以收起时间线或资料卡。

把卡面存成 `public/media/profile.webp`，将下面的对象加入 `profile.cards`。

```ts
{ title: '我的 GitHub', href: 'https://github.com/你的用户名', image: 'media/profile.webp' }
```

`href` 是点卡面打开的主页。服务若提供动态生成的卡面，可在同一项增添 `live`，值填图片服务的完整网址。访问时先显示 `image`，新卡面成功加载再替换。数据的新鲜程度也取决于卡面服务自身的缓存。

`profile.showStats` 控制文章数与字数。`founded` 用 `YYYY-MM-DD`，`timezone` 填 `Asia/Shanghai` 这样的时区名。建站天数由浏览器计算，文章统计会重新读取部署生成的 `/api/site-stats.json`，发布新稿后随部署更新。

## 添加项目

新建 `src/content/projects/notebook.md`。请把顶层 `examples/` 留给演示站。标题和摘要出现在列表，正文构成项目详情页。想在列表里附一张截图，在文件旁放一张 `notebook.webp`，并在文件开头的 YAML 里加一行 `image: ./notebook.webp`。电脑上图在右边，窄屏上图在标题上方。留空时只显示文字。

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

要把一篇开发记录挂到这里，在**文章**的文件头写 `project: notebook`。填项目文件名去掉后缀后的标识。发布后，文章末尾能点到项目，项目页下方也会列出关联的文章。项目没开放、项目还是草稿，或者文章有口令时，不显示这组链接。想统一关闭，改 `apps.blog.post.showProject: false`。

有多个地址时，直接把上面的 `link` 一行换成列表。只有一个地址时直接写网址即可。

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

也可以按目录收图。新建 `public/gallery/winter/`，往里放 JPG、PNG、WebP、AVIF 或 GIF。把上面那一项的 `photos` 换成 `scan: true`。文件名用作说明，名为 `cover.webp` 等的封面排在前面，其余按文件名排序。同时写了 `photos` 时，手填照片排在自动收集的照片前面。

外部照片可以在同一目录的 `urls.txt` 中列出。每行写一条 HTTPS 网址，后面可以加空格和说明。空行、以 `#` 开头的注释和重复网址会跳过。构建不会下载这些图片。

```txt
https://example.org/images/winter.webp 雪后的街道
```

`public/` 下的文件会随站点一起发布，`urls.txt` 也在其中。不要写私有链接或带访问凭证的网址。

## 友链、书签、留言与支持

`directory.friends`、`directory.booknav` 每一项填 `title`、`url`、`description`、`group`。同组的条目可一起筛选。`support.description` 是支持页说明，`support.methods` 中每一项填 `name` 和 `href`。

给条目加上 `avatar: 'media/icon.webp'` 就能显示头像或书签图标，也可以填 HTTPS 网址。图片失效时回到首字。`weight` 越大越靠前，默认是 `0`。`hidden: true` 暂时隐藏这个条目。打开 `directory.shuffleFriends` 后，构建时会打乱权重相同的友链，书签仍按原顺序。

需要另写一段介绍时，在 `src/content/spec/` 新建对应文件。`about.md` 放在开场和资料卡之间，`friends.md` 放在友链列表下方，`guestbook.md` 放在留言区之前。文件也可以用 `.mdx`，同名时优先用 MDX。它们随所在栏目显示，不会单独生成文章。

要开放留言，在 `site.sections` 加入 `guestbook`，再[接入评论服务](services.md#选择评论服务)。Twikoo、Giscus、Waline、Artalk 和 Disqus 都可以。没有配置服务时，`demoComments` 决定显示本浏览器的演示留言，还是显示「留言暂时关闭」。
