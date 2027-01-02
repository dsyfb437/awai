---
title: 建站向导
description: 导入 Markdown 和图片，预览排版并下载博客。
order: 5
group: 入门
tool: preview
---

## 先看看首页

打开[建站向导](https://awai-demo.vercel.app/zh/setup/)，在「站点」里填站名，选首屏高度。在手机上点「预览」可收起设置，再点「设置」继续编辑。

- **无首屏**直接显示文章。想像演示站一样，在列表上方放一段简介和插画，选「简介与海景插画」。
- **半屏**能同时看到个人介绍和第一篇文章。
- **整屏**先显示个人介绍，点底部箭头进入文章列表。

半屏和整屏可以用海岸、小城或纯色背景，也可以在「首屏背景」里选「自定义图片」。选一张图就能用，想让深色模式显示另一张，再点「另选深色背景」。切到手机预览可以看图片两侧裁掉了多少。

支持 JPG、PNG、WebP 和 AVIF，每张背景图不超过 12 MB。向导在本机把长边限制在 2560 像素，随博客打包到 `public/images/`。下载后可以在 [`site/home.md`](site-and-navigation.md#个人首屏) 里换图。

署名留空时，首屏显示站名。头像会从中间裁成正方形，最长边 192 像素。

![在站点里选择半屏，预览海岸背景和第一篇文章](../preview/settings.webp)

## 用自己的文章试排

向导里有三篇示例。把 Markdown 和配图一起拖进预览，或者点「导入文章」（手机上点「导入」），就可以换成自己的文章。之前选的样式会保留。

在「外观」里选一套搭配，再调封面位置、字体和颜色。点文章标题进入正文，展开「正文排版」就能对照着调栏宽、字号和行距。改文章排列或封面位置时，预览会回到列表。

![在外观里把封面移到左侧](../preview/trial.webp)

「栏目」里按勾选顺序添加页面，排在文章和归档之后。超过三个时会收进下拉菜单。下载后可以[填写栏目内容](pages.md)。换到「作品集」等预设时，手动选过的栏目和首屏会保留。

预览支持公式、代码高亮和 `> [!TIP]` 等[提示框](writing.md#提示框)。外链图片、HTML 和 MDX 组件不会在这里加载或执行。图表、代码行号和折叠效果可以在本地构建后查看。

## 下载博客

点右上角「下载博客」。本地试用或用 GitHub Pages 时，网站地址可以留空。其他平台填完整地址，例如 `https://example.org/notes/`。

想从空站开始，直接点「下载 ZIP」。要带上自己的文章，先勾选稿件并补齐配图。下载前可以看到源码版本。标着 `main` 的样式会使用主分支的源码。

- 只打包你勾选的稿件和它们用到的配图。源码里保留了 `examples` 目录，方便切回演示模式。新站默认使用 `minimal` 预设，不会发布这些示例。
- 勾选的文章默认按草稿带走。勾选「将勾选的非草稿显示在正式站」后，原本公开的文章才会发表。原稿里已有的草稿仍是草稿。
- 只导入自己信任的文件。草稿不会出现在构建出的站点里，但把源码推到公开仓库，别人仍可看到草稿和图片。

解压 `awai-blog.zip`，打开 `awai/START.md`。里面有适合这份博客的预览命令。站名和外观已经写入 `site/config.yaml`，接下来可以[在本地预览](getting-started.md#用向导下载的博客)或[发布博客](deployment.md)。

向导一次导出一个语言版本。要发布译文，可以在解压后[增加第二种语言](languages.md)。导入文章时会保留 `lang` 和 `translationKey`。

## 稿件和配图

- 支持试排 `.md`、`.markdown` 和 `.mdx`。导出只收普通 Markdown，含 HTML、口令或私密标记的稿件请在本地处理。要保留旧博客的链接、自定义字段和目录结构，建议用[迁移工具](migration.md)。
- 标题取自 `title`、文首一级标题或文件名。没有日期时采用下载当天。保留摘要、分类、标签、封面和草稿状态。文件名适合作网址时沿用文件名，否则用 `post`，重名的依次加 `-2`、`-3`。每篇保存为 `src/content/posts/<标识>/index.md`。
- 如封面写作 `image: ./img/sea.jpg`，选中 `sea.jpg` 即可。补选图片会按文件名匹配，请先给不同的同名图片改名。图片放在文章的子目录里，路径不要有 `../`。原有 HTTP 或 HTTPS 图片链接会保留，发布前请自行核对。
- 一次最多 20 篇文章，每篇 1 MB 以内。可选 40 张 JPG、PNG、WebP、GIF 或 AVIF，连同文章共 32 MB。多篇共用的图片会分别写入各篇目录，导出时合计上限为 40 MB。

选中的文件留在浏览器里。点击下载时会向演示站取一份空白源码包，浏览器在本机写入设置和稿件。关闭预览后清空选中的文件，想保留改动请先下载。

![在手机宽度和深色背景上预览正文](../preview/measure.webp)

## 给一篇公开文章加试排链接

可以直接打开[示例列表](https://awai-demo.vercel.app/zh/setup/#try-sample)，或试排[《坐哪边能看见海？》](https://awai-demo.vercel.app/zh/setup/?post=by-the-sea#try-sample)。

如果在自己的博客里启用了文档栏目，向导仍在 `guide/preview/`。网址末尾加 `#start` 可以先看说明。

要换成自己的公开稿件，可以单独指定一份文件。

1. 在演示站的 `public/` 下新建 `sample.json`。把正文和配图对应关系写成下面的格式。只放愿意公开的内容，配图使用同一站点的路径。没有配图时可省略 `images`。
2. 在构建环境中设置 `AWAI_TRY_ARTICLE=/sample.json`。使用模板自带的 GitHub Pages 工作流时，在仓库的 Settings → Secrets and variables → Actions → Variables 中新建同名变量，值填 `/sample.json`。部署在子目录下时，写完整路径，例如 `/notes/sample.json`。
3. 重新构建后，链接到该站的 `guide/preview/#try-article`。向导只读取上一步指定的文件，网址参数不能用来指定其他稿件。

```json
{
  "markdown": "# 海边\n\n![站台](platform.jpg)",
  "images": { "platform.jpg": "/media/platform.webp" }
}
```

## 下载并应用外观

已有博客，打开「外观」，点「只下载外观配置」。把 `awai-style.yaml` 放到博客的 `package.json` 旁边，再在同一目录运行以下命令。自定义颜色和正文排版需要 Awai 1.4 或更高版本。

```sh
npm run setup -- --appearance awai-style.yaml --dry-run
npm run setup -- --appearance awai-style.yaml
```

第一条只列出改动。第二条确认后才会写入 `site/config.yaml`，原件保存在 `.astro/setup/` 里。外观文件不含站名、头像、栏目和稿件。使用后可以删掉它。

如果单独设置过手机布局或标题字体，导入后手机布局会跟随电脑，标题字体会跟随正文。想保留原值，先从下载的文件里删去 `mobileLayout` 或 `heading` 那一行。重启开发服务，再看自己的首页。

## 只换布局和提示框

在[建站向导的下方](https://awai-demo.vercel.app/zh/setup/#首页布局)可以比较首页布局和提示框样式。手机上也能比较两栏，实际首页在宽度不足 `36rem` 时会收成一列。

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
