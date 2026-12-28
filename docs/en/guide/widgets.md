---
title: Music player and companions
description: Add a playlist with timed lyrics or a small companion in a corner of your blog. Use the built-in gull or bring a Live2D or Spine model.
order: 8.25
group: Your site
aliases: [Playlist, LRC, Live2D, Spine]
---

Open the [English demo](https://azusaaa.com/awai/en/), click the note in the header and pick **Sunday**. Watch the timed caption change. Follow a post link and the panel closes while the music continues. On a desktop, open **…** in the panel to meet the seagull.

Both features are off in the starter. Edit `site/widgets.ts` or create it if you’re upgrading an older blog. You can leave out either section.

## Play one track

1. Make a folder called `public/music`. Put a track you can share there, for example `public/music/home.mp3`.
2. Set its title and path in `site/widgets.ts`. Awai adds the deployment prefix, even on a site hosted at `/blog/`.
3. Run `npm run dev`. Open the note in the header and press play. If you created the config while the server was running, restart it.

```ts title="site/widgets.ts"
import type { Widgets } from '~/utils/widgets';

export default {
  music: {
    enabled: true,
    tracks: [{ title: 'Home', src: '/music/home.mp3' }],
  },
} satisfies Widgets;
```

The top right button opens the volume control. If a companion is available, **…** opens both controls. Press `Esc` or click outside to close the panel. The middle button pauses playback. Opening the player fetches the current cover. Audio and lyrics load only when you press play or select a track.

## Add tracks and lyrics

Replace `music` in the previous example. Each track needs `title` and `src`. A record appears if you omit `cover`. The optional `duration` in seconds lets the player display the length before the browser reads it from the audio.

```ts
music: {
  enabled: true,
  volume: 0.45,
  repeat: 'all',
  tracks: [
    {
      title: 'Home',
      artist: 'Lin',
      src: '/music/home.mp3',
      cover: '/music/home.webp',
      lyrics: '/music/home.lrc',
      duration: 128,
    },
    { title: 'Platform', src: '/music/platform.mp3' },
  ],
},
```

- `volume` ranges from `0` to `1` and defaults to `0.5`. Some phones use the device volume buttons.
- `repeat` defaults to `'all'`. Choose `'one'` to repeat a track or `'off'` to stop after the last one. Readers can change it in the bottom left corner.
- The browser remembers volume, mute, repeat and companion visibility. Music continues across Astro client-side navigation. A full reload, including a language link that reloads the document, or a new tab requires a new click.
- You can use a full HTTPS URL for any file. The audio URL must point to a playable file. For a streaming service’s playlist page, use the service’s own embed separately. Keep secrets out of this public configuration.

Save `home.lrc` as UTF-8. Each timestamp is in minutes and seconds. You can mark a line for two positions or use an empty line to clear the caption.

```text title="public/music/home.lrc"
[00:00.00]Arriving at the station.
[00:04.80][00:13.50]Doors open on the left.
[00:09.00]
```

If a track plays without lyrics, check the `.lrc` URL in a browser. It should return timed text. A remote server must allow cross-origin requests from your blog. See the [demo playlist and audio samples](https://github.com/dsyfb437/awai/tree/main/scripts/demo-widgets).

## Show a seagull

Add `companion` alongside `music` in the same export. If you leave out `music`, the header shows a paw.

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
