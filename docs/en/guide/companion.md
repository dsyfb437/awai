---
title: Companions
description: The built-in seagull, Live2D and Spine.
order: 22
group: Extras
aliases: [Live2D, Spine]
---

Edit `companion` in `site/widgets.ts`. It is off by default. The starter includes a seagull. Live2D and Spine use your own models.

## Show a seagull

Set `companion` as shown below. The header shows a paw when the [music player](widgets.md) is off. With both features enabled, open **…** in the player.

```ts
companion: {
  enabled: true,
  kind: 'gull',
  name: 'Seagull',
  position: 'right',
  width: 108,
  height: 116,
  hideOnMobile: true,
  startHidden: true,
  messages: ['Got any chips?', 'The sea is on the right.'],
},
```

Pick `'left'` or `'right'` for `position`. Sizes are in pixels. Set `startHidden: true` to wait for the first request before loading the companion. It defaults to `false`. When `hideOnMobile` is on, as it is by default, the model stays unloaded below 768 pixels. Click the gull to cycle through `messages`. Omit them to show only the animation. Hover or focus to reveal the close button. Reduced motion keeps the messages and stops the animation.

## Use a Live2D model

Replace the gull section with the following settings. This example uses PixiJS 6, Cubism Core and the [Cubism 4 build of pixi-live2d-display 0.4](https://github.com/guansss/pixi-live2d-display). Supply your own [runtime](https://www.live2d.com/en/sdk/download/web/) and model with permission to distribute both. Awai ships neither the third-party runtimes nor character assets.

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

Put the three browser scripts in `public/live2d/`. Keep paths relative to the model file intact. Check `FileReferences.Motions` for the motion group and `FileReferences.Expressions` for the expression name in `.model3.json`. Both settings are optional.

## Use a Spine model

Follow the [Spine Web Player guide](https://esotericsoftware.com/spine-player) to match the script and stylesheet to the export version. This example uses the 4.2 browser build. Copy the skeleton, atlas and textures to `public/spine/`. Keep texture paths relative to the atlas.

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

The `idle` animation is required. A click plays `motion` once and returns to `idle`. Match `premultipliedAlpha` to the texture export setting.

Use only trusted scripts for either model. If the model fails to load, check the scripts, textures and model paths in the browser’s Network panel. Check the export version, animation names and viewport width too.
