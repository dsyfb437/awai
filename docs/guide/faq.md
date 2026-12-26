---
title: 常见问题
description: 找不到文章、改了设置没生效，或部署后图片打不开时，从这里查起。
order: 15
group: 查阅
aliases: [常见问题, 排查问题]
---

## 首页上还有示例文章

检查 `site/config.yaml` 里的 `site.preset`。改成 `minimal` 后重启开发服务。`demo` 会同时展示示例和你自己的公开文章，无需删除模板里的图片和文章。

## 首页没有我的文章

1. 确认文件在 `src/content/posts/` 下。`minimal` 不收录顶层 `examples/` 中的稿件。
2. `npm run new-post` 生成的文章默认带有 `draft: true`。要先看草稿，运行 `npm run dev:drafts`，从终端里的「草稿入口」进入。准备发表时再改成 `draft: false`。
3. 检查文首的 `title` 和 `published`。归档里能找到、首页上找不到时，看看发布日期和分页。新建一篇日期较早的文章，它也会排在后面。

## 向导里能看见，下载的博客里却没有

打开解压目录里的 `START.md`。如果下载的是 `awai-style.yaml`，它只有外观。要带走自己的文章，回到向导点「下载博客」，勾选文件再下载。稿件默认保存为草稿，运行 `npm run dev:drafts` 可以先看。示例文章会隐藏。

提示缺少配图时，补选文章里引用的本地图片。两张不同的图片同名，先给其中一张改名并更新文章里的路径。含 HTML、MDX 组件或口令的稿件，请在本地按[写作指南](writing.md)添加。

## 搜不到刚写的文章

全文索引在构建时生成。先按上面的方法确认文章已经发表，再运行 `npm run doctor` 和 `npm run preview`。在预览站搜索正文里的一句话。若仅线上搜不到，检查发布目录中有没有 `pagefind/`，并确认服务器能正确返回里面的文件。

## 首页正常，文章或图片却是 404

假设实际地址是 `https://example.org/notes/`，在 `site/config.yaml` 里应当分开写域名和路径。

```yaml
site:
  site: https://example.org
  base: /notes/
```

检查生成的 `dist/rss.xml`。文章地址应当包含一次 `/notes/`。如果只有某几张图片丢失，检查文件名大小写和随文图片的相对路径。见[部署与发布](deployment.md#发布前检查)。

## 建站时填了简介，首页看不到

打开 `site/config.yaml`，确认 `metadata.description` 有内容，再把 `apps.blog.list.showDescription` 改为 `true`。保存后重启预览，简介会出现在「文章」下面。每篇文章自己的摘要请填在文首的 `description` 里。

## 改了首页布局，页面还是原样

重启开发服务，再用隐私窗口打开首页。`allowLayoutSwitch` 开启后，浏览器会记住读者上一次的选择。只有手机上不同，就检查 `mobileLayout` 和[窄屏布局](site-and-navigation.md#首页与归档)。

## 导航里没有刚开的栏目

`minimal` 读取 `site.sections`。先在浏览器里直接打开[栏目地址](pages.md#开放要用的栏目)。如果能打开，检查默认菜单中的「栏目」和 `site/navigation.ts` 中的自定义链接。如果显示 404，核对栏目键并重新构建。

## 其他人看不到我发的留言

下载的模板默认只在当前浏览器里演示留言。[Awai 演示站](https://azusaaa.com/awai/guestbook/)单独接了 Twikoo，那里提交的留言会公开显示。接入[评论服务](services.md#选择评论服务)后，核对 `site/services.ts` 中的服务地址、账号设置和 `commentOrder`，重新构建并用另一台设备测试。浏览器里已有的演示留言不会自动上传。

## 番组计划还在显示示例

核对 `site/sections.ts` 里的 `bangumi.userId` 和条目可见性。`dynamic` 在浏览器中请求，`static` 要重新构建。再检查[收藏分类和状态](collections.md#接入番组计划)。

## 还有问题

可以[提交问题](https://github.com/dsyfb437/awai/issues/new/choose)。写明 `package.json` 中的版本、`node -v` 的输出、运行的命令和第一条报错。配置只贴复现所需的几行，删掉密钥和私人地址。
