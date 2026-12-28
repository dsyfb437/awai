import { I18N, SITE } from 'astrowind:config';
import { resolveWidgets, type Widgets } from '~/utils/widgets';

// A site upgraded from <1.9 may not have the file and may map ~site outside Awai.
const [config] = Object.values(import.meta.glob<Widgets>('~site/widgets.ts', { eager: true, import: 'default' }));
export const widgets = resolveWidgets(config, I18N.rootBase || SITE.base);
