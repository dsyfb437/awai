import { preset } from './preset';

// 键名对应栏目网址，文字用于栏目标题和导航。实际发布哪些页面由下面的 enabledSections 决定。
export const sectionTitles = {
  guide: '主题文档',
  about: '关于本站',
  projects: '项目',
  dynamic: '动态',
  gallery: '相册',
  bangumi: '番组计划',
  friends: '友链',
  booknav: '书签',
  guestbook: '留言',
  sponsor: '支持',
} as const;
export type Section = keyof typeof sectionTitles;
// 两组名单分别对应 minimal 与 demo。加入 gallery 会同时生成相册首页与相册详情，
// 加入 projects 会生成项目列表与各个项目页。栏目指南见 docs/guide/pages.md。
export const enabledSections: Section[] =
  preset === 'minimal'
    ? ['about']
    : ['guide', 'about', 'projects', 'dynamic', 'gallery', 'bangumi', 'friends', 'booknav', 'guestbook', 'sponsor'];

export const profile = {
  showStats: true, // 关于页显示公开文章数、字数；有 founded 时也显示建站天数
  introduction:
    preset === 'demo' ? '这里是 Awai 的演示站。Awai（あわい）取自日语里的「間」，指两样东西之间的空间。' : '',
  founded: preset === 'demo' ? '2026-12-02' : '',
  // founded 用 YYYY-MM-DD；timezone 按站长所在时区计算日期，contactEmail 留空则隐藏联系方式。
  contactEmail: '',
  timezone: 'Asia/Shanghai',
  // 按数组顺序显示。清空 [] 可移除整段时间线。
  timeline:
    preset === 'minimal'
      ? []
      : [
          { date: '2026-12-02', text: '从个人博客整理出第一版 beta。' },
          { date: '2026-12-05', text: '主题定名为 Awai，演示站上线。' },
        ],
  // 本地或 HTTPS 图片均可；live 填会生成最新卡面的图片服务，页面每次进入都会重新请求。
  cards:
    preset === 'minimal'
      ? []
      : ([
          { title: '公开文章', href: '/archive', image: 'api/cards/writing.svg', live: 'api/cards/writing.svg' },
          {
            title: '文章分类',
            taxonomy: 'category',
            href: '/categories',
            image: 'api/cards/shelf.svg',
            live: 'api/cards/shelf.svg',
          },
        ] as { title: string; href: string; image: string; live?: string; taxonomy?: 'category' | 'tag' }[]),
};
// friends 和 booknav 共用目录样式，group 相同的条目放在一起，url 指向目标网站。
type DirectoryItem = {
  title: string;
  url: string;
  description: string;
  group: string;
  avatar?: string;
  weight?: number;
  hidden?: boolean;
};

// avatar 也可填书签图标，相对 public/ 或填写 HTTPS 地址。加载失败时显示站名首字。
// weight 越大越靠前。hidden 暂时隐藏条目，shuffleFriends 只打乱同权重的友链。
export const directory: Record<'friends' | 'booknav', DirectoryItem[]> & { shuffleFriends?: boolean } = {
  shuffleFriends: false,
  friends: [
    { title: 'Astro', url: 'https://astro.build/', description: '构建这个博客所用的框架。', group: '开源' },
    { title: '维基文库', url: 'https://zh.wikisource.org/', description: '可以在线阅读的中文原典。', group: '阅读' },
  ],
  booknav: [
    {
      title: 'MDN Web Docs',
      url: 'https://developer.mozilla.org/zh-CN/',
      description: '浏览器、HTML 和 CSS。',
      group: '开发',
    },
    {
      title: 'Astro 文档',
      url: 'https://docs.astro.build/zh-cn/',
      description: '内容集合、路由和部署。',
      group: '开发',
    },
    { title: 'KaTeX', url: 'https://katex.org/docs/supported', description: 'KaTeX 支持的函数和符号。', group: '写作' },
  ],
};
// slug 是相册网址的最后一段。src 相对于 public/，也可用 HTTPS 图片地址。
// 单个相册可填 password 和 hint。口令只遮住相册页面，原始图片仍在 public/。
export const albums: {
  slug: string;
  title: string;
  date: string;
  tags: string[];
  password?: string;
  hint?: string;
  // scan 为 true 时追加 public/gallery/<slug>/ 中的照片及 urls.txt，手填照片始终靠前。
  scan?: boolean;
  photos?: { src: string; alt: string }[];
}[] = [
  {
    slug: 'desk-and-window',
    title: '示例相册',
    date: '2026-11-18',
    tags: ['日常'],
    photos: [
      { src: 'media/notebook.webp', alt: '窗边摊开的空白笔记本和一支蓝色钢笔' },
      { src: 'media/evening.webp', alt: '雨后街角亮起的三扇窗' },
    ],
  },
];
export const activity = {
  itemsPerPage: 2, // 动态每页展示几条
  // source 留空时从 src/content/dynamic/ 生成 JSON，也可填相同结构的公开 JSON 网址。
  source: '',
  showComments: true, // 单条动态的留言入口；还需要有可用评论服务或演示留言
  // 开启 Memos 后优先读取其公开动态。apiUrl 填实例根地址；parent 可限为某个 users/ID。
  memos: { enable: false, apiUrl: '', parent: '', pageSize: 100, maxPages: 10 }, // 每批条数、最多请求批数
};
export const bangumi: {
  pagination: { limit: number; delay: number; maxTotal: number };
  userId: string;
  apiUrl: string;
  subjectBaseUrl: string;
  mode: 'static' | 'dynamic';
  nsfw?: 'hide' | 'blur' | 'off';
  categories: Record<'book' | 'anime' | 'music' | 'game' | 'real', boolean>;
  categoryOrder: ('book' | 'anime' | 'music' | 'game' | 'real')[];
} = {
  nsfw: 'hide', // hide 隐藏标记条目，blur 模糊封面，off 不过滤
  // userId 留空时展示随主题附带的样本；填入公开用户名或数字 ID 后读取该用户的收藏。
  userId: '',
  apiUrl: 'https://api.bgm.tv',
  subjectBaseUrl: 'https://bgm.tv/subject/',
  mode: 'dynamic', // dynamic 在浏览器读取；static 在构建时读取，重新部署后更新
  // 每类每批的记录数（1–50）、批次间隔（毫秒）、每类最多读取几条。
  pagination: { limit: 50, delay: 50, maxTotal: 1000 },
  categories: { book: true, anime: true, music: false, game: false, real: false },
  categoryOrder: ['anime', 'book'], // 标签页顺序，已启用但未列出的分类排在后面
};
// 支持页的每个入口使用 name 和 href；可指向项目仓库或自己的支持页面。
export const support = {
  description: '主题的问题和建议可以在 GitHub 反馈。',
  methods: [{ name: '主题仓库', href: 'https://github.com/dsyfb437/awai' }] as {
    name: string;
    href: string;
  }[],
};
// 没有配置真实评论时是否提供浏览器本地留言，仅当前浏览器可见。
export const demoComments = preset === 'demo';
// 构建时为文章生成分享预览图 /og/<slug>.png，供社交平台读取。
export const generateOgImages = true;
