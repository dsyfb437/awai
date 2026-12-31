---
title: 看板娘
description: 内置海鸥、Live2D 和 Spine 模型。
order: 22
group: 扩展功能
aliases: [Live2D, Spine]
---

在 `site/widgets.ts` 中修改 `companion`。默认关闭。主题自带一只海鸥，Live2D 和 Spine 需要自备模型。

## 放一只海鸥

只开启看板娘时，点导航栏的爪印。如果也开启了[音乐播放器](widgets.md)，入口在播放器的「…」菜单里。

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
