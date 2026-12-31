---
title: 相册
description: 指定封面，按目录收图或添加外部照片。
order: 17
group: 页面配置
---

在 [`site.sections`](pages.md) 加入 `gallery`。在 `site/sections.ts` 编辑 `albums`。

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

## 从文件夹读取照片

新建 `public/gallery/winter/`，往里放 JPG、PNG、WebP、AVIF 或 GIF。把上面那一项的 `photos` 换成 `scan: true`。文件名用作说明，名为 `cover.webp` 等的封面排在前面，其余按文件名排序。同时写了 `photos` 时，手填照片排在自动收集的照片前面。

## 外部照片

外部照片可以在同一目录的 `urls.txt` 中列出。每行写一条 HTTPS 网址，后面可以加空格和说明。空行、以 `#` 开头的注释和重复网址会跳过。构建不会下载这些图片。

```txt
https://example.org/images/winter.webp 雪后的街道
```

`public/` 下的文件会随站点一起发布，`urls.txt` 也在其中。不要写私有链接或带访问凭证的网址。
