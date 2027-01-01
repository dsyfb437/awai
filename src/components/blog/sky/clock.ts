import { weatherAt } from './weather';

// A view to the west. These are local clock times, not a forecast or an
// astronomical calendar. Morning light arrives before the sun enters this view.
const skyKeys = ['sky-0', 'sky-1', 'sky-2', 'sky-3', 'sky-4', 'sky-5', 'ws-cloud', 'ws-edge', 'ws-range', 'ws-hill'];

export function palette(light: string, dark: string) {
  const colors = (row: string) => row.split(/\s+/).map((hex) => Number.parseInt(hex, 16));
  return { light: colors(light), dark: colors(dark) };
}

// Six gradient stops, cloud shadow and edge, then both layers of hills.
// Keep a similar hue at each hour in both themes, with more room for the
// page white at the top of the light version.
const midnight = palette(
  'a8b7dc 687ba9 465889 465984 7585a6 afa5ba 45517c 8192b9 545f86 444f78',
  '101d2e 101e36 142546 203663 394d7c 7d82a2 213565 4f6493 344573 2a3964'
);
const blue = palette(
  'bed4f1 869bc9 607db6 717eba c59ab1 feb097 666da1 b6a9d2 806e97 635e89',
  '111d2d 162846 263e6a 3b5a89 737fa6 da9a9e 2d437a 727eae 53628e 404e7a'
);
const dawn = palette(
  'bfd7f9 9cbce1 a6bfe5 e6bfd5 ffd0b2 fff1ce c3bedf fff1db c299ae 9e8ba7',
  '101d2c 203657 415d87 896e9b c58a98 f5b58c 715e8a eab3ae 8f6484 665779'
);
const morning = palette(
  'c2dcf8 87b8e8 9bcdf0 bde3f6 ffe8c7 fff4db d8dfed fff9ed 9ebbd2 859fb9',
  '112331 204467 32678c 528ba7 98b1b2 f7c49c 64849f c5c4be 698198 50687f'
);
const noon = palette(
  'bbdcf5 69b3eb 73bff1 96d4f6 bfeafc eff9fb effaff c9e8f6 8fbcd6 75a0c0',
  '112738 1f496e 276997 3689b4 66aecb bfe5dd 74aac5 9cc9d5 517f9d 406789'
);
const afternoon = palette(
  'bfd7fa 88b9e7 9ec6e9 e7d8de ffdb9f fff3c4 c5bcda ffedcf c0a0ae 9b829f',
  '102135 203c63 39638d 7b7a9e d8a388 ffd579 596489 e4b6a4 856683 6c5879'
);
const sunset = palette(
  'c4d8f8 a4b6e1 dbb8ce f9b5a3 ffbc87 fff3bf b699c2 ffd5ae d48e8c b5788c',
  '101d31 263661 574a80 a06082 ed8b69 ffc471 614879 fab17f 9e5772 75476d'
);
const twilight = palette(
  '9fb2dc 7283bf 9f84c1 eb859b ff9f6a ffd48f 896ea6 ffbd92 b56b83 845577',
  '101e30 1b2849 3f3c79 764881 cb5c72 ff9f63 4e396e cf7085 773d66 523860'
);

// Minutes after midnight, sky, light on the houses (0 night, 1 amber, 2 day),
// stars, cloud visibility. The last entry closes the loop without a jump.
const hours: [number, ReturnType<typeof palette>, number, number, number][] = [
  [0, midnight, 0, 1, 0.34],
  [245, midnight, 0, 1, 0.34],
  [315, blue, 0.22, 0.66, 0.53],
  [380, dawn, 1.22, 0, 0.8],
  [465, morning, 1.89, 0, 0.94],
  [710, noon, 2, 0, 1],
  [850, noon, 2, 0, 1],
  [990, afternoon, 1.64, 0, 0.95],
  [1070, sunset, 1, 0, 1],
  [1115, twilight, 0.62, 0.24, 0.92],
  [1195, blue, 0.14, 0.89, 0.58],
  [1410, midnight, 0, 1, 0.34],
  [1440, midnight, 0, 1, 0.34],
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ramp = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
export function blend(a: number, b: number, t: number) {
  const channel = (bit: number) => Math.round(mix((a >> bit) & 255, (b >> bit) & 255, t));
  return `rgb(${channel(16)} ${channel(8)} ${channel(0)})`;
}

export function skyAt(now: Date, mode: 'light' | 'dark') {
  const minutes = now.getHours() * 60 + now.getMinutes();
  const stop = hours.findIndex(([end]) => end > minutes);
  const a = hours[stop - 1];
  const b = hours[stop];
  const t = ramp(minutes, a[0], b[0]);
  const illumination = mix(a[2], b[2], t);
  const stars = mix(a[3], b[3], t);
  const day = Math.max(0, illumination - 1);
  const weather = weatherAt(now);
  const sunProgress = ramp(minutes, 850, 1115);
  const night = minutes < 720 ? minutes + 1440 : minutes;
  const moonProgress = ramp(night, 1100, 1620);
  const gold = ramp(minutes, 965, 1070);
  const colors = skyKeys.map((key, i) => [key, blend(a[1][mode][i], b[1][mode][i], t)] as const);
  const setColors = (frame: HTMLElement) => {
    const set = (key: string, value: number | string) => frame.style.setProperty('--' + key, String(value));
    for (const [key, color] of colors) set(key, color);
    set('ws-stars', stars);
    set('ws-clouds', mix(a[4], b[4], t));
    set('ws-birds', ramp(illumination, 0.3, 1));
    set('ws-lamps', 0.62 - illumination * 0.31);
    set('ws-aura', 0.55 - 0.08 * illumination - 0.36 * day);
    set('ws-haze', 0.07 + 0.93 * (1 - Math.abs(illumination - 1)));

    set('ws-sunlight', blend(0xfff5d8, 0xffec8f, gold));
    set('ws-gleam', mix(0.19, 1, gold));
    set('ws-sun', ramp(minutes, 850, 930) * ramp(minutes, 1115, 1070));

    set('ws-moon', ramp(night, 1100, 1160) * ramp(night, 1620, 1560));
  };
  return { minutes, mode, weather, sunProgress, moonProgress, illumination, setColors };
}

export type Sky = ReturnType<typeof skyAt>;
type Listener = (sky: Sky) => void;
const subscribers = new Set<Listener>();
let stopClock: (() => void) | undefined;
let current: Sky | undefined;

// One timer for the page. Resync on tab restore, back/forward cache and theme changes.
export function watchSky(render: Listener, signal: AbortSignal) {
  if (signal.aborted) return;
  subscribers.add(render);
  signal.addEventListener(
    'abort',
    () => {
      subscribers.delete(render);
      if (!subscribers.size) stopClock?.();
    },
    { once: true }
  );
  if (current) return render(current);

  let timer = 0;
  const root = document.documentElement;
  const refresh = () => {
    window.clearTimeout(timer);
    const now = new Date();
    const sky = skyAt(now, root.classList.contains('dark') ? 'dark' : 'light');
    current = sky;
    for (const fn of subscribers) fn(sky);
    if (!document.hidden) timer = window.setTimeout(refresh, 60010 - (now.getTime() % 60000));
  };
  const observer = new MutationObserver(() => {
    if (root.classList.contains('dark') !== (current?.mode === 'dark')) refresh();
  });
  observer.observe(root, { attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('pageshow', refresh);
  stopClock = () => {
    window.clearTimeout(timer);
    observer.disconnect();
    document.removeEventListener('visibilitychange', refresh);
    window.removeEventListener('pageshow', refresh);
    current = undefined;
    stopClock = undefined;
  };
  refresh();
}
