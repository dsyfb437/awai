import { I18N, TRANSLATIONS } from 'astrowind:config';

// User sites can keep their existing ui(zh, en) labels. Explicit English
// plurals and context-specific labels take priority over the shared defaults.
export const english = /^en(?:-|$)/i.test(I18N.language);
export const ui = (zh: string, en?: string) =>
  english && en !== undefined ? en : Object.hasOwn(TRANSLATIONS, zh) ? TRANSLATIONS[zh] : zh;
