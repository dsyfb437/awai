---
title: Music player
description: Tracks, cover art, playback settings and timed lyrics.
order: 21
group: Extras
aliases: [Playlist, LRC]
---

Open the [English demo](https://awai-demo.vercel.app/en/), click the note in the header and pick **Sunday**. Watch the timed caption change. Follow a post link and the panel closes while the music continues.

The player is off by default. Edit `music` in `site/widgets.ts`.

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
