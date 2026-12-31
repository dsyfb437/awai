---
title: 扩展语法与 MDX
description: Wiki 链接、文章卡片、Mermaid、PlantUML 和 MDX 组件。
order: 11
group: 功能配置
---

双链、文章卡片、Mermaid 和 PlantUML 都可以写在普通 Markdown 里。需要 `Steps`、`Timeline` 和 `TabGroup` 时再用 `.mdx`。可以先打开[演示文章](https://awai-demo.vercel.app/zh/posts/markdown-extensions/)，对照正文和源码。

## 链接到另一篇文章

假设 `src/content/posts/trips/spring.md` 的标题是「春游」，开头写了 `slug: april`。

```markdown
那天拍的照片放在[[april]]里。

后来才知道，[[april#旧书摊|桥下的书摊]]每周只开两天。

[[april]]
```

第一处显示可点击的「春游」，第二处显示「桥下的书摊」，点开直接到「旧书摊」那一节。最后一处单独占一段，会带上标题、摘要、日期和已有的封面。要换卡片标题就写 `[[april|四月的照片]]`。

- 优先按 `slug` 和文章路径查找。上面的文章也可以写成 `[[trips/spring]]` 或 `[[trips/spring.md]]`。路径从 `src/content/posts/` 开始，部署到子目录也不用加网站前缀。
- 文件名或标题在站内唯一时，`[[spring]]` 和 `[[春游]]` 也能用。两篇都叫 `spring.md` 时，写上目录。找不到、重名无法确定或目标是草稿时，只留下文字。
- `[[#旧书摊]]` 跳到本篇的小节。带 `#` 的链接即使单独成段也只显示文字。已有的 Markdown 链接、代码里的方括号和 `![[图片]]` 都会保留。
- 卡片没有手写摘要时取目标文章的自动摘要。口令文章只提示需要密码，关闭 `includeProtectedPosts` 后不再链接这类文章。全文订阅里，卡片会换成普通链接。

想保留链接、去掉卡片，在 `site/config.yaml` 的 `apps.blog.post` 下设置 `postCards: false`。如果要照原样显示双层方括号，设 `wikiLinks: false`。这两项默认都打开。

## 用 Mermaid 画图

普通 Markdown 和 MDX 都能用。在围栏开头写 `mermaid`，图里用 `accTitle` 给读屏软件留个简短的图名。

````markdown
```mermaid
flowchart LR
  accTitle: 从草稿到发布
  A[写草稿] --> B[本地预览] --> C[发布]
```
````

构建时，Awai 用 [Merman](https://github.com/Latias94/merman) 在本地生成明暗两张 SVG，切换主题时跟着换图。图和正文存在一起，口令文章的图也会一起加密。`imageZoom` 开着时可以点图放大。图表和照片分开翻看。全文订阅只放一个回到原图的链接。

支持的语法以随主题安装的 Merman 版本为准。遇到不支持的写法，构建日志会给出文件名和行号，这一块仍显示源码。要让 Mermaid 图都显示为代码，设 `apps.blog.post.mermaid: false`。

## 用 PlantUML 画时序图

围栏语言填 `plantuml` 或 `puml`。`title` 是图片的替代文字。下面这一段可以直接复制到 Markdown 或 MDX。

````markdown
```plantuml title="阅读器向博客请求最新文章"
@startuml
阅读器 -> 博客: 请求订阅源
博客 --> 阅读器: 返回文章列表
阅读器 --> 读者: 显示未读文章
@enduml
```
````

重新构建，打开文章就能看见图。Awai 通过 [@p10node/plantuml](https://www.npmjs.com/package/@p10node/plantuml) 本地绘图，无需配置 Java 或图床。常见的时序图、类图可以直接用。复杂宏、甘特图等语法支持有限，建议对照原图检查。每个围栏只放一幅图。含 `!include` 的图或渲染报错时会保留代码，构建日志只提示文件和行号。

### 缩放和关闭图表

在 `site/config.yaml` 的 `apps.blog.post` 下分别设置。

```yaml
mermaid: true
plantuml: true
diagramControls: true
imageZoom: true
```

用图下的加减号调整大小。放大后拖动，或让焦点停在按钮上，用方向键平移。点百分比或按 `Esc` 复位。关闭 `diagramControls` 只隐藏这组工具。`imageZoom` 单独控制点图看大图。关闭脚本仍能看图。将 `plantuml` 或 `mermaid` 设为 `false` 会让对应围栏显示源码。

## 在 MDX 里写步骤和时间线

把文件后缀改成 `.mdx`。下面的引入语句放在文章信息末尾的 `---` 之后，只引入要用的组件即可。

```mdx
import { Badge, Steps, StepItem, Timeline, TimelineItem } from '~/components/awai-mdx';

<Badge type="tip">出发前</Badge> 记下车次和住处。

<Steps>
  <StepItem title="整理照片">按拍摄时间排好。</StepItem>
  <StepItem title="补上图注">写下街道和店名。</StepItem>
</Steps>

<Timeline>
  <TimelineItem date="09:20" title="到站" icon="flag">
    雨还没停。
  </TimelineItem>
  <TimelineItem date="17:40" title="河边" icon="book">
    在桥下买了本书。
  </TimelineItem>
</Timeline>
```

`Badge`、`StepItem` 和 `TimelineItem` 可以用 `type` 选颜色。可选 `default`、`tip`、`note`、`important`、`warning`、`caution`。默认显示步骤编号和时间线圆点。两类条目都可以用 `icon` 换成小图标，可选 `star`、`rocket`、`git`、`flag`、`book`、`heart`、`zap`、`bug`、`tag`、`calendar`、`code`、`edit`。

## 在同一处切换内容

`TabGroup` 的一个标签对应一个直接子元素。两段文字之间空一行。要把多段内容放在同一页签里，用一个 `<div>` 把它们包起来。

```mdx
import { TabGroup } from '~/components/awai-mdx';

<TabGroup labels={['去程', '回程']}>

从车站沿河走到旧书摊。

过桥，坐公交车回车站。

</TabGroup>
```

至少要有两项。标签数和内容对不上时，正文仍按原顺序排下来。读者可以用左右方向键切换，按 `Home` 或 `End` 去首尾。打印、关闭脚本和全文订阅都会保留每一项。只放代码时，普通 Markdown 里的 `::: code-group` 也可以。

## 链接卡片与 GitHub 资料

```mdx
import { Showcase, ShowcaseItem, GithubStats } from '~/components/awai-mdx';

<Showcase columns={2}>
  <ShowcaseItem title="文章归档" href="/archive/" desc="按时间翻阅。" />
  <ShowcaseItem title="Astro 文档" href="https://docs.astro.build/" />
  <ShowcaseItem title="最近的文章" wide>
    从这里开始读。
  </ShowcaseItem>
</Showcase>

<GithubStats user="withastro" title="Astro on GitHub" compact />
```

`columns` 从 1 到 4，窄屏会自动减少列数。`wide` 让一项占满整行。`href` 可省略，站内地址从 `/` 开始，像 `/archive/` 这样写。

`GithubStats` 在进入视口时请求一次 GitHub 的公开资料，显示公开仓库、关注者和正在关注的人数。`compact` 隐去最后一项。请求失败时仍能点开主页。常用同一账号的话，在 `apps.blog.post.githubUser` 填写用户名，就能直接写 `<GithubStats />`。组件上的 `user` 优先，两处都没填时不显示。

从 Firefly 搬来的文章可继续从 `@/components/firefly-mdx` 导入这九个组件。`TabGroup` 不需要 `client:load`。默认开启的 `apps.blog.post.mdxComponents` 控制这组组件的样式与交互。关闭后保留正文和链接，页签平铺，GitHub 资料不再联网。
