export const languages = { 'zh-CN': '简体中文', en: 'English', ja: '日本語', 'zh-TW': '繁體中文' } as const;
export type Locale = keyof typeof languages;

export function languageOf(tag: string): Locale {
  if (/^en(?:-|$)/i.test(tag)) return 'en';
  if (/^ja(?:-|$)/i.test(tag)) return 'ja';
  if (/^zh-(?:TW|HK|MO|Hant)(?:-|$)/i.test(tag)) return 'zh-TW';
  return 'zh-CN';
}
export function validateLocales(primary: string, value: unknown): asserts value is Locale[] {
  if (!Array.isArray(value) || value.some((tag) => typeof tag !== 'string' || !Object.hasOwn(languages, tag)))
    throw new Error('i18n.locales 只接受由 en、ja、zh-CN、zh-TW 组成的数组');
  if (new Set([languageOf(primary), ...value]).size !== value.length + 1)
    throw new Error('i18n.locales 不应重复或包含默认语言');
}
export function prefixFor(base: string, folder = '') {
  return '/' + [base, folder].filter(Boolean).join('/').split('/').filter(Boolean).join('/');
}

export function localizedContent(kind: 'posts' | 'projects' | 'dynamic', folder: string) {
  return folder ? './src/content/locales/' + folder + '/' + kind : './src/content/' + kind;
}
