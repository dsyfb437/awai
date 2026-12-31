// 这里的值会出现在网页中，只填服务的公开地址、仓库 ID 和站点 ID。
import type { CommentService, Counter } from '../src/utils/comment-services';

// 按数组顺序显示已配置的服务。删除名称就能停用，清空数组可全部关闭。演示评论另见 site/sections.ts。
export const commentOrder: CommentService[] = ['twikoo', 'giscus', 'waline', 'artalk', 'disqus'];

// auto 使用顺序中第一个支持阅读量的服务；也可指定 twikoo、waline、artalk 或 none。
// 单独指定的服务未启用时不计数。还需要打开 site/config.yaml 里的 apps.blog.post.showViews。
export const viewCounter: Counter | 'auto' | 'none' = 'auto';

// Twikoo 已部署的 HTTPS 服务地址，或云开发环境 ID。留空时不加载 SDK。
export const twikoo = {
  envId: '',
  lang: 'auto', // 跟随当前页面语言，也可填具体语言，如 'zh-CN'、'en'、'ja-JP'。
  sdkUrl: 'https://cdn.jsdelivr.net/npm/twikoo@2.0.17/dist/twikoo.min.js', // 自托管时改为同版本的浏览器脚本地址
};

// 从 giscus.app 的配置结果复制前四项（data-repo 等）。评论保存在自己的 GitHub Discussions。
export const giscus = {
  repo: '', // 账户名/仓库名，已开启 Discussions 并安装 giscus
  repoId: '', // data-repo-id
  category: '', // Discussions 分类的名称
  categoryId: '', // 同一个分类的 data-category-id
  lang: 'auto', // 跟随页面语言，或填服务支持的语言代码。
  sdkUrl: 'https://esm.sh/giscus', // 提供 giscus-widget 的 ES 模块；有自托管副本时可换网址
  reactions: true, // 评论上方的表情回应
  inputPosition: 'top' as 'top' | 'bottom', // 评论框在讨论上方或下方
  strict: false, // 是否严格匹配已有讨论标题；已上线的站点改动前先核对已有讨论
};

// Waline v3。填写后端根地址，不加 /api；客户端脚本与样式可改用自己托管的同版本文件。
export const waline = {
  serverURL: '',
  lang: 'auto', // 跟随页面语言，或填服务支持的语言代码。
  login: 'enable' as 'enable' | 'disable' | 'force',
  emoji: [] as string[], // 按需加入 Waline 表情包地址。默认不额外请求第三方表情资源
  sdkUrl: 'https://cdn.jsdelivr.net/npm/@waline/client@3.16.3/dist/waline.js',
  cssUrl: 'https://cdn.jsdelivr.net/npm/@waline/client@3.16.3/dist/waline.css',
};

// Artalk v2。site 填后台的站点名称，留空使用博客站名。迁移旧评论请沿用原名称。
export const artalk = {
  server: '',
  site: '',
  locale: 'auto', // 跟随页面语言。自托管时将日语和繁体中文语言包一并放在 dist/i18n/。
  sdkUrl: 'https://cdn.jsdelivr.net/npm/artalk@2.11.0/dist/Artalk.mjs',
  cssUrl: 'https://cdn.jsdelivr.net/npm/artalk@2.11.0/dist/Artalk.css',
};

// Disqus 后台的 Website Shortname，仅填短名。评论串以文章路径区分。
export const disqus = { shortname: '' };

// 在 Umami 后台添加网站，把跟踪代码里的 src 与 data-website-id 分别填在这里。
// enabled 设为 false 可暂停统计并保留地址。两项齐全才会插入脚本，浏览器以 site/config.yaml 的正式域名为记录范围。
// 可加 excludeSearch: true 去掉网址中的查询参数，或加 doNotTrack: true 跳过启用了“请勿跟踪”的浏览器。
// 配合 excludeSearch 使用 keepCampaigns: true 可保留推广渠道、媒介、活动和内容这四个 UTM 标签。
// performance: true 记录页面性能。errors: true 记录脚本错误类型和打包文件中的位置，省略原始报错内容。
export const umami = { enabled: true, scriptUrl: '', websiteId: '' };

// 文章没有 image 时使用。按顺序填写能够直接返回图片或重定向到图片的 HTTP(S) 地址。
// 示例格式：['https://images.example.org/random']。空数组表示只显示显式封面。
// 使用 cache 时请填允许转载的 HTTPS 图源，只跟随同源重定向。备用地址也会出现在网页中。
export const randomCoverProviders: string[] = [];
