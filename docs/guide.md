## 本地预览

从 [Awai 的发布页](https://github.com/dsyfb437/awai/releases) 下载源码。解压后，在有 `package.json` 的目录打开终端。需要 Node.js 22.22.3 或更高版本。

```sh
npm ci
npm run dev
```

打开终端显示的地址。编辑 Markdown 后保存，预览会自动更新。

## 配置站点

第一次用 Awai 写自己的博客，可以先把 `site/preset.ts` 里的 `'demo'` 改成 `'minimal'`，然后重启预览。主导航只显示文章、归档和关于。演示文章放在 `src/content/posts/examples/`，只在 `demo` 模式下收录；你写在 `src/content/posts/` 其他位置的文章，两种模式都会收录。精简模式也会关掉演示留言、关于页的示例卡片和建站记录。

打开 `site/config.yaml`，填写博客名、作者和正式域名。首页介绍在同一个文件的 `metadata.description` 下。

```yaml title="site/config.yaml"
site:
  name: 我的博客
  author: 你的名字
  site: 'https://example.org'
  base: '/'
  trailingSlash: true
```

| 要改的内容                         | 文件和设置                                                 |
| ---------------------------------- | ---------------------------------------------------------- |
| 首页每页文章数、默认明暗模式       | `site/config.yaml` 的 `apps.blog.postsPerPage`、`ui.theme` |
| 导航顺序、菜单名称、页脚图标       | `site/navigation.ts`                                       |
| 关于、友链、动态、相册、番组等栏目 | `site/sections.ts` 的 `enabledSections` 和各栏目数据       |
| 代码配色、长代码折叠行数           | `site/code.ts`                                             |
| 文章页显示的许可协议               | `site/settings.ts` 的 `license`                            |

`site/site.css` 里的 `--aw-font-heading` 控制标题字体，`--aw-color-link` 分别在浅色和深色模式下设置。想让正文每行短一点，可以把 `--aw-reading-width` 从 `43rem` 改成 `40rem`，文章标题、正文和页尾标签会一起对齐。

要关掉一个栏目，从 `enabledSections` 列表移除它的键，再重新构建。菜单和该栏目的页面会一同移除。发布自己的博客时，也可以这样关闭 `guide`。

分类和标签可以分别关闭。把 `site/config.yaml` 里的 `apps.blog.category.isEnabled` 或 `apps.blog.tag.isEnabled` 改成 `false`，重新构建后，对应的索引页和导航入口会移除，文章上的分类名或标签会显示为普通文字。

## 写第一篇文章

在 `src/content/posts/` 新建 `hello.md`。开头两行 `---` 之间写文章信息，下面写正文。

```markdown title="hello.md"
---
title: Hello World
published: 2026-12-05
category: 随笔
---

这是我的第一篇文章。
```

保存后打开 `/posts/hello/`。作为草稿时加上 `draft: true`，准备发表时删掉这一行。

`description` 是首页摘要，`tags` 是标签列表。要把几篇文章连起来读，给它们填相同的 `series`，再用 `seriesOrder` 从 1 起排序。文章有改动时可以补上 `updated` 日期。

## 接入服务

- **评论**　在 `site/services.ts` 配置 `twikoo.envId`，或填入 Giscus 的仓库和讨论分类信息。演示站自带的留言只保存在当前浏览器。要关闭演示留言，在 `site/sections.ts` 把 `demoComments` 设为 `false`。
- **统计**　在 `site/services.ts` 填入 Umami 的 `scriptUrl` 和 `websiteId`，并把 `site/config.yaml` 的 `site.site` 设为正式域名。
- **随机封面**　在 `site/services.ts` 的 `randomCoverProviders` 填图片服务地址，文章未指定封面时会用到它。选择构建时确定图片或访问时请求图片，在 `site/config.yaml` 修改 `apps.blog.randomCoverMode`，可选 `build` 和 `refresh`。
- **动态与番组**　默认读取演示数据。在 `site/sections.ts` 的 `activity` 配置自己的 Memos 或 JSON 来源，在 `bangumi.userId` 填自己的番组计划账号。
- **资料卡**　在同一文件的 `profile.cards` 填主页地址 `href` 和卡面 `image`。如果有动态生成卡面的服务，把它填在 `live`，打开关于页时会重新请求。

## 发布到静态托管

### GitHub Pages

仓库自带部署工作流。在 **Settings → Pages → Source** 选择 **GitHub Actions**，然后推送到 `main`，或从 **Actions → Deploy to GitHub Pages** 手动运行。工作流读取 Pages 的实际地址，自动处理仓库子路径。以后换成自定义域名，重新运行一次即可。

### 其他静态托管

```sh
npm run build
npm run preview
```

这次预览的是 `dist/` 里的成品，包括全文搜索索引、RSS、Atom 和站点地图。把 `dist/` 里的内容上传到静态托管即可。

如果访问地址是 `https://example.org/notes/`，将 `site.site` 设为 `https://example.org`，`site.base` 设为 `/notes/`。如果放在域名根目录，`base` 填 `/`。

## 更新主题

用 **Use this template** 建站后，自己的仓库有独立的提交记录。升级前先提交手头的改动，在新分支里操作。第一次更新可以给主题仓库取一个远端名。

```sh
git switch -c update-awai
git remote add awai https://github.com/dsyfb437/awai.git
git fetch awai --tags
```

从[发行记录](https://github.com/dsyfb437/awai/releases)找到当前版本和目标版本，先看这两个标签之间改了哪些文件。下面用 beta.2 升到 beta.3 举例。

```sh
git diff --name-status v0.1.0-beta.2 v0.1.0-beta.3
```

想单独同步一项改动，可以只取对应文件的差异。下面取的是文章标签组件对标签开关的支持。两边都改过同一行时，Git 会标出需要手动合并的位置。

```sh
git diff --binary --output=.git/awai-update.patch v0.1.0-beta.2 v0.1.0-beta.3 -- src/components/blog/Tags.astro
git apply --3way .git/awai-update.patch
```

完整升级时也要对照配置和依赖的改动。`site/` 里的账号、域名、栏目，以及 `src/content/` 里的文章都以自己的为准。合并依赖变更后运行 `npm ci`，再依次运行 `npm run check`、`npm run build`、`npm run check:demo`，最后用 `npm run preview` 打开成品。

从 beta.3 升级时，随主题附带的五篇示例和配图移进了 `src/content/posts/examples/`。如果曾用某篇示例改写自己的文章，保留自己那份和原网址，移除占用同一 `slug` 的演示副本。
