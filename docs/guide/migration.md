---
title: 迁移前的准备
description: 用旧站副本检查文章、附件和网址，确认后再合入新站。
order: 11
group: 迁移
---

先把旧站源码和图片一起备份。把新装的 Awai 和旧站放在同一个父目录里，以下命令都在 Awai 根目录执行。只有生成好的 HTML 时，先回原来的仓库找 Markdown。

## 先选原来的写作工具

- [Hexo](./from-hexo.md) 会读取 `_config.yml`、`source/_posts` 和 `source/_drafts`。
- [Firefly](./from-firefly.md) 和 [Fuwari](./from-fuwari.md) 从 `src/content/posts` 读取文章。只迁自己的文章，先移开模板自带的稿件。

按[安装步骤](./getting-started.md)装好依赖，在 `site/config.yaml` 确定新站的域名、子目录、时区和 `apps.blog.post.permalink`。只想导入自己的文章时选 `minimal`。用自己信任的源码和附件测试，尤其要检查原文里的 HTML、脚本和 SVG。

## 预检和试迁有什么区别

以放在 `../old` 的 Firefly 博客为例。先运行第一条命令，它只打印计划。核对草稿和网址后再运行第二条，输出到独立目录，并在临时副本里试构建。

```sh
npm run migrate -- --from firefly --source ../old
npm run migrate -- --from firefly --source ../old --out ../trial --check
```

把 `firefly` 换成 `hexo` 或 `fuwari` 即可检查另两种来源。命令不会运行旧站的脚本，也不会把导入的文件直接写进新站。试构建会检查日期、地址、RSS 和 Atom。

`../trial` 必须是一个还不存在的目录，父目录应已存在。它要放在新旧站以外。想再试一次就换个名字。`--json` 可以把终端报告改成 JSON，直接保存时用 `npm run --silent migrate -- ...`。

打开 `../trial/migration-report.json`，先看 `review`，再按文件名查 `entries`。

| 状态     | 输出                                               |
| -------- | -------------------------------------------------- |
| `public` | 以公开文章输出。对照旧站确认确实要发布。           |
| `draft`  | 保留 `draft: true`。公开的源码仓库中仍能读到草稿。 |
| `review` | 跳过此项。原因见 `errors`，解决后从原稿重试。      |

`notes` 列出需要核对的扩展语法、额外字段和未匹配的链接。`assets` 列出附件的原路径和新路径。有待核对项时命令以 2 退出，其余符合条件的文件仍会写出。输入错误或构建失败时以 1 退出。`verified: true` 只表示这批已输出的文章通过试构建，仍需查看跳过的项目。

只处理 UTF-8 的 `.md`。口令或私密文章、日期不明确、未来才发布的非草稿、重名路径、缺失的本地图片和指向草稿的公开文章都要先核对。原站通过插件或全站配置限制访问时，迁移器看不到这些规则，请事先移开相关稿件。外部图片保留链接。检查报告中提到的 HTML、嵌入组件、双链和自定义短代码。

## 何时合入

1. 先对照 `oldPath` 和 `newPath`。新地址包含新站的子目录，旧地址按原配置推算。用旧站的站点地图或线上页面核实。优先保留原地址，变动的地址在托管平台设置跳转，工具不会代写规则。
2. 找一篇有旧评论的文章，核对[评论服务](./services.md)用的是路径、完整网址还是讨论 ID。路径变化时先在服务端迁移对应记录，或继续保留旧地址。网页跳转本身不会搬动评论。
3. 把选中的 `src/content/posts/` 子目录和所需的 `public/awai-files/` 附件合并到新站相同位置。保留原有文件。迁移报告留在本地，里面也有私密稿件的文件名。
4. 运行 `npm run doctor` 和 `npm run preview`。打开图文、代码和一篇有跨文链接的旧稿，确认草稿不在首页、搜索和订阅里。核对 `rss.xml` 和 `atom.xml`，再按[部署步骤](./deployment.md)发布。
