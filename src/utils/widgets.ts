export interface Track {
  title: string;
  artist?: string;
  /** Path below public/ or an HTTPS URL. */
  src: string;
  cover?: string;
  /** Optional length in seconds, shown before metadata loads. */
  duration?: number;
  /** A UTF-8 .lrc file. */
  lyrics?: string;
}

export interface Music {
  enabled: boolean;
  tracks: Track[];
  volume?: number;
  repeat?: 'all' | 'one' | 'off';
}

interface Friend {
  enabled: boolean;
  name?: string;
  position?: 'left' | 'right';
  width?: number;
  height?: number;
  hideOnMobile?: boolean;
  /** When true, wait for the first explicit request before downloading the model. */
  startHidden?: boolean;
  messages?: string[];
}

export type Companion = Friend &
  (
    | { kind: 'gull' }
    | {
        kind: 'live2d';
        pixi: string;
        core: string;
        display: string;
        model: string;
        motion?: string;
        expression?: string;
      }
    | {
        kind: 'spine';
        player: string;
        css: string;
        skeleton: string;
        atlas: string;
        idle: string;
        motion?: string;
        premultipliedAlpha?: boolean;
      }
  );

export interface Widgets {
  music?: Music;
  companion?: Companion;
}

function assetPath(value: string, base: string) {
  const path = value?.trim();
  const error = new Error('site/widgets.ts 里的资源请填写 public 下的路径或完整的 HTTPS 地址。');
  if (!path || path.includes('\\') || [...path].some((ch) => ch.charCodeAt(0) < 32) || path.startsWith('//'))
    throw error;
  if (/^https:\/\//i.test(path)) {
    const url = new URL(path);
    if (!url.hostname || url.username || url.password) throw error;
    return url.href;
  }
  if (/^[a-z][\w+.-]*:/i.test(path) || /(^|\/)(\.|%2e){2}(\/|$)/i.test(path)) throw error;
  return base.replace(/\/+$/, '') + '/' + path.replace(/^\/+/, '');
}

function clamp(input: number | undefined, fallback: number, min: number, max: number) {
  return typeof input === 'number' && Number.isFinite(input) ? Math.min(max, Math.max(min, input)) : fallback;
}

// Whitelist client-side fields. Disabled widgets (including all URLs) stay out of the HTML.
export function resolveWidgets(config: Widgets | undefined, base = '/') {
  const asset = (value: string) => assetPath(value, base);
  const m = config?.music;
  const c = config?.companion;
  const music =
    m?.enabled === true
      ? {
          tracks: m.tracks.map((t) => {
            if (!t.title?.trim()) throw new Error('site/widgets.ts 的每首曲目都需要 title。');
            return {
              title: t.title.trim(),
              artist: t.artist?.trim(),
              src: asset(t.src),
              cover: t.cover && asset(t.cover),
              lyrics: t.lyrics && asset(t.lyrics),
              duration: t.duration && Number.isFinite(t.duration) && t.duration > 0 ? t.duration : undefined,
            };
          }),
          volume: clamp(m.volume, 0.5, 0, 1),
          repeat: m.repeat ?? 'all',
        }
      : undefined;
  if (music && !['all', 'one', 'off'].includes(music.repeat))
    throw new Error('请把 music.repeat 设成 all、one 或 off。');
  if (music && !music.tracks.length) throw new Error('请在 site/widgets.ts 添加至少一首曲目，或关闭 music.enabled。');
  function model(c: Companion) {
    const common = {
      name: c.name?.trim(),
      position: c.position === 'left' ? 'left' : 'right',
      width: clamp(c.width, c.kind === 'gull' ? 108 : 180, 64, 400),
      height: clamp(c.height, c.kind === 'gull' ? 116 : 240, 64, 520),
      hideOnMobile: c.hideOnMobile !== false,
      startHidden: !!c.startHidden,
      messages: c.messages?.filter((s) => s.trim()) ?? [],
    };
    switch (c.kind) {
      case 'live2d':
        return {
          ...common,
          kind: c.kind,
          pixi: asset(c.pixi),
          core: asset(c.core),
          display: asset(c.display),
          model: asset(c.model),
          motion: c.motion,
          expression: c.expression,
        };
      case 'spine':
        if (!c.idle?.trim()) throw new Error('请在 site/widgets.ts 填写 Spine 的待机动画名 idle。');
        return {
          ...common,
          kind: c.kind,
          player: asset(c.player),
          css: asset(c.css),
          skeleton: asset(c.skeleton),
          atlas: asset(c.atlas),
          idle: c.idle,
          motion: c.motion,
          premultipliedAlpha: c.premultipliedAlpha ?? true,
        };
      case 'gull':
        return { ...common, kind: c.kind };
      default:
        throw new Error('site/widgets.ts 的 companion.kind 只支持 gull、live2d 或 spine。');
    }
  }
  const companion = c?.enabled === true ? model(c) : undefined;
  if (!music && !companion) return;
  return { music, companion, key: 'awai:widgets:' + (base || '/') + ':' };
}

export type ActiveWidgets = NonNullable<ReturnType<typeof resolveWidgets>>;
export type ActiveCompanion = NonNullable<ActiveWidgets['companion']>;
export type ActiveMusic = NonNullable<ActiveWidgets['music']>;
