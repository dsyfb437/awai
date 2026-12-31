// Both the build and the local preview use these pairs (light, dark).
export const accents = {
  default: ['#086c91', '#86d7f4'],
  jade: ['#087565', '#72dec5'],
  violet: ['#7051a5', '#cbb4ff'],
  berry: ['#a23c61', '#ffaac9'],
  amber: ['#985317', '#f7bd7a'],
} as const;
export type Accent = keyof typeof accents | `#${string}`;
export function isAccent(value: unknown): value is Accent {
  return typeof value === 'string' && (Object.hasOwn(accents, value) || /^#[a-f0-9]{6}$/i.test(value));
}

// CJK names typically fill about twice as much space as Latin letters.
// Keep the static heading and the wizard in sync without measuring after paint.
export function openingTitleSize(title: string) {
  const units = String(title).replace(
    /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu,
    'aa'
  ).length;
  return units > 10 ? 'long' : units > 5 ? 'medium' : 'short';
}

export const metrics = {
  width: { min: 36, max: 52, step: 1, initial: 52, unit: 'rem' },
  size: { min: 16, max: 22, step: 1, initial: 18, unit: 'px' },
  leading: { min: 1.5, max: 2.2, step: 0.01, initial: 1.88, unit: '' },
} as const;
export type Measure = keyof typeof metrics;
export type Reading = Record<Measure, number | 'inherit'>;
export const inheritReading: Reading = { width: 'inherit', size: 'inherit', leading: 'inherit' };

export function isMeasure(key: Measure, value: unknown) {
  const { min, max, step } = metrics[key];
  return (
    value === 'inherit' ||
    (typeof value === 'number' &&
      value >= min &&
      value <= max &&
      Math.abs(value / step - Math.round(value / step)) < 1e-6)
  );
}

export function readingStyle(reading: Reading) {
  return (Object.keys(metrics) as Measure[])
    .flatMap((key) => {
      const value = reading[key];
      if (value === 'inherit' || !isMeasure(key, value)) return [];
      return ['--aw-reading-' + key + ':' + value + metrics[key].unit];
    })
    .join(';');
}

// Adjust the requested colour just enough to read links against both stock backgrounds.
export function accentPair(accent: Accent) {
  if (!accent.startsWith('#')) return accents[accent as keyof typeof accents];
  const rgb = [1, 3, 5].map((i) => parseInt(accent.slice(i, i + 2), 16));
  function tone(dark: boolean) {
    for (let i = 0; i <= 100; i++) {
      const channels = rgb.map((v) => Math.round(v + ((Number(dark) * 255 - v) * i) / 100));
      const [r, g, b] = channels.map((v) => (v <= 10 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4));
      const light = r * 0.2126 + g * 0.7152 + b * 0.0722;
      if (dark ? light >= 0.44 : light <= 0.155)
        return '#' + channels.map((v) => v.toString(16).padStart(2, '0')).join('');
    }
    return dark ? '#ffffff' : '#000000';
  }
  return [tone(false), tone(true)] as const;
}

export const fontStacks = {
  inter: 'var(--font-inter)',
  system: 'system-ui, sans-serif',
  serif: 'ui-serif, Georgia, "Songti SC", SimSun, serif',
} as const;
export type FontChoice = keyof typeof fontStacks;

export function accentStyle(accent: Accent) {
  const [day, night] = accentPair(accent);
  const ink = 'light-dark(' + day + ',' + night + ')';
  return ['--aw-link', '--aw-blue', '--aw-color-link', '--aw-color-brand', '--aw-color-primary']
    .map((key) => key + ':' + ink)
    .join(';');
}

export interface Appearance {
  layout: 'list' | 'grid' | 'columns';
  cover: 'left' | 'right' | 'none';
  font: FontChoice;
  accent: Accent;
  icons: boolean;
  reading?: Reading;
}

// Only choices made in the picker belong here. No filenames, posts or site configuration.
export function appearanceYaml({ layout, cover, font, accent, icons, reading }: Appearance) {
  return [
    'ui:',
    '  accent: ' + (accent.startsWith('#') ? JSON.stringify(accent) : accent),
    ...(reading ? ['  reading:', ...Object.entries(reading).map(([name, value]) => '    ' + name + ': ' + value)] : []),
    '  navIcons: ' + icons,
    '  fonts:',
    '    body: ' + font,
    '    heading: inherit',
    'apps:',
    '  blog:',
    '    list:',
    '      layout: ' + layout,
    '      mobileLayout: inherit',
    '      showCovers: ' + (cover !== 'none'),
    ...(cover === 'none' ? [] : ['      coverPosition: ' + cover]),
    '',
  ].join('\n');
}
