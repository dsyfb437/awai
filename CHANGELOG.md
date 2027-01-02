# 更新记录

## [v1.12.0](https://github.com/dsyfb437/awai/releases/tag/v1.12.0) · 2027-01-02

- [建站向导](docs/guide/preview.md)可以直接试三种首屏。半屏和整屏都可以从本机选背景图，深色模式可单独配图。图片随博客一起下载。点「下载博客」时再填网址、勾选文章。已有博客可以在「外观」里单独保存配置。
- [个人首屏](docs/guide/site-and-navigation.md#个人首屏)支持无首屏、半屏和整屏。海岸和小城随本地时间变化，也可以用纯色或自己的图片。从第二页返回时直接回到文章列表。已有博客无需改配置。
- 导航文字换行时，首屏背景仍从页面顶部开始。点击向下箭头，文章会停在导航栏下方。
- 修复首页简介链接到 `/rss.xml` 时，文件名后多出斜杠导致构建失败的问题。
- README 和安装指南的正式版下载链接跟随建站向导使用的版本。
- [动态图标](docs/guide/icons.md)可在文档站预览并复制。顶栏链接、菜单按钮和下拉菜单项都可以直接配置 `icon: 'awai:book'` 等预设。
- [下拉菜单](docs/guide/navigation.md#菜单图标)和栏目标题共用图标。顶栏和下拉菜单可以分别控制图标显示。桌面端同组有六项或更多入口时自动分成两列，支持方向键切换和 Esc 收起。
- 首页海景和文章列表共用一条分隔线。调整窗口高度时，首篇文章的位置不再突然跳动。想用纯文字分栏，可以在 `site/home.md` 中设置 `opening: split`。已有站点默认保留原排版。
- 在 [`site/home.md`](docs/guide/site-and-navigation.md#首页插画) 里写 `illustration: shoreline` 就能用演示站的海景，也可以换成自己的日间和夜间插画。
- 文章标题滚出屏幕后，[固定导航栏](docs/guide/navigation.md#阅读时的导航)会显示标题和阅读进度。桌面端点击标题可以重新打开菜单。
- 升级时会核对两个版本之间的官方改动，减少从 GitHub 模板或向导建站时遇到的误报。已有的 1.11.0 博客可以使用[独立升级脚本](docs/guide/compatibility.md)。

## [v1.11.0](https://github.com/dsyfb437/awai/releases/tag/v1.11.0) · 2026-12-31

- [演示站](https://awai-demo.vercel.app/)和[文档站](https://awai-docs.vercel.app/)分开了。演示站搜索文章和栏目，文档站可以搜章节、配置名和小节。旧版手册链接仍能打开。
- 中英文文档按入门、基础配置、功能配置、页面配置和迁移等分组。评论和统计分开写，友链、相册、封面、播放器和看板娘都可以从目录直接打开。
- [建站向导](https://awai-demo.vercel.app/setup/)有了独立入口。使用说明在新标签页打开，回到向导后可以继续编辑。示例和文档下载的模板来自同一份源码。
- 演示站首页的第一篇文章和后续文章使用相同的标题和封面尺寸。音乐、语言和文档站 GitHub 图标补上了交互动画，遵循系统的减少动态效果设置。
- 普通博客沿用 `npm run build` 和 `dist/`，已启用的站内手册也可以继续用。[验证记录](docs/verification.md) · [English docs](https://awai-docs.vercel.app/en/)

## [v1.10.0](https://github.com/dsyfb437/awai/releases/tag/v1.10.0) · 2026-12-31

- 双语和多语言站点都用同一个语言菜单。当前语言旁有对勾。文章没有译文时，菜单会标明链接通往对应语言的首页。单语言站点仍然隐藏入口。
- Giscus、Waline 和 Artalk 可以跟随页面语言。新模板默认开启，已有站点保留原设置。Artalk 客户端更新到 2.11.0，日语和繁体中文语言包按需加载。
- 修复手机上多个评论页签超出屏幕、Giscus 入口脚本首次加载失败后点重试没有重新请求的问题。
- 更新中英文手册和预览图，方便对照同一组文章在列表、网格和无封面列表中的效果。
- [语言与译文](docs/guide/languages.md) · [评论设置](docs/guide/services.md) · [English guide](docs/en/guide/services.md) · [验证记录](docs/verification.md)

## [v1.9.0](https://github.com/dsyfb437/awai/releases/tag/v1.9.0) · 2026-12-28

- 导航栏可选音乐播放器。支持歌单、进度、音量、循环方式和 LRC 同步歌词。用站内链接打开下一篇文章时，音乐会接着放。
- 看板娘可以用内置海鸥，也可以接自己的 Live2D 或 Spine 模型。可设置位置、点击动作、对话和小屏隐藏。读者关掉后，浏览器会记住选择。
- 调整带播放器的英文导航间距。修复英文搜索按钮断行，以及从目录跳到小节时标题上沿被导航遮住的问题。
- 浏览器禁止本地存储时也可以切换明暗模式，站内翻页时保留当前选择。
- 两项默认关闭，分别在 `site/widgets.ts` 启用。升级旧站可以不加这个文件。官方演示站提供两段试听，打开页面不会自动播放。
- [中文配置](docs/guide/widgets.md) · [English guide](docs/en/guide/widgets.md) · [预览图](docs/preview/widgets.webp)

## [v1.8.0](https://github.com/dsyfb437/awai/releases/tag/v1.8.0) · 2026-12-28

- 友链页可以选两栏或三栏。宽屏下多放一栏，手机依旧一栏。
- 同一家博客可以出现在多个分类里。支持指定分类按钮的顺序，也可以关掉按钮，只保留搜索。
- 友链支持每天随机、每次打开随机、构建时随机和固定顺序。权重仍然有效。搜索和筛选不会打乱顺序。
- 旧版的 `group` 和 `shuffleFriends: true` 继续生效。[中文配置](docs/guide/pages.md) · [English guide](docs/en/guide/pages.md) · [演示](https://azusaaa.com/awai/friends/)

## [v1.7.2](https://github.com/dsyfb437/awai/releases/tag/v1.7.2) · 2026-12-28

- 修复动态和番组计划在生产构建中可能重新渲染一次的问题。压缩 HTML 时保留组件内的空格和注释，避免 Svelte 接管页面时提示 `hydration_mismatch`。
- 修复关闭试排后立即打开另一份示例时，预览偶尔没有出现的问题。
- 继续使用 Astro 7.5.3。已有站点无需修改配置。

## [v1.7.1](https://github.com/dsyfb437/awai/releases/tag/v1.7.1) · 2026-12-28

- 更新到 [Astro 7.5.3](https://github.com/withastro/astro/releases/tag/astro%407.5.3)。构建时至少需要 Node.js 22.23.4，推荐用 Node.js 24。
- 补全 Markdown 代码块里嵌套的 Elixir 语法，修复构建时找不到 `elixir-heex` 的警告。
- 已有站点在更新后运行一次 `npm ci` 即可。文章、配置和网址保持原样。

## [v1.7.0](https://github.com/dsyfb437/awai/releases/tag/v1.7.0) · 2026-12-27

- [首页](docs/guide/site-and-navigation.md#在首页写几句话)可以写简介、放链接、挑几篇旧文。精选保留自己的顺序，文章列表照常翻页。另有可选的 `site/extensions/Home.astro`。无封面列表调整了宽屏排版，设置一次头像就能在导航、页脚、浏览器标签页和自动分享图上使用。
- [系列](https://azusaaa.com/awai/series/writing/)有了单独的网址、简介和封面。文章末尾能看到哪些文章引用了它。给文章写上 `project`，可以从项目页回到开发记录。
- 可以在分类页和标签页单独订阅某一项的 RSS 或 Atom。
- [向导](https://azusaaa.com/awai/guide/preview/#try-sample)提供日常随笔、技术博客和作品集三种起点，试排时可以看公式、代码高亮和提示框。
- 修复子目录部署且关闭网址尾斜杠时，首页可能反复重定向的问题。
- [中英文手册和预览图](docs/assets.md) · [验证记录](docs/verification.md)

## [v1.6.0](https://github.com/dsyfb437/awai/releases/tag/v1.6.0) · 2026-12-27

- 没有稿子在手边时，可以[直接用三篇示例试排](https://azusaaa.com/awai/guide/preview/#try-sample)。也可以[给一篇公开文章加试排链接](docs/guide/preview.md#给一篇公开文章加试排链接)。改字体时留在正文，改排列或封面位置时回到列表。
- 随机封面新增可选的 [`cache` 模式](docs/guide/writing.md#把随机封面放到自己的站上)。构建时生成多种尺寸的 WebP。图源暂时打不开时，优先用上次保存的图。已有博客沿用原设置。
- 官方演示站分别统计打开示例、试排公开文章和成功导入稿件的次数。统计里不含稿件内容和文件名，向导不录制回放。复制模板不会启用演示站统计。
- 更新[中英文手册和预览图](docs/assets.md)。[查看验证记录](docs/verification.md)。

## [v1.5.0](https://github.com/dsyfb437/awai/releases/tag/v1.5.0) · 2026-12-26

- [英文演示站](https://azusaaa.com/awai/en/)上线。示例文章、使用手册、配置速查和建站向导都可以直接用英文阅读和操作。
- 在向导里选择简体中文、繁體中文、English 或日本語。用命令行建英文站，可以运行 `npm run setup -- --language en`。
- [给文章配译文](docs/guide/languages.md)。主站沿用原网址，译文放在语言子目录，各有一份搜索索引、RSS 和 Atom。不同网址的稿件可以用 `translationKey` 配对。只写一种语言时不显示切换按钮。
- 更新两套演示站的[预览图](docs/assets.md)。[测试记录](docs/verification.md)包括旧站升级、带图导出和多语言子目录。

## [v1.4.0](https://github.com/dsyfb437/awai/releases/tag/v1.4.0) · 2026-12-26

在[建站向导](https://azusaaa.com/awai/guide/preview/)里改好站名、署名、头像和导航，勾选想带走的文章，就能下载一个可以直接运行的博客。稿件和图片都留在浏览器里，默认按草稿导出。已有博客也可以单独下载外观设置。

- 加了三组搭配、手机和深色预览。支持十六进制主题色，正文栏宽、字号和行距可以分开改。
- 手机子菜单分两列。归档显示筛选后的每年篇数，项目列表可以放截图，关于页的两张示例卡片重新画了一遍。
- 调整目录和长代码标题在窄屏上的排版。全站不收录时仍保留可访问的站点地图，避免页脚出现死链。
- 更新[部署说明](docs/guide/deployment.md)。正式演示站已接入公开留言。下载的源码没有预填评论服务。

从 1.3 升级时可以沿用原来的配置。新选项见[首页与导航](docs/guide/site-and-navigation.md#配色栏宽和明暗模式)。

## [v1.3.0](https://github.com/dsyfb437/awai/releases/tag/v1.3.0) · 2026-12-26

可以在 `site/extensions/` 里写自己的 CSS、脚本、页脚装饰和文末组件。主题升级会保留这些文件。没有扩展的博客不用改配置，也不会加载扩展脚本。

全站和文章脚本分开加载。换页时可以清除定时器、移除事件监听。口令文章跳过文末组件和文章脚本。

[个人扩展的写法](https://azusaaa.com/awai/guide/customization/)里有一只页脚时钟和一个复制标题与链接的按钮。想先看看自己的文章排出来什么样，可以用[在线试排](https://azusaaa.com/awai/guide/preview/)。

## [v1.2.0](https://github.com/dsyfb437/awai/releases/tag/v1.2.0) · 2026-12-26

现在可以[拿自己的文章试排](https://azusaaa.com/awai/guide/preview/)。拖入 Markdown 和配图，看看首页、归档和正文，再试试不同的字体、布局、封面位置、导航图标和五组主题色。文件只在浏览器里读取。

点「下载配置」可以把外观带回自己的博客。运行 `npm run setup -- --appearance awai-style.yaml`，确认改动后会先备份原配置。原来的站点不填 `ui.accent` 和 `ui.navIcons` 也能沿用原有配色和图标。

## [v1.1.2](https://github.com/dsyfb437/awai/releases/tag/v1.1.2) · 2026-12-26

演示站[第二页](https://azusaaa.com/awai/2/)加了四篇无封面文章，可以对照长摘要、一句话的摘要和直接取自正文的第一段。调整了手机上的标题换行、日期字号和文章间距。

第一次跑完向导，首页还是空的。现在本地开发时会告诉你在哪里写文章，怎么打开草稿。正式站点不显示这些提示。

## [v1.1.1](https://github.com/dsyfb437/awai/releases/tag/v1.1.1) · 2026-12-25

修复了一个偶尔会遇到的搜索问题。网络慢时，页面先显示搜索框，接着才加载搜索脚本。这时输入的关键词会被清空。现在会保留已经输入的内容，脚本加载完就显示结果。

## [v1.1.0](https://github.com/dsyfb437/awai/releases/tag/v1.1.0) · 2026-12-25

首页的分类和日期移到标题上方，点击分类可以直接看同类文章。新建站点每页 5 篇，封面在右侧。已有站点沿用自己的配置。

- 从列表第二页点进文章，文末的「返回文章列表」会回到第二页。目录会标出当前小节。修正了行内分式旁多出的滚动条。
- 按 `/` 打开搜索。还没输入关键词时，先显示最近的文章。归档和搜索沿用文章列表的栏宽。
- 导航菜单默认只显示文字。要显示图标，打开 `site/navigation.ts` 中的 `showLinkIcons`。详见[首页与导航设置](docs/guide/site-and-navigation.md)。

## [v1.0.0](https://github.com/dsyfb437/awai/releases/tag/v1.0.0) · 2026-12-15

Awai 的第一个正式版。已经用过 RC2 的读者可以继续用原来的文章和配置。这次保留了 RC2 的页面和功能，更新了下载入口、手册和展示图。

- [写第一篇文章](docs/guide/getting-started.md)。在本机预览草稿，用 Markdown 或 MDX 写作。站内搜索可以找到文章的标题、手写摘要和正文小节。
- [试排首页](https://azusaaa.com/awai/guide/preview/)。用同一批文章比较列表、网格和分栏，选好后复制 YAML。手机和电脑可以分别设置。
- [搬入旧文章](docs/guide/migration.md)。支持 Hexo、Firefly 和 Fuwari 的本地 Markdown。先看原网址、附件和需要手工处理的内容，再决定是否导入。
- [部署与发布](docs/guide/deployment.md)。站点构建为静态文件，支持根域名与子目录。评论和访问统计按需启用。

[1.x 兼容范围](docs/guide/compatibility.md)列出了配置、文章字段、组件入口和默认网址。[验证记录](docs/verification.md)包含测试环境和还没覆盖的场景。

## [v1.0.0-rc.2](https://github.com/dsyfb437/awai/releases/tag/v1.0.0-rc.2) · 2026-12-15

- 在 Windows 上用 Git 检出 CRLF 文件时，`npm run check` 不再把整份源码的换行都报成格式问题。无需改动 Git 全局设置。
- [演示站](https://azusaaa.com/awai/)新增随笔《坐哪边能看见海？》。首页前三篇换成一组海边插画，第二页可以看纯文字排版。导航的海边图标和示例文章只在 `demo` 预设下显示。
- 站内搜索现在也能找到只写在文章摘要里的词。例如在演示站搜索「反方向」，可以找到这篇随笔。
- 新模板将 `apps.blog.list.showDescription` 设为 `false`，保留网页摘要与订阅简介。旧配置省略这个开关时仍按 `true` 处理。[首页与导航](docs/guide/site-and-navigation.md)介绍如何显示简介、替换图标。[封面说明](docs/guide/writing.md#三种封面来源)对照了随文图片与公用图片。

## [v1.0.0-rc.1](https://github.com/dsyfb437/awai/releases/tag/v1.0.0-rc.1) · 2026-12-14

- [配置速查](docs/guide/reference.md)可以按键名和用途查询 91 个设置，同时列出模板值和省略时的行为。[排版预览](docs/guide/preview.md)可以切换首页布局和提示框。
- 从 [Hexo、Firefly 或 Fuwari](docs/guide/migration.md) 搬文章时可以先看报告，再输出到独立目录试构建。旧网址、评论标识和未识别语法仍需自己核对。
- 窄屏上长标题可以换行，宽表格、公式和代码块能在各自的区域滚动。键盘可以跳至正文、进入目录和搜索结果，并在关闭灯箱后回到原图。
- [1.0 兼容范围](docs/guide/compatibility.md)列出了运行环境、站点设置、文章字段和默认地址。发布测试会检查旧配置、两套 MDX 导入路径、文章地址、口令文章、草稿和订阅。

### 试用时请留意

浏览器测试覆盖 Chrome、Firefox 和 WebKit，尚缺手机真机试用反馈。Cloudflare Pages 与 Vercel 只验证静态构建和网址，平台控制台与线上路由尚待实测。详见[版本验证记录](docs/verification.md)。

安装或使用时遇到问题，可以[附上复现步骤](https://github.com/dsyfb437/awai/issues/new/choose)。

## 开发版本

| 标签                                                            | 主要改动                           |
| --------------------------------------------------------------- | ---------------------------------- |
| [beta.18](https://github.com/dsyfb437/awai/tree/v0.1.0-beta.18) | 窄屏阅读、键盘操作、浏览器回归测试 |
| [beta.17](https://github.com/dsyfb437/awai/tree/v0.1.0-beta.17) | 文章迁移、附件检查、试构建         |
| [beta.16](https://github.com/dsyfb437/awai/tree/v0.1.0-beta.16) | 配置速查、排版预览、识别 RC 版本   |

[更早的发行记录](https://github.com/dsyfb437/awai/releases)
