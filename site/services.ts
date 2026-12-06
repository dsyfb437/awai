// 这里的值会出现在网页中，只填服务的公开地址、仓库 ID 和站点 ID。
// 两种评论都填时，按 commentOrder 显示标签页；删掉其中一项即可停用该服务并保留配置。
export const commentOrder: ('twikoo' | 'giscus')[] = ['twikoo', 'giscus'];

// Twikoo 已部署的 HTTPS 服务地址，或云开发环境 ID。留空时不加载 SDK。
export const twikoo = {
  envId: '',
  lang: 'zh-CN',
  sdkUrl: 'https://cdn.jsdelivr.net/npm/twikoo@2.0.17/dist/twikoo.min.js', // 自托管时改为同版本的浏览器脚本地址
};

// 从 giscus.app 的配置结果复制前四项（data-repo 等）。评论保存在自己的 GitHub Discussions。
export const giscus = {
  repo: '', // 账户名/仓库名，已开启 Discussions 并安装 giscus
  repoId: '', // data-repo-id
  category: '', // Discussions 分类的名称
  categoryId: '', // 同一个分类的 data-category-id
  lang: 'zh-CN',
  sdkUrl: 'https://esm.sh/giscus', // 提供 giscus-widget 的 ES 模块；有自托管副本时可换网址
  reactions: true, // 评论上方的表情回应
  inputPosition: 'top' as 'top' | 'bottom', // 评论框在讨论上方或下方
  strict: false, // 是否严格匹配已有讨论标题；已上线的站点改动前先核对已有讨论
};

// 在 Umami 后台添加网站，把跟踪代码里的 src 与 data-website-id 分别填在这里。
// enabled 设为 false 可暂停统计并保留地址。两项齐全才会插入脚本，浏览器以 site/config.yaml 的正式域名为记录范围。
export const umami = { enabled: true, scriptUrl: '', websiteId: '' };

// 文章没有 image 时使用。按顺序填写能够直接返回图片或重定向到图片的 HTTP(S) 地址。
// 示例格式：['https://images.example.org/random']。空数组表示只显示显式封面。
export const randomCoverProviders: string[] = [];
