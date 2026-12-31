# 功能索引

适用于 `1.9.0`。[1.0 兼容范围](guide/compatibility.md)列出了运行环境、文章字段和默认网址。安装和配置见[使用手册](guide.md)，演示站上的同一份手册在 `/guide/`。

| 功能                                                        | 演示入口                                                                                                                     |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 初始化与空站                                                | [第一次建站](guide/getting-started.md#从空博客开始)，运行 `npm run setup`，或编辑 `site/config.yaml`                         |
| 外观和阅读                                                  | [自选主题色、头像、栏宽、字号和行距](guide/site-and-navigation.md#配色栏宽和明暗模式)                                        |
| 首页介绍和精选文章                                          | [编写 `site/home.md`](guide/site-and-navigation.md#在首页写几句话) · [加一个自己的组件](guide/customization.md#只在首页显示) |
| 反向链接和项目日志                                          | [引用本文](guide/writing.md#谁引用了这篇文章) · [关联文章和项目](guide/pages.md#添加项目)                                    |
| 分类和标签订阅                                              | 在 `/categories/` 或 `/tags/` 选择 RSS 或 Atom                                                                               |
| 音乐播放器、LRC 歌词、海鸥、Live2D 和 Spine                 | [在导航栏试用播放器](https://awai-demo.vercel.app/zh/) · [歌单](guide/widgets.md) · [看板娘](guide/companion.md)             |
| 个人扩展                                                    | [独立样式表、全站脚本、页脚装饰和文章交互](guide/customization.md)                                                           |
| 查找设置与试排                                              | [按名称或用途查配置](guide/reference.md) · [在线建站、试排和下载博客](guide/preview.md)                                      |
| 检查与部署                                                  | [检查配置、文章和站内引用](guide/deployment.md#发布前检查) · [常见问题](guide/faq.md)                                        |
| 随文封面、共用封面、随机图缓存与纯文字列表                  | `/posts/by-the-sea/` · `/posts/rss-reader/` · [封面设置](guide/writing.md#三种封面来源)                                      |
| 目录、小节链接、图像放大、表格、行内与独立公式              | `/posts/markdown/`                                                                                                           |
| Wiki 链接、站内文章卡片、Mermaid、PlantUML 与 9 个 MDX 组件 | [写法与开关](guide/extensions.md)，在 `/posts/markdown-extensions/` 看效果                                                   |
| 提示框、代码分组、折叠与复制、组图、剧透、仓库卡            | `/posts/markdown-extensions/`                                                                                                |
| 阅读与订阅                                                  | `/posts/rss-reader/`、`/rss.xml`、`/atom.xml`                                                                                |
| 评论和留言                                                  | `/posts/comments/`、`/guestbook/`                                                                                            |
| 口令文章                                                    | `/posts/sealed/`，演示口令为 `paper`                                                                                         |
| 分页、归档、分类和标签                                      | `/`、`/2/`、`/archive/`、`/categories/`、`/tags/`                                                                            |
| 界面语言、译文配对和独立的搜索索引                          | [简体中文、繁體中文、English、日本語](guide/languages.md)                                                                    |
| 本地字体与按需裁剪                                          | [字体设置](guide/site-and-navigation.md#界面语言和字体)                                                                      |
| 分享海报                                                    | [文末的海报按钮](guide/services.md#分享海报)，下载带文章二维码的 PNG                                                         |
| 提示框样式和代码语言图标                                    | [写作设置](guide/writing.md#提示框)，示例见 `/posts/markdown-extensions/`                                                    |
| 文章字数、图注与上下篇                                      | `/posts/markdown/` 的标题上方、正文插图和页末                                                                                |
| 置顶、原文链接和旧文提示                                    | 见[写作设置](guide/writing.md)，旧文提示默认满 30 天显示                                                                     |
| Twikoo、Waline、Artalk 阅读量                               | [配置正式评论服务](guide/services.md)后在文章标题上方显示，演示留言不计数                                                    |
| 系列和相关文章                                              | [写作指南](https://awai-demo.vercel.app/zh/series/writing/)、正文前的折叠目录和页末的相关链接                                |
| 全文与小节搜索                                              | `/search/?q=长代码折叠`，点击结果即可跳到对应段落                                                                            |
| 文章分享和分享图                                            | 文章页尾的分享按钮、`/og/markdown.png`                                                                                       |
| 关于页、资料卡、建站时间线和统计                            | `/about/`、`/api/site-stats.json`                                                                                            |
| 项目、封面和多组链接                                        | `/projects/`，可按状态筛选                                                                                                   |
| 动态、年份筛选、动态图集和单条留言                          | `/dynamic/`、`/api/dynamic.json`                                                                                             |
| 相册、图片灯箱和键盘翻页                                    | `/gallery/`                                                                                                                  |
| 番组计划、收藏状态和分类                                    | `/bangumi/`                                                                                                                  |
| [友链布局、分类与随机排序](guide/pages.md)、书签和支持页    | `/friends/`、`/booknav/`、`/sponsor/`                                                                                        |
| 订阅说明、站点地图和公开索引                                | `/rss/`、`/atom/`、`/sitemap-index.xml`、`/llms.txt`、`/api/allPostMeta.json`                                                |

演示站的文章封面、动态、关于页资料卡和示例收藏都在本地。《Markdown 扩展写法》里的仓库卡和 `GithubStats` 在接近视口时读取公开仓库和用户资料。Twikoo、Giscus、Waline、Artalk、Disqus、Umami、随机封面、Memos、Bangumi 和外部卡面服务的配置位置见[评论、访问统计与订阅](guide/services.md)和[动态与番组收藏](guide/collections.md)。

从 [Hexo](guide/from-hexo.md)、[Firefly](guide/from-firefly.md) 或 [Fuwari](guide/from-fuwari.md) 导入文章时，`npm run migrate` 支持[只读预检和副本试建](guide/migration.md)。

命令行可以[新建、预览文章草稿](guide/getting-started.md#先在本地看草稿)和[动态草稿](guide/collections.md#用文件写动态)。[首页布局](guide/site-and-navigation.md#首页与归档)可选列表、网格或分栏，归档可按年份折叠。[写作设置](guide/writing.md)中还有邮箱编码、仓库统计和随机推荐。

文章支持 `draft`、`updated`、单篇署名、独立许可和 `comment: false`。口令文章的标题、摘要和提示公开，公开文章统计排除有口令的稿件。相册中的原图可单独访问。
