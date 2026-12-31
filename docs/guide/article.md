---
title: 文章页
description: 文章信息、目录、时效提示和相关推荐。
order: 9
group: 功能配置
---

## 调整文章页

以下字段都在 `site/config.yaml → apps.blog.post`。开关用 `true` 或 `false`，不要加引号。署名默认关闭，打开时先取文章的 `author`，再取站点作者。

| 配置                                           | 控制的位置                                                         |
| ---------------------------------------------- | ------------------------------------------------------------------ |
| `showAuthor`、`showUpdated`、`showReadingTime` | 标题上方的署名、修改日期和预计阅读时长                             |
| `showWordCount`                                | 标题上方的字数。与关于页一样，排除代码后按汉字和英文字母计数       |
| `showViews`                                    | 使用[评论服务](services.md)的文章阅读量，未接入时自动隐藏          |
| `viewTimeoutMs`                                | 等待 HTTPS 阅读量的毫秒数，默认 `12000`，超时不重试                |
| `codeGroups`                                   | 代码分组页签，默认开启。关闭后保留所有示例                         |
| `externalLinksNewTab`                          | 正文外链在新标签页打开，默认关闭                                   |
| `noReferrerDomains`                            | 不发送来源地址的正文图片域名，默认 `[]`                            |
| `outdatedAfterDays`                            | 旧文提示的天数，默认为 `30`。填 `0` 关闭                           |
| `imageCaptions`                                | 独立图片的图注，与放大功能分别设置                                 |
| `showNavigation`                               | 上一篇通向更早的文章，下一篇通向更新的文章。没有相邻文章的一侧留空 |
| `showBacklinks`、`showProject`                 | 文末的反向链接和[关联项目](projects.md)                            |
| `showSeries`                                   | 正文前的系列目录，关闭后仍能从系列页查找文章                       |
| `showSourceLink`                               | 有 `sourceLink` 时显示原文地址                                     |
| `showCover`                                    | 标题下方的封面，首页缩略图可继续展示                               |
| `showToc`                                      | 正文目录，关闭后标题本身的链接仍可用                               |
| `imageZoom`                                    | 正文图片查看器                                                     |
| `showShare`                                    | 文末分享按钮                                                       |
| `sharePoster`                                  | 文末的[海报下载](analytics.md#分享海报)，还需要开启 `showShare`    |
| `mermaid`、`plantuml`、`diagramControls`       | 两类[图表](extensions.md#用-plantuml-画时序图)和行内缩放工具       |

字数、阅读量、图注、上下篇、系列目录和原文链接默认开启。比如要保留上下篇和字数，关掉图注、系列目录、原文链接、阅读量和时效提示，可按下面的层级改原有字段，其他设置不动。

```yaml
apps:
  blog:
    post:
      showNavigation: true
      showWordCount: true
      showViews: false
      outdatedAfterDays: 0
      imageCaptions: false
      showSeries: false
      showSourceLink: false
```

旧文提示从 `updated` 算起，没填就用 `published`。满指定天数后显示，访问时会重新计算，无须每天构建。可以只在某篇教程的开头写 `outdatedAfterDays: 90`，或给游记填 `outdatedAfterDays: 0`。这里要填非负整数。图注的全站开关关掉后，单篇也不会再生成图注。

## 相关文章与随机推荐

下面这些字段放在 `apps.blog` 下，和 `post` 同级。

```yaml
isRelatedPostsEnabled: true
relatedPostsCount: 4
relatedPostsMode: smart
randomPostsCount: 0
```

`smart` 先找同分类、标签或标题有交集的文章。分数接近时，近期文章更靠前。`taxonomy` 只算分类和共同标签。`relatedPostsCount` 是上限，没有匹配时不显示这个栏目。

想在文末再放两篇随机文章，把 `randomPostsCount` 改成 `2`。两组推荐都会跳过当前文章、口令文章和草稿。随机推荐还会跳过上面已经选中的文章。构建时先选一批候选，浏览器打开页面时再从中抽取。关掉 JavaScript 也能读到构建时选好的链接。
