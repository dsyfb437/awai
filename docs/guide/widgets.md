---
title: 音乐播放器
description: 曲目、封面、循环播放和 LRC 歌词。
order: 21
group: 扩展功能
aliases: [歌单, 歌词, LRC]
---

在[中文演示站](https://awai-demo.vercel.app/zh/)点导航栏的音符，选第二首《星期天》。播放时能看到一小段随时间变化的文字。点进一篇文章，面板会收起，歌还在放。

播放器默认关闭，在 `site/widgets.ts` 中配置 `music`。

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
