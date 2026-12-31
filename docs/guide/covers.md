---
title: 封面图片
description: 本地图片、随机图源和封面缓存。
order: 10
group: 功能配置
---

## 三种封面来源

| 用途               | 填写方法                                                                            |
| ------------------ | ----------------------------------------------------------------------------------- |
| 图片跟文章一起保存 | 在文章旁建 `images/`，文首填 `image: ./images/desk.webp`                            |
| 多篇文章共用一张图 | 图片放在 `public/media/`，文首填 `image: /media/desk.webp`。也可以填完整 HTTPS 网址 |
| 未设封面时自动选图 | 在 `site/services.ts` 的 `randomCoverProviders` 中填入图源地址。留空时只显示文字    |

[坐哪边能看见海？](https://awai-demo.vercel.app/zh/posts/by-the-sea/)用的是文章旁的 `./images/coast.webp`。这种写法会在构建时生成多种尺寸，浏览器按显示宽度选图。[用 RSS 看博客](https://awai-demo.vercel.app/zh/posts/rss-reader/)和相册共用 `public/media/evening.webp`，这类文件会原样发布，建议放进去之前先压缩。

列表是否显示封面由 `apps.blog.list.showCovers` 决定。只想在首页显示图，在 `apps.blog.post` 里设 `showCover: false`。

### 随机封面什么时候换

在 `site/config.yaml` 里设置 `apps.blog.randomCoverMode`。写过 `image` 的文章优先用自己的封面。

- `build` 在构建时尝试解析图源直链。用 `npm run build` 和 `npm run preview` 检查这次构建的结果。
- `cache` 在构建时下载一张图，按 16∶9 裁切，生成多种宽度的 WebP。列表缩略图和文章页可以用同一张图，浏览器按显示宽度和屏幕像素密度选尺寸。
- `refresh` 在访问时请求图源。图源有缓存时，刷新也可能得到同一张图。
- `off` 暂停随机图，保留已填的地址。

开发预览会由浏览器直接请求图源。配置多个地址时，后面的地址按顺序备用。

### 把随机封面放到自己的站上

1. 在 `site/services.ts` 找到 `randomCoverProviders`，填入允许保存并公开分发的 HTTPS 图源。图源应直接返回静态 JPG、PNG、WebP 或 AVIF，或在同一来源内重定向。地址也会作为备用链接写进网页，请勿填写密钥。
2. 把 `site/config.yaml` 里已有的 `randomCoverMode: build` 改成 `randomCoverMode: cache`。保留文章的 `image: api` 或省略 `image`。
3. 运行 `npm run build` 和 `npm run preview`，打开浏览器的网络面板。缩略图应来自本站的 `_astro/cover-*.webp`。如果图片仍来自外站，检查构建日志中的 `[covers]`。

每张图最多 8 MiB、3600 万像素，输出宽度最大 1440 像素，小图不会放大。连续构建会复用 `.astro/awai-covers/` 里的图片。满 7 天后的第一次构建尝试换图，失败就沿用旧图。第一次构建没有缓存时，会依次尝试前三个图源。都不可用时保留浏览器的备用链接。

模板自带的 GitHub Pages 工作流会在 `cache` 模式下保存这个目录。已有工作流和其他部署平台需要自行缓存 `.astro/awai-covers/`。清除该目录后重新构建，可以提前换图。只发布 `dist/` 即可。
