---
title: 音乐播放器和看板娘
description: 在导航栏放一个播放器，给歌曲配上同步歌词，或在页面角落放一只海鸥。也可以换成自己的 Live2D 或 Spine 模型。
order: 8.25
group: 站点设置
aliases: [歌单, 歌词, LRC, Live2D, Spine]
---

在[演示站](https://azusaaa.com/awai/)点导航栏的音符，选第二首《星期天》。播放时能看到一小段随时间变化的文字。点进一篇文章，面板会收起，歌还在放。桌面上点面板里的「…」可以叫出海鸥。

下载的主题里两项都关着。配置文件是 `site/widgets.ts`。从旧版本升级的站点如果没有这个文件，可以按下面的例子新建。不需要的功能整段省略即可。

## 放一首歌

1. 在 `public` 下建一个 `music` 目录，把自己可以公开播放的音频放进去，例如 `public/music/home.mp3`。
2. 在 `site/widgets.ts` 写下曲名和路径。部署到 `/blog/` 等子目录时不用在文件名前加 `/blog`。
3. 运行 `npm run dev`，打开首页，点音符再点播放。加了新配置文件后如果没出现音符，重启一次开发服务器。

```ts title="site/widgets.ts"
import type { Widgets } from '~/utils/widgets';

export default {
  music: {
    enabled: true,
    tracks: [{ title: '回程', src: '/music/home.mp3' }],
  },
} satisfies Widgets;
```

只用播放器时，面板右上角是音量按钮。也启用看板娘时，音量和看板娘开关都在「…」里。点面板外或按 `Esc` 收起。暂停用中间的按钮。首次访问不会自动播放，打开面板只会加载当前封面，点播放或选曲才会请求音频和歌词。

## 添加歌单和歌词

把上面的 `music` 换成下面这一段，文件名改成自己的。每首必填 `title` 和 `src`。省略 `cover` 时显示唱片，`duration` 用秒表示，只影响音频加载前显示的时长。加载后以浏览器读到的时长为准。

```ts
music: {
  enabled: true,
  volume: 0.45,
  repeat: 'all',
  tracks: [
    {
      title: '回程',
      artist: '小林',
      src: '/music/home.mp3',
      cover: '/music/home.webp',
      lyrics: '/music/home.lrc',
      duration: 128,
    },
    { title: '站台', src: '/music/platform.mp3' },
  ],
},
```

- `volume` 从 `0` 到 `1`，默认 `0.5`。部分手机用系统音量键调节。
- `repeat` 默认 `'all'`，播完最后一首回到第一首。`'one'` 单曲循环，`'off'` 按顺序播到最后一首就停。面板左下角可以切换。
- 音量、静音、循环方式和看板娘的显示偏好保存在当前浏览器。站内使用 Astro 页面切换时持续播放。刷新、跨语言整页跳转或另开标签页时，需要重新点播放。
- 文件也可以填完整的 HTTPS 地址。`src` 要能直接播放。网易云、QQ 音乐等平台的歌单分享页不能直接填在这里。要用平台自己的播放器，请使用平台提供的嵌入方式。配置会出现在网页里，不要放密钥。

`home.lrc` 用 UTF-8 保存。每行前面是分和秒，小数部分可以省略。下面的第 2 行会在两处出现，第 3 行只有时间戳，用来清空字幕。

```text title="public/music/home.lrc"
[00:00.00]列车即将到站。
[00:04.80][00:13.50]请从左侧车门下车。
[00:09.00]
```

如果有声音却没有歌词，先单独打开 `.lrc` 文件，确认返回的是带时间戳的文本。跨域托管歌词时，文件服务器还需要允许博客域名读取。看[演示站的配置和两段试听](https://github.com/dsyfb437/awai/tree/main/scripts/demo-widgets)。

## 放一只海鸥

在同一个 `export default` 里，和 `music` 并列加上 `companion`。只留 `companion` 也可以，导航入口会变成爪印。

```ts
companion: {
  enabled: true,
  kind: 'gull',
  name: '海鸥',
  position: 'right',
  width: 108,
  height: 116,
  hideOnMobile: true,
  startHidden: true,
  messages: ['有薯条吗？', '看海的话，坐右边。'],
},
```

`position` 可选 `'left'` 和 `'right'`，宽高单位是像素。`startHidden: true` 会等读者主动打开才加载，默认是 `false`。`hideOnMobile` 默认开启，窗口小于 768 像素时不显示也不加载模型。点海鸥会依次显示 `messages` 里的话，省略这一项就只做动作。指向海鸥或用键盘聚焦可看到关闭按钮。系统开启「减少动态效果」时保留对话，停用动作。

## 换成 Live2D

用下面的 `companion` 替换海鸥。示例采用 PixiJS 6、Cubism Core 和 [pixi-live2d-display 0.4 的 Cubism 4 构建](https://github.com/guansss/pixi-live2d-display)。请自行准备有权使用和分发的[运行库](https://www.live2d.com/en/sdk/download/web/)和模型，主题没有打包第三方运行库或人物素材。

```ts
companion: {
  enabled: true,
  kind: 'live2d',
  startHidden: true,
  pixi: '/live2d/pixi.min.js',
  core: '/live2d/live2dcubismcore.min.js',
  display: '/live2d/cubism4.min.js',
  model: '/live2d/model/main.model3.json',
  motion: 'TapBody',
  expression: 'Smile',
},
```

把三个浏览器脚本放在 `public/live2d/`，保留模型文件夹里的相对路径。`motion` 填模型动作组名，`expression` 填表情名，和 `.model3.json` 里的 `FileReferences.Motions`、`Expressions` 对照。模型没有对应动作或表情时可以删去这两行。

## 换成 Spine

按 [Spine Web Player 文档](https://esotericsoftware.com/spine-player)准备和导出版本匹配的播放器脚本与样式。下面以 4.2 的浏览器构建为例。将导出的骨骼、图集和贴图一并放到 `public/spine/`。图集文件内的贴图路径要能找到对应图片。

```ts
companion: {
  enabled: true,
  kind: 'spine',
  startHidden: true,
  player: '/spine/spine-player.min.js',
  css: '/spine/spine-player.min.css',
  skeleton: '/spine/main.json',
  atlas: '/spine/main.atlas',
  idle: 'idle',
  motion: 'wave',
  premultipliedAlpha: true,
},
```

`idle` 必填，`motion` 是点击时播放一次的动作，播完回到 `idle`。`premultipliedAlpha` 应和导出贴图时的预乘透明度设置一致。

两种模型都只应加载可信的脚本。出现「模型加载失败」时，先看浏览器网络面板，检查脚本、贴图和模型路径，再对照导出版本和动作名。测试时记得把窗口拉宽到 768 像素以上。
