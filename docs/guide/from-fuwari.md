---
title: 从 Fuwari 迁移
description: 核对文件夹文章、封面和跨文链接。
order: 14
group: 迁移
---

## 先检查文件名

假设 [Fuwari](https://github.com/saicaca/fuwari) 源码在 Awai 旁边的 `fuwari/`。保留 `src/content/posts/` 下的文件夹和图片。在 Awai 根目录运行预检。

```sh
npm run migrate -- --from fuwari --source ../fuwari
```

`src/content/posts/spring.md` 和 `src/content/posts/spring/index.md` 默认都会得到 `spring`。同名时报告会把两篇都标为待核对。检查旧网址，给其中一篇指定不同的 `slug`，再核对文内引用。

## 用一篇有图片的文章试试

```sh
npm run migrate -- --from fuwari --source ../fuwari --out ../trial-fuwari --check
```

1. `published` 只写年月日时保留原日期，`updated` 同理。旧站无偏移的时间默认按 UTC 解释，需要时传 `--timezone`。`draft: true` 仍为草稿。
2. 对照 `image` 和正文里的相对路径。文章旁的图片和 `public/` 里的站内图片会复制到新目录，外部地址仍由原图床提供。检查 `description`、`category`、`tags` 和 `lang`。
3. 打开原站和新站同一篇文章，检查另一篇文章的链接和小节锚点。原站用了部署子目录时加 `--old-base /blog/`，改过生成地址的规则时以实际网址为准。

最后[检查迁移报告和订阅](./migration.md)。站点导航、头像和第三方插件按新站的配置另行填写。
