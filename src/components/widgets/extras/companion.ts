import type { ActiveCompanion } from '~/utils/widgets';
import gull from './gull.svg?url';

export interface Renderer {
  greet(): void;
  pause(value: boolean): void;
  destroy(): void;
}

// Each stage belongs to just one attempt. If the visitor hides a model while its
// textures are loading, its eventual callbacks cannot paint into the next one.
const resources = new Map<string, Promise<void>>();
function load(url: string, style = false) {
  const key = (style ? 'css:' : 'js:') + url;
  const cached = resources.get(key);
  if (cached) return cached;
  const promise = new Promise<void>((resolve, reject) => {
    const el = style ? document.createElement('link') : document.createElement('script');
    if (el instanceof HTMLLinkElement) {
      el.rel = 'stylesheet';
      el.href = url;
    } else {
      el.src = url;
      el.async = true;
    }
    el.referrerPolicy = 'no-referrer';
    const timeout = window.setTimeout(failed, 20000);
    function failed() {
      window.clearTimeout(timeout);
      el.remove();
      resources.delete(key);
      reject(new Error('Companion runtime unavailable'));
    }
    el.addEventListener('error', failed, { once: true });
    el.addEventListener(
      'load',
      () => {
        window.clearTimeout(timeout);
        resolve();
      },
      { once: true }
    );
    // A stylesheet inside the persisted widget survives Astro head replacement.
    (style ? (document.getElementById('aw-widgets') ?? document.head) : document.head).append(el);
  });
  resources.set(key, promise);
  return promise;
}

interface PixiModel {
  width: number;
  height: number;
  autoUpdate: boolean;
  anchor: { set(value: number): void };
  scale: { set(value: number): void };
  position: { set(x: number, y: number): void };
  motion(group: string, index?: number, priority?: number): Promise<boolean>;
  expression(name: string): Promise<boolean>;
  destroy(options?: { children: boolean }): void;
}
interface Pixi {
  Application: new (options: Record<string, unknown>) => {
    view: HTMLCanvasElement;
    stage: { addChild(model: PixiModel): void };
    stop(): void;
    start(): void;
    render(): void;
    destroy(removeView: boolean, options: { children: boolean; texture: boolean; baseTexture: boolean }): void;
  };
  live2d: { Live2DModel: { from(path: string, options: { autoInteract: boolean }): Promise<PixiModel> } };
}
async function live2d(
  stage: HTMLElement,
  c: Extract<ActiveCompanion, { kind: 'live2d' }>,
  signal: AbortSignal
): Promise<Renderer> {
  for (const url of [c.pixi, c.core, c.display]) {
    await load(url);
    signal.throwIfAborted();
  }
  const pixi = (window as Window & { PIXI?: Pixi }).PIXI;
  if (!pixi?.live2d?.Live2DModel) throw new Error('Missing PIXI.live2d');
  const model = await pixi.live2d.Live2DModel.from(c.model, { autoInteract: false });
  if (signal.aborted) {
    model.destroy({ children: true });
    signal.throwIfAborted();
  }
  let app: InstanceType<Pixi['Application']>;
  try {
    app = new pixi.Application({
      width: c.width,
      height: c.height,
      resolution: Math.min(2, devicePixelRatio || 1),
      autoDensity: true,
      backgroundAlpha: 0,
      antialias: true,
    });
  } catch (error) {
    model.destroy({ children: true });
    throw error;
  }
  try {
    stage.append(app.view);
    app.stage.addChild(model);
    model.anchor.set(0.5);
    model.scale.set(Math.min(c.width / model.width, c.height / model.height));
    model.position.set(c.width / 2, c.height / 2);
    app.render();
  } catch (error) {
    app.destroy(true, { children: true, texture: true, baseTexture: true });
    throw error;
  }
  return {
    greet() {
      if (c.motion) void model.motion(c.motion, undefined, 3).catch(() => false);
      if (c.expression) void model.expression(c.expression).catch(() => false);
    },
    pause(value) {
      model.autoUpdate = !value;
      if (value) app.stop();
      else app.start();
    },
    destroy() {
      app.destroy(true, { children: true, texture: true, baseTexture: true });
    },
  };
}

interface Spine {
  play(): void;
  pause(): void;
  dispose(): void;
  setAnimation(name: string, loop: boolean): unknown;
  addAnimation(name: string, loop: boolean, delay: number): unknown;
  skeleton?: { data: { findAnimation(name: string): unknown } };
}
async function spine(
  stage: HTMLElement,
  c: Extract<ActiveCompanion, { kind: 'spine' }>,
  signal: AbortSignal
): Promise<Renderer> {
  await Promise.all([load(c.player), load(c.css, true)]);
  signal.throwIfAborted();
  const Player = (
    window as Window & { spine?: { SpinePlayer: new (parent: HTMLElement, options: Record<string, unknown>) => Spine } }
  ).spine?.SpinePlayer;
  if (!Player) throw new Error('Missing Spine Player');
  return new Promise((resolve, reject) => {
    let player: Spine | undefined;
    function fail() {
      signal.removeEventListener('abort', fail);
      player?.dispose();
      player = undefined;
      reject(new Error('Could not load skeleton'));
    }
    signal.addEventListener('abort', fail, { once: true });
    player = new Player(stage, {
      skeleton: c.skeleton,
      atlas: c.atlas,
      animation: c.idle,
      showControls: false,
      showLoading: false,
      premultipliedAlpha: c.premultipliedAlpha,
      alpha: true,
      backgroundColor: '00000000',
      success(p: Spine) {
        signal.removeEventListener('abort', fail);
        if (signal.aborted) return;
        resolve({
          greet() {
            if (!c.motion || !p.skeleton?.data.findAnimation(c.motion)) return;
            p.setAnimation(c.motion, false);
            p.addAnimation(c.idle, true, 0);
          },
          pause(value) {
            if (value) p.pause();
            else p.play();
          },
          destroy() {
            p.dispose();
          },
        });
      },
      error() {
        queueMicrotask(fail);
      },
    });
  });
}

export async function createCompanion(parent: HTMLElement, c: ActiveCompanion, signal: AbortSignal): Promise<Renderer> {
  const stage = document.createElement('div');
  parent.replaceChildren(stage);
  if (c.kind === 'live2d') return live2d(stage, c, signal);
  if (c.kind === 'spine') return spine(stage, c, signal);
  const img = new Image();
  img.alt = '';
  img.src = gull;
  stage.append(img);
  let hop: Animation | undefined;
  return {
    greet() {
      hop?.cancel();
      hop = img.animate(
        [
          { transform: 'scale(1)' },
          { transform: 'scale(1.05,.92)', offset: 0.14 },
          { transform: 'translateY(-12%) rotate(-7deg)', offset: 0.44 },
          { transform: 'scale(1.04,.96)', offset: 0.8 },
          { transform: 'scale(1)' },
        ],
        { duration: 440, easing: 'ease-in-out' }
      );
    },
    pause(value) {
      if (value) hop?.cancel();
    },
    destroy() {
      hop?.cancel();
      stage.remove();
    },
  };
}
