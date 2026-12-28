import { parseLyrics, lyricAt, type Lyric } from '~/utils/lyrics';
import type { ActiveMusic } from '~/utils/widgets';

type Labels = {
  play: string;
  pause: string;
  mute: string;
  unmute: string;
  error: string;
  lyricsError: string;
  repeat: Record<ActiveMusic['repeat'], string>;
};

function time(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

export function initPlayer(
  root: HTMLElement,
  music: ActiveMusic,
  labels: Labels,
  preference: (key: string, value?: string) => string | undefined,
  showOptions: (show: boolean) => void
) {
  // A detached element keeps its decoder and buffered audio even when Astro replaces the header.
  const audio = new Audio();
  audio.preload = 'none';
  const q = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const play = q('[data-play]');
  const seek = q<HTMLInputElement>('[data-seek]');
  const volume = q<HTMLInputElement>('[data-volume]');
  const mute = q('[data-mute]');
  const queue = q('#aw-queue');
  const list = q('[data-queue-toggle]');
  const repeat = q('[data-repeat]');
  const error = q('[data-player-error]');
  const line = q('[data-lyric]');
  const tracks = music.tracks;
  let index = 0;
  let mode = music.repeat;
  const remembered = preference('repeat');
  if (remembered === 'one' || remembered === 'all' || remembered === 'off') mode = remembered;
  let lyrics: Lyric[] = [];
  let request: AbortController | undefined;
  let attempt = 0;
  const initial = Number(preference('volume'));
  function changeVolume(value: number) {
    // Some mobile browsers delegate volume entirely to the device.
    try {
      audio.volume = value;
    } catch {
      volume.disabled = true;
    }
  }
  changeVolume(initial >= 0 && initial <= 1 ? initial : music.volume);
  audio.muted = preference('mute') === 'yes';

  function notify() {
    const playing = !audio.paused && !audio.ended && !audio.error;
    root.toggleAttribute('data-playing', playing);
    document.querySelector('[data-widget-button]')?.toggleAttribute('data-playing', playing);
    play.setAttribute('aria-label', playing ? labels.pause : labels.play);
  }
  function progress() {
    const duration = audio.duration;
    const known = Number.isFinite(duration) && duration > 0;
    seek.disabled = !known;
    seek.max = String(known ? duration : 0);
    seek.value = String(audio.currentTime);
    seek.style.setProperty('--played', (known ? (audio.currentTime / duration) * 100 : 0) + '%');
    const elapsed = time(audio.currentTime);
    seek.setAttribute('aria-valuetext', elapsed);
    q('[data-elapsed]').textContent = elapsed;
    const total = known ? duration : tracks[index].duration;
    q('[data-total]').textContent = total ? time(total) : '–:––';
    if (lyrics.length) {
      const text = lyricAt(lyrics, audio.currentTime);
      if (line.textContent !== text) line.textContent = text;
    }
  }
  function showVolume() {
    volume.value = String(audio.volume);
    volume.style.setProperty('--played', audio.volume * 100 + '%');
    const silent = audio.muted || audio.volume === 0;
    mute.setAttribute('aria-label', silent ? labels.unmute : labels.mute);
    mute.toggleAttribute('data-muted', silent);
    notify();
  }
  function showMode() {
    repeat.title = labels.repeat[mode];
    repeat.setAttribute('aria-label', repeat.title);
    repeat.dataset.repeat = mode;
  }
  function showTrack() {
    const current = tracks[index];
    q('[data-title]').textContent = current.title;
    q('[data-artist]').textContent = current.artist ?? '';
    queue
      .querySelectorAll('[data-queue-index]')
      .forEach((el, i) => el.setAttribute('aria-current', String(i === index)));
    const art = q('.aw-art span');
    const cover = current.cover ?? '';
    if (art.querySelector('img')?.getAttribute('src') === cover) return;
    art.replaceChildren();
    if (current.cover && !q('#aw-widget-panel').hidden) {
      const image = new Image();
      image.alt = '';
      image.referrerPolicy = 'no-referrer';
      image.addEventListener('error', () => image.remove(), { once: true });
      image.src = current.cover;
      art.append(image);
    }
  }
  async function getLyrics(url: string) {
    const job = new AbortController();
    request = job;
    line.hidden = false;
    try {
      const res = await fetch(url, { signal: job.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (!res.ok) throw new Error();
      const body = await res.text();
      if (job.signal.aborted) return;
      lyrics = parseLyrics(body);
      if (!lyrics.length) throw new Error();
      progress();
    } catch {
      if (!job.signal.aborted) line.textContent = labels.lyricsError;
    }
  }
  function resetLyrics() {
    request?.abort();
    lyrics = [];
    line.hidden = true;
    line.textContent = '';
  }
  function failed() {
    error.textContent = labels.error;
    error.hidden = false;
    notify();
  }
  function start(next = index, force = false) {
    const id = ++attempt;
    error.hidden = true;
    if (force || next !== index || !audio.hasAttribute('src') || audio.error) {
      index = next;
      resetLyrics();
      showTrack();
      audio.src = tracks[index].src;
      progress();
      const url = tracks[index].lyrics;
      if (url) void getLyrics(url);
    }
    // Keep play() inside the gesture. A stale rejection after skipping must not stop the new track.
    void audio
      .play()
      .then(notify)
      .catch(() => {
        if (attempt === id) failed();
      });
  }
  function toggle() {
    if (audio.paused || audio.ended || audio.error) start();
    else {
      attempt++;
      audio.pause();
    }
  }
  const skip = (by: number) => start((index + by + tracks.length) % tracks.length, true);
  play.addEventListener('click', toggle);
  q('[data-prev]').addEventListener('click', () => skip(-1));
  q('[data-next]').addEventListener('click', () => skip(1));
  repeat.addEventListener('click', () => {
    mode = mode === 'all' ? 'one' : mode === 'one' ? 'off' : 'all';
    preference('repeat', mode);
    showMode();
  });
  list.addEventListener('click', () => {
    if (queue.hidden) showOptions(false);
    queue.hidden = !queue.hidden;
    list.setAttribute('aria-expanded', String(!queue.hidden));
  });
  queue.addEventListener('click', (e) => {
    const item = e.target instanceof Element && e.target.closest<HTMLElement>('[data-queue-index]');
    if (item) start(Number(item.dataset.queueIndex), true);
  });

  seek.addEventListener('input', () => {
    if (Number.isFinite(audio.duration)) audio.currentTime = seek.valueAsNumber;
    progress();
  });
  function setVolume(v: number) {
    if (!Number.isFinite(v)) return;
    changeVolume(Math.max(0, Math.min(1, v)));
    audio.muted = false;
    preference('mute', 'no');
    preference('volume', String(audio.volume));
    showVolume();
  }
  volume.addEventListener('input', () => setVolume(volume.valueAsNumber));
  mute.addEventListener('click', () => {
    if (!audio.volume) setVolume(music.volume || 0.5);
    else audio.muted = !audio.muted;
    preference('mute', audio.muted ? 'yes' : 'no');
    showVolume();
  });
  for (const name of ['timeupdate', 'durationchange', 'loadedmetadata', 'seeked', 'emptied'])
    audio.addEventListener(name, progress);
  for (const name of ['pause', 'playing', 'play']) audio.addEventListener(name, notify);
  audio.addEventListener('error', () => {
    if (audio.hasAttribute('src') && audio.error) failed();
  });
  audio.addEventListener('ended', () => {
    if (mode === 'one') start(index, true);
    else if (mode === 'off' && index === tracks.length - 1) notify();
    else skip(1);
  });
  document.addEventListener('astro:page-load', notify);
  if (tracks.some((track) => track.cover)) {
    new MutationObserver(() => {
      if (!q('#aw-widget-panel').hidden) showTrack();
    }).observe(q('#aw-widget-panel'), { attributes: true, attributeFilter: ['hidden'] });
  }
  showMode();
  showTrack();
  showVolume();
  progress();
}
