// Both the build and the local preview use these pairs (light, dark).
export const accents = {
  default: ['#086c91', '#86d7f4'],
  jade: ['#087565', '#72dec5'],
  violet: ['#7051a5', '#cbb4ff'],
  berry: ['#a23c61', '#ffaac9'],
  amber: ['#985317', '#f7bd7a'],
} as const;
export type Accent = keyof typeof accents;

export const fontStacks = {
  inter: 'var(--font-inter)',
  system: 'system-ui, sans-serif',
  serif: 'ui-serif, Georgia, "Songti SC", SimSun, serif',
} as const;
export type FontChoice = keyof typeof fontStacks;

export function accentStyle(accent: Accent) {
  const [day, night] = accents[accent];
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
}

// Only choices made in the picker belong here. No filenames, posts or site configuration.
export function appearanceYaml({ layout, cover, font, accent, icons }: Appearance) {
  return [
    'ui:',
    '  accent: ' + accent,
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
