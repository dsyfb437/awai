# 演示资源

## 封面和插图

三幅插画由 ImageGen 为 Awai 演示站生成。《坐哪边能看见海？》是虚构的示例随笔。

| 文件                                            | 用途                                                        |
| ----------------------------------------------- | ----------------------------------------------------------- |
| `src/content/posts/examples/images/coast.webp`  | 海边列车，随笔的封面。构建时按显示宽度生成缩略图            |
| `public/media/evening.webp`                     | 雨后街角，《用 RSS 看博客》的封面，也用在相册、组图和动态里 |
| `public/media/notebook.webp`                    | 窗边书桌，《Markdown 排版》的封面，也用在相册和组图里       |
| `src/content/posts/examples/images/street.webp` | 取自雨后街角的 3∶2 插图，供 Markdown 图片示例使用           |
| `public/media/code-block.webp`                  | 截自《Markdown 扩展写法》里的 CSS 代码块                    |

给自己的文章配图时，可以把图片放在文章旁边，或放进 `public/media/` 供多处引用。见[三种封面来源](guide/writing.md#三种封面来源)。演示站的海边图标在 `src/assets/shore.svg`，切换到 `minimal` 后默认只显示站名，也可以通过 `ui.avatar` 加上头像。

## 播放器和海鸥

[演示站歌单](../scripts/demo-widgets/widgets.ts)里的两段器乐用 OpenAI 的 Sound 生成。《沿海慢车》使用电钢琴，《星期天》使用吉他。`sunday.lrc` 和 `sunday-en.lrc` 是为了演示同步显示写的两段字幕。试听文件只在官方演示站构建时复制到 `public/audio/`。

[海鸥](../src/components/widgets/extras/gull.svg)是主题自带的 SVG。使用自己的模型时，按[配置说明](guide/companion.md)另备模型和对应的浏览器脚本。

## 预览图

README 主图把 [Awai 演示站](https://awai-demo.vercel.app/)在电脑和手机上的截图放在一起，背景沿用海边图标的配色。首屏用同一组文章和相同的窗口尺寸对照[无首屏](./preview/home-none.webp)、[半屏](./preview/home-half.webp)和[整屏](./preview/home-full.webp)，示例作者汐（Shio）的[头像](./preview/shio.webp)由 ImageGen 单独生成。向导不会把示例署名和头像填进新站配置。第二行对照[列表](./preview/list.webp)、[网格](./preview/grid.webp)和[不带封面的列表](./preview/plain.webp)。

- [文档站](./preview/handbook.webp) · [英文文档站](./preview/handbook-en.webp) · [中文文档分享图](./preview/docs.png) · [英文文档分享图](./preview/docs-en.png)
- [播放器和海鸥](./preview/widgets.webp) · [英文播放器](./preview/widgets-en.webp)
- [英文首页](./preview/desktop-en.webp) · [手机英文首页](./preview/mobile-en.webp) · [英文向导](./preview/trial-en.webp) · [语言菜单](./preview/languages-en.webp)
- [浅色首页](./preview/desktop.webp) · [深色首页](./preview/desktop-dark.webp) · [手机首页](./preview/mobile.webp)
- [随笔](./preview/sea-post.webp)展示文首封面。[技术文章](./preview/article.webp)展示目录、系列导航、代码和提示框。
- [建站向导](./preview/trial.webp) · [站点资料](./preview/settings.webp) · [手机正文预览](./preview/measure.webp)
- 项目页示例分别引用[浅色首页](./preview/desktop.webp)和[搜索结果](./preview/search.webp)。
- [排版预览](./preview/layouts.webp)展示首页布局选择器和提示框。[在线试排](https://awai-demo.vercel.app/zh/setup/#try-sample)可以使用相同的示例文章切换三种布局。

[中文版分享图](./preview/awai.png)和[英文版分享图](./preview/awai-en.png)采用《坐哪边能看见海？》的文章截图和海岸插画，尺寸为 1280 × 640。演示站在部署时设置，复制模板建站时不会套用。想换成自己的图片，见[首页分享图](guide/site-and-navigation.md#首页分享图)。

## 其他资源

AstroWind 和 Firefly 的代码声明见根目录与 `licenses/`。图片查看器使用按需加载的 [PhotoSwipe](https://photoswipe.com/getting-started/)。标题、日期和正文用到的字形保存在 `src/assets/type/`，包含 [Nunito](../licenses/OFL-nunito.txt) 和 [Noto Sans](../licenses/OFL-NotoSans.txt) 的子集。未包含的汉字使用后备字体。Inter 和生成中文分享图所用的 Noto Sans SC 也采用 SIL OFL。番组示例链接到作品页，条目配图使用本演示的本地图片。
