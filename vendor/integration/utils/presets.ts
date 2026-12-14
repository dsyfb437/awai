// Used by the setup CLI, the Astro config and the section routes. No virtual
// modules here — the list of routes is needed before Vite starts.
export const sectionNames = {
  guide: '主题文档',
  about: '关于本站',
  projects: '项目',
  dynamic: '动态',
  gallery: '相册',
  bangumi: '番组计划',
  friends: '友链',
  booknav: '书签',
  guestbook: '留言',
  sponsor: '支持',
} as const;

export type Section = keyof typeof sectionNames;
export type Preset = { preset?: 'minimal' | 'demo'; sections?: Section[] };

export function sitePreset({ preset = 'demo', sections = ['about'] }: Preset = {}) {
  if (preset !== 'demo' && preset !== 'minimal') throw new Error('site.preset 请填写 minimal 或 demo');
  if (!Array.isArray(sections)) throw new Error('site.sections 请填写栏目数组，如 [about, projects]');
  const seen = new Set<Section>();
  for (const key of sections) {
    if (typeof key !== 'string' || !Object.hasOwn(sectionNames, key))
      throw new Error(
        'site.sections 未知栏目 ' + JSON.stringify(key) + '，可选 ' + Object.keys(sectionNames).join(', ')
      );
    if (seen.has(key)) throw new Error('site.sections 重复栏目 ' + key);
    seen.add(key);
  }
  return { preset, sections };
}
