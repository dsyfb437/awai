import loadConfig from '../vendor/integration/utils/loadConfig';
import { sitePreset, type Preset } from '../vendor/integration/utils/presets';

// 改 site/config.yaml 中的 site.preset 和 site.sections 即可。路由注册早于 Astro 虚拟模块。
const config = loadConfig('site/config.yaml') as { site?: Preset & { timeZone?: string } };
export const timeZone = config?.site?.timeZone ?? 'UTC';
export const { preset, sections } = sitePreset(config?.site);
