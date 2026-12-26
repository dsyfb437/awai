---
title: 排版预览
description: 用自己的 Markdown 试排首页和正文，下载外观配置。也可以单独比较布局和提示框。
order: 10
tool: preview
---

## 用自己的文章试排

打开[排版预览](https://azusaaa.com/awai/guide/preview/)，把几篇文章拖到「用自己的文章试排」里。手机上点「选择文件」。手边没有稿子，可以先看示例。

1. 选 `.md`、`.markdown` 或 `.mdx` 文件。标题依次取自 `title`、文首的一级标题、文件名。没写摘要时，取正文段落。试排时也会显示你选中的草稿。
2. 要看封面，把图片和文章一起选中。比如 `image: ./img/sea.jpg`，再选一张 `sea.jpg` 就行。也可以稍后单独补选图片。同名图片用最后选中的那一张。重新选择文章会换掉上一次的稿件和图片。
3. 点击文章标题看正文。用「归档」看标题排在一起的样子，再回到「文章」对比。手机上点「外观」调整字体、主题色、导航图标和布局。窄屏和两栏布局里封面放在上方，宽屏列表可以左右换位。

文件只在当前浏览器里读取。关掉试排窗口后，页面会清空选中的文章和图片。最多 20 篇文章，每篇不超过 1 MB。支持 JPG、PNG、WebP、GIF 和 AVIF，最多 40 张图片，连同文章共 32 MB。

试排只处理常用 Markdown。不会请求文章里的外链图片、打开文内链接或执行 HTML 和 MDX 组件。要核对公式、图表、代码高亮和自定义组件，请在自己的博客运行 `npm run dev`。

## 下载并应用外观

点「下载配置」，把 `awai-style.yaml` 放到博客的 `package.json` 旁边。先完成[初次设置](getting-started.md)，再在同一目录运行以下命令。需要 Awai 1.2 或更高版本。

```sh
npm run setup -- --appearance awai-style.yaml --dry-run
npm run setup -- --appearance awai-style.yaml
```

第一条只列出改动。第二条确认后才会写入 `site/config.yaml`，原件保存在 `.astro/setup/` 里。下载的文件只含外观设置，不含文章、图片或站点资料。使用后可以删掉它。

如果你单独设置过手机布局或标题字体，注意导入后手机布局会跟随电脑，标题字体会跟随正文。想保留原值，先从下载的文件里删去 `mobileLayout` 或 `heading` 那一行。重启开发服务，再看自己的首页。

## 只换布局和提示框

试排入口下面还有两组选项，方便单独复制某个布局或提示框的设置。它们和试排窗口各自独立。手机上也能比较两栏，实际首页在宽度不足 `36rem` 时会收成一列。

打开 `site/config.yaml`，找到 `apps.blog` 下已有的 `list` 和 `post`，分别改里面的 `layout` 和 `calloutTheme`。不要再粘贴第二份 `apps`。保存后重启开发服务。

- `layout` 可选 `list`、`grid`、`columns`。想让手机和电脑用不同的排法，见[首页与归档](site-and-navigation.md#首页与归档)。如果开了 `allowLayoutSwitch`，浏览器会记住读者上次的选择。用隐私窗口打开页面，再核对默认值。
- `calloutTheme` 可选 `github`、`obsidian`、`vitepress`、`docusaurus`。把下面两行放进自己的 Markdown 文章，就能在预览里核对效果。[更多提示框写法](writing.md#提示框)

```md
> [!TIP]
> 不填摘要时，文章列表会显示正文里第一段有文字的内容。
```

例如电脑上用网格，手机上用列表，文章里的提示框用 Obsidian 样式。

```yaml
apps:
  blog:
    list:
      layout: grid
      mobileLayout: list
    post:
      calloutTheme: obsidian
```

[返回配置速查](reference.md)
