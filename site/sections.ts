import { preset, sections, timeZone } from './preset';
import { sectionNames, type Section } from '../vendor/integration/utils/presets';
import { demo } from '../src/sections/demo';

export type { Section };
// 要改显示名称，可以在 ...sectionNames 后加上 about: '关于我'。网址和配置键保持原样。
export const sectionTitles = { ...sectionNames };
// minimal 读取 site/config.yaml 的 site.sections。demo 始终展示全部栏目。
export const enabledSections: Section[] = preset === 'minimal' ? sections : (Object.keys(sectionNames) as Section[]);

export const profile = {
  showStats: true, // 关于页显示公开文章数、字数；有 founded 时也显示建站天数
  introduction: '',
  founded: '', // 填写 YYYY-MM-DD 后显示建站天数
  contactEmail: '', // 留空隐藏联系方式
  timezone: timeZone, // 默认跟随 site.timeZone，也可为建站天数和动态指定其他时区
  // 按顺序显示。写法见 docs/guide/pages.md，留空时整段隐藏。
  timeline: [] as { date: string; text: string }[],
  cards: [] as { title: string; href: string; image: string; live?: string; taxonomy?: 'category' | 'tag' }[],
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
  friends: [],
  booknav: [],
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
}[] = [];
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
  // 填写公开用户名或数字 ID。留空时显示空书架，只有 demo 使用示例。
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
export const support: { description: string; methods: { name: string; href: string }[] } = {
  description: '',
  methods: [],
};

// demo 预览只替换内存里的展示数据。切回 minimal 即可使用上面自己的设置。
if (preset === 'demo') {
  Object.assign(profile, demo.profile);
  directory.friends = demo.friends;
  directory.booknav = demo.booknav;
  albums.push(...demo.albums);
  Object.assign(support, demo.support);
}
// 没有配置真实评论时是否提供浏览器本地留言，仅当前浏览器可见。
export const demoComments = preset === 'demo';
// 构建时为文章生成分享预览图 /og/<slug>.png，供社交平台读取。
export const generateOgImages = true;
