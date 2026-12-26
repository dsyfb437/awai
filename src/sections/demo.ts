// 演示站的示例条目。站长自己的内容放在 site/sections.ts。
export const demo = {
  profile: {
    introduction: '这里是 Awai 的演示站。Awai（あわい）取自日语里的「間」，指两样东西之间的空间。',
    founded: '2026-12-02',
    timeline: [
      { date: '2026-12-02', text: '从个人博客整理出第一版 beta。' },
      { date: '2026-12-05', text: '主题定名为 Awai，演示站上线。' },
      { date: '2026-12-26', text: '加了建站向导，可以带着自己的文章试排、下载。' },
    ],
    cards: [
      { title: '公开文章', href: '/archive', image: 'api/cards/writing.svg', live: 'api/cards/writing.svg' },
      {
        title: '文章分类',
        taxonomy: 'category' as const,
        href: '/categories',
        image: 'api/cards/shelf.svg',
        live: 'api/cards/shelf.svg',
      },
    ],
  },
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
  albums: [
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
  ],
  support: {
    description: '主题的问题和建议可以在 GitHub 反馈。',
    methods: [{ name: '主题仓库', href: 'https://github.com/dsyfb437/awai' }],
  },
};
