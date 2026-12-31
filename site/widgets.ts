import type { Widgets } from '~/utils/widgets';

// 两项互相独立，默认关闭。路径相对 public/，无需写站点的部署子目录。
// 要升级已有站点，可以在 site/ 下新建本文件。用法见 docs/guide/widgets.md 和 docs/guide/companion.md。
export default {
  music: {
    enabled: false,
    volume: 0.5, // 初始音量 0 到 1。访客调节后采用自己的音量。
    repeat: 'all', // all 循环列表，one 单曲循环，off 播完最后一首就停
    tracks: [
      // { title: '回程', artist: '作者', src: '/music/home.mp3', cover: '/music/home.webp', lyrics: '/music/home.lrc' },
    ],
  },
  companion: {
    enabled: false,
    kind: 'gull', // 内置海鸥。使用自己的 Live2D 或 Spine 时按文档替换这一段。
    position: 'right', // left 或 right
    hideOnMobile: true, // 视口宽度不足 768px 时不请求模型
    startHidden: false, // true 时等访客主动打开
    messages: [], // 点击时依次说的话。留空只做动作。
  },
} satisfies Widgets;
