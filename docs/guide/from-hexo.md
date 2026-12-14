---
title: 从 Hexo 迁移
description: 核对永久链接、文章日期、分类和资源目录。
order: 12
group: 迁移
---

## 先看原来的固定链接

假设 Hexo 源码放在 Awai 旁边的 `hexo/`。在 Awai 根目录运行以下命令，`--source` 指向含有 `_config.yml` 的目录。

```sh
npm run migrate -- --from hexo --source ../hexo
```

`source_dir` 未配置时读取 `source/_posts/` 和 `source/_drafts/`。旧网址参考 `url`、`root` 和 `permalink`，也会检查文章自己的 `permalink`。纯日期保留当天，有偏移的时间保留原时刻。无偏移的时间按 `_config.yml` 的 `timezone` 解释，未配置时用新站时区，也可以传 `--timezone Asia/Shanghai`。

例如原站路径是 `/blog/2024/05/12/spring/`，先看其中的 `blog` 是部署子目录还是固定前缀。Awai 的文章路径要有固定前缀和 `%slug%` 或 `%id%`。无法照搬的路径，记下新旧地址，发布时另外设置跳转。使用 `abbrlink`、自定义标签、分类变量或特殊文件名规则时，请对照旧站实际输出。

## 文章和图片

```sh
npm run migrate -- --from hexo --source ../hexo --out ../trial-hexo --check
```

- `date` 转为 `published`。`_drafts/`、`layout: draft` 或 `published: false` 会保留草稿状态。缺少日期的稿件先补日期。
- `categories: [生活, 出行]` 转成 `category: 生活/出行`。多条分类路径需要自己选定。`comments: false` 仍会关闭文章评论。
- 使用 `post_asset_folder` 时，把文章旁边的同名文件夹一起带来。常见的 `asset_img`、`asset_link` 和 `post_link` 简单写法会转成 Markdown。多参数标签和插件生成的内容要对照原页检查。
- `image` 或 `cover` 可以是单个图片路径。正文图片放入文章旁的 `media/`，下载文件放在 `public/awai-files/`。草稿里的下载文件先留在原站。

接下来[核对报告和评论](./migration.md)。原站规则可查 Hexo 的[文章头](https://hexo.io/docs/front-matter)、[固定链接](https://hexo.io/docs/permalinks)和[资源文件夹](https://hexo.io/docs/asset-folders)。
