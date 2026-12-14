import { I18N } from 'astrowind:config';

// Interface language is site-wide. A post can declare a different writing language.
export const english = /^en(?:-|$)/i.test(I18N.language);
export const ui = (zh: string, en: string) => (english ? en : zh);
