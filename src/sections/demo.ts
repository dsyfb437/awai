import { languageOf } from '../i18n/locales';
import loadConfig from '../../vendor/integration/utils/loadConfig';
// site/sections is also loaded by Astro before virtual modules exist. Never
// require a new export from a site's existing, user-owned preset file.
const config = loadConfig('site/config.yaml') as { i18n?: { language?: string } };
const interfaceLanguage = languageOf(process.env.AWAI_EDITION || config.i18n?.language || 'en');
const local = (zh: string, en: string) => (interfaceLanguage === 'en' ? en : zh);
// 演示站的示例条目。站长自己的内容放在 site/sections.ts。
export const demo = {
  profile: {
    introduction: local(
      '这里是 Awai 的演示站。Awai（あわい）取自日语里的「間」，指两样东西之间的空间。',
      'This is the Awai demo. The name comes from あわい, a Japanese word for the space between two things.'
    ),
    founded: '2026-12-02',
    timeline: [
      {
        date: '2026-12-02',
        text: local('从个人博客整理出第一版 beta。', 'The first beta grew out of a personal blog.'),
      },
      {
        date: '2026-12-05',
        text: local('主题定名为 Awai，演示站上线。', 'Awai got its name and this demo went live.'),
      },
      {
        date: '2026-12-26',
        text: local(
          '加了建站向导，可以带着自己的文章试排、下载。',
          'The setup wizard now lets you try your own posts and download the site.'
        ),
      },
    ],
    cards: [
      {
        title: local('公开文章', 'Published posts'),
        href: '/archive',
        image: 'api/cards/writing.svg',
        live: 'api/cards/writing.svg',
      },
      {
        title: local('文章分类', 'Categories'),
        taxonomy: 'category' as const,
        href: '/categories',
        image: 'api/cards/shelf.svg',
        live: 'api/cards/shelf.svg',
      },
    ],
  },
  friends: [
    {
      title: 'Astro',
      url: 'https://astro.build/',
      description: local('构建这个博客所用的框架。', 'The framework this blog runs on.'),
      group: local('开源', 'Open source'),
      tags: [local('开发', 'Development')],
    },
    {
      title: local('维基文库', 'Wikisource'),
      url: local('https://zh.wikisource.org/', 'https://en.wikisource.org/'),
      description: local('可以在线阅读的中文原典。', 'A library of original texts.'),
      group: local('阅读', 'Reading'),
    },
    {
      title: 'MDN Web Docs',
      url: local('https://developer.mozilla.org/zh-CN/', 'https://developer.mozilla.org/en-US/'),
      description: local('查一个 CSS 属性，顺手试试示例。', 'Look up a CSS property and try it out.'),
      group: local('开发', 'Development'),
      tags: [local('阅读', 'Reading')],
    },
    {
      title: 'OpenStreetMap',
      url: 'https://www.openstreetmap.org/',
      description: local('世界各地的志愿者一起绘制的地图。', 'A map drawn by volunteers around the world.'),
      group: local('地图', 'Maps'),
    },
    {
      title: local('古登堡计划', 'Project Gutenberg'),
      url: 'https://www.gutenberg.org/',
      description: local('找一本老书，下载到阅读器里。', 'Download a classic for your e-reader.'),
      group: local('阅读', 'Reading'),
    },
    {
      title: 'Leaflet',
      url: 'https://leafletjs.com/',
      description: local('给网页嵌一张可以拖动的地图。', 'A small library for interactive maps.'),
      group: local('开源', 'Open source'),
      tags: [local('地图', 'Maps'), local('开发', 'Development')],
    },
  ],
  booknav: [
    {
      title: 'MDN Web Docs',
      url: local('https://developer.mozilla.org/zh-CN/', 'https://developer.mozilla.org/en-US/'),
      description: local('浏览器、HTML 和 CSS。', 'Browsers, HTML and CSS.'),
      group: local('开发', 'Development'),
    },
    {
      title: local('Astro 文档', 'Astro docs'),
      url: local('https://docs.astro.build/zh-cn/', 'https://docs.astro.build/en/'),
      description: local('内容集合、路由和部署。', 'Content collections, routing and deployment.'),
      group: local('开发', 'Development'),
    },
    {
      title: 'KaTeX',
      url: 'https://katex.org/docs/supported',
      description: local('KaTeX 支持的函数和符号。', 'Functions and symbols supported by KaTeX.'),
      group: local('写作', 'Writing'),
    },
  ],
  albums: [
    {
      slug: 'desk-and-window',
      title: local('示例相册', 'At the window'),
      date: '2026-11-18',
      tags: [local('日常', 'Everyday')],
      photos: [
        {
          src: 'media/notebook.webp',
          alt: local('窗边摊开的空白笔记本和一支蓝色钢笔', 'An open notebook and a blue pen by the window'),
        },
        {
          src: 'media/evening.webp',
          alt: local('雨后街角亮起的三扇窗', 'Three lit windows on a street corner after rain'),
        },
      ],
    },
  ],
  support: {
    description: local(
      '主题的问题和建议可以在 GitHub 反馈。',
      'Questions and suggestions about the theme are welcome on GitHub.'
    ),
    methods: [{ name: local('主题仓库', 'Theme repository'), href: 'https://github.com/dsyfb437/awai' }],
  },
};
