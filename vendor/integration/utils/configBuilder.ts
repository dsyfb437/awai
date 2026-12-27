import { validateLocales, type Locale } from '../../../src/i18n/locales.ts';
import merge from 'lodash.merge';
import {
  accents,
  isAccent,
  inheritReading,
  isMeasure,
  metrics,
  type Measure,
  type Reading,
  type Accent,
} from '../../../src/utils/appearance.ts';
import { calloutThemes } from '../../../src/utils/callout-options.ts';
import { sitePreset, type Preset } from './presets.ts';
import { checkKeys, checkSiteAddress } from './config-keys.ts';
import { postRoutePrefix } from '../../../src/utils/blog-routes.ts';

import type { MetaData } from '~/types';

export type Config = {
  site?: SiteConfig;
  metadata?: MetaDataConfig;
  i18n?: I18NConfig;
  apps?: {
    blog?: AppBlogConfig;
  };
  ui?: unknown;
  analytics?: unknown;
};

export interface SiteConfig extends Preset {
  author?: string;
  name: string;
  timeZone: string;
  hostedPaths: string[];
  site?: string;
  base?: string;
  trailingSlash?: boolean;
  googleSiteVerificationId?: string;
}
export interface MetaDataConfig extends Omit<MetaData, 'title'> {
  title?: {
    default: string;
    template: string;
  };
}
export interface I18NConfig {
  locales: Locale[];
  /** Derived for a single rendering pass. */
  primary?: string;
  rootBase?: string;
  folder?: Locale;
  language: string;
  textDirection: string;
  dateFormatter?: Intl.DateTimeFormat;
}
export interface AppBlogConfig {
  isEnabled: boolean;
  postsPerPage: number;
  feed: { contentMode: 'full' | 'summary'; topics: boolean };
  randomCoverMode: 'build' | 'cache' | 'refresh' | 'off';
  isRelatedPostsEnabled: boolean;
  relatedPostsCount: number;
  relatedPostsMode: 'smart' | 'taxonomy';
  randomPostsCount: number;
  post: {
    isEnabled: boolean;
    permalink: string;
    showAuthor: boolean;
    showUpdated: boolean;
    showReadingTime: boolean;
    showWordCount: boolean;
    showViews: boolean;
    viewTimeoutMs: number;
    outdatedAfterDays: number;
    imageCaptions: boolean;
    externalLinksNewTab: boolean;
    noReferrerDomains: string[];
    imageGrids: boolean;
    codeGroups: boolean;
    spoilers: boolean;
    githubCards: boolean;
    githubCardStats: boolean;
    emailProtection: boolean;
    wikiLinks: boolean;
    postCards: boolean;
    mermaid: boolean;
    plantuml: boolean;
    diagramControls: boolean;
    pythonAdmonitions: boolean;
    calloutTheme: (typeof calloutThemes)[number];
    codeLanguageIcons: boolean;
    mdxComponents: boolean;
    githubUser: string;
    showNavigation: boolean;
    showSeries: boolean;
    showBacklinks: boolean;
    showProject: boolean;
    showSourceLink: boolean;
    showCover: boolean;
    showToc: boolean;
    imageZoom: boolean;
    showShare: boolean;
    sharePoster: boolean;
    robots: {
      index: boolean;
      follow: boolean;
    };
  };
  list: {
    isEnabled: boolean;
    showDescription?: boolean;
    mobileLayout: 'inherit' | 'list' | 'grid' | 'columns';
    allowLayoutSwitch: boolean;
    coverPosition: 'left' | 'right';
    showCovers: boolean;
    coverPlaceholder: boolean;
    descriptionLines: number;
    showDate: boolean;
    showCategory: boolean;
    tagCount: number;
    showReadingTime: boolean;
    showWordCount: boolean;
    showLock: boolean;
    showCategoryBar: boolean;
    collapsibleArchive: boolean;
    layout: 'list' | 'grid' | 'columns';
    pathname: string;
    robots: {
      index: boolean;
      follow: boolean;
    };
  };
  category: {
    isEnabled: boolean;
    pathname: string;
    robots: {
      index: boolean;
      follow: boolean;
    };
  };
  tag: {
    isEnabled: boolean;
    pathname: string;
    robots: {
      index: boolean;
      follow: boolean;
    };
  };
}
export interface AnalyticsConfig {
  vendors: {
    googleAnalytics: {
      id?: string;
      partytown?: boolean;
    };
  };
}

export interface UIConfig {
  theme: string;
  accent: Accent;
  avatar: string;
  reading: Reading;
  navIcons: 'inherit' | boolean;
  fonts: { body: string; heading: string; subset: boolean };
}

const DEFAULT_SITE_NAME = 'Website';

const getSite = (config: Config) => {
  const _default = {
    name: DEFAULT_SITE_NAME,
    timeZone: 'UTC',
    hostedPaths: [],
    site: undefined,
    base: '/',
    trailingSlash: false,

    googleSiteVerificationId: '',
  };

  checkKeys(config?.site, { ..._default, author: '', preset: '', sections: [] }, 'site');
  sitePreset(config?.site);
  const value = merge({}, _default, config?.site ?? {}) as SiteConfig;
  checkSiteAddress(value.site, value.base);
  if (
    !value.hostedPaths.every(
      (p) =>
        typeof p === 'string' &&
        /^\/[\w-]+(?:\/[\w-]+)*\/?$/.test(p) &&
        !((value.base || '/') + '/').startsWith(p.replace(/\/$/, '') + '/')
    )
  )
    throw new Error("site.hostedPaths 请填写单独部署的子目录，如 ['/wiki/']，不能包含站点自身");
  if (!value.name.trim()) throw new Error('site.name 不能为空');
  try {
    new Intl.DateTimeFormat('en', { timeZone: value.timeZone });
  } catch {
    throw new Error('site.timeZone 请填写有效的时区，如 Asia/Shanghai 或 UTC');
  }
  return value;
};

const getMetadata = (config: Config) => {
  const siteConfig = getSite(config);

  const _default = {
    title: {
      default: siteConfig?.name || DEFAULT_SITE_NAME,
      template: '%s — ' + siteConfig.name,
    },
    description: '',
    robots: {
      index: false,
      follow: false,
    },
    openGraph: {
      type: 'website',
    },
  };

  checkKeys(
    config?.metadata,
    {
      ..._default,
      canonical: '',
      ignoreTitleTemplate: false,
      openGraph: {
        ..._default.openGraph,
        url: '',
        siteName: '',
        locale: '',
        images: [{ url: '', width: 0, height: 0 }],
        article: {
          publishedTime: undefined,
          modifiedTime: undefined,
          expirationTime: undefined,
          authors: [],
          section: '',
          tags: [],
        },
      },
      twitter: { handle: '', site: '', cardType: '' },
    },
    'metadata'
  );
  return merge({}, _default, config?.metadata ?? {}) as MetaDataConfig;
};

const getI18N = (config: Config) => {
  const _default = {
    language: 'en',
    locales: [] as Locale[],
    textDirection: 'ltr',
  };

  checkKeys(config?.i18n, _default, 'i18n');
  const value = merge({}, _default, config?.i18n ?? {});

  if (typeof value.language !== 'string' || !Intl.getCanonicalLocales(value.language).length)
    throw new Error('i18n.language 请填写有效的语言标签');
  validateLocales(value.language, value.locales);
  if (!['ltr', 'rtl'].includes(value.textDirection)) throw new Error('i18n.textDirection 请填写 ltr 或 rtl');
  return value as I18NConfig;
};

const getAppBlog = (config: Config) => {
  const _default = {
    isEnabled: false,
    postsPerPage: 6,
    randomCoverMode: 'build',
    feed: { contentMode: 'full', topics: true },
    isRelatedPostsEnabled: false,
    relatedPostsCount: 4,
    relatedPostsMode: 'smart',
    randomPostsCount: 0,
    post: {
      isEnabled: true,
      permalink: '/posts/%slug%',
      showAuthor: false,
      showUpdated: true,
      showReadingTime: true,
      showWordCount: true,
      showViews: true,
      viewTimeoutMs: 12000,
      outdatedAfterDays: 30,
      imageCaptions: true,
      externalLinksNewTab: false,
      noReferrerDomains: [],
      imageGrids: true,
      codeGroups: true,
      spoilers: true,
      githubCards: true,
      githubCardStats: false,
      emailProtection: false,
      wikiLinks: true,
      postCards: true,
      mermaid: true,
      plantuml: true,
      diagramControls: true,
      pythonAdmonitions: true,
      calloutTheme: 'github',
      codeLanguageIcons: true,
      mdxComponents: true,
      githubUser: '',
      showNavigation: true,
      showSeries: true,
      showBacklinks: true,
      showProject: true,
      showSourceLink: true,
      showCover: true,
      showToc: true,
      imageZoom: true,
      showShare: true,
      sharePoster: true,
      robots: {
        index: true,
        follow: true,
      },
    },
    list: {
      isEnabled: true,
      showDescription: true,
      mobileLayout: 'inherit',
      allowLayoutSwitch: false,
      coverPosition: 'left',
      showCovers: true,
      coverPlaceholder: true,
      descriptionLines: 0,
      showDate: false,
      showCategory: false,
      tagCount: 0,
      showReadingTime: false,
      showWordCount: false,
      showLock: true,
      showCategoryBar: false,
      collapsibleArchive: false,
      layout: 'list',
      pathname: '/',
      robots: {
        index: true,
        follow: true,
      },
    },
    category: {
      isEnabled: true,
      pathname: 'categories',
      robots: {
        index: true,
        follow: true,
      },
    },
    tag: {
      isEnabled: true,
      pathname: 'tags',
      robots: {
        index: false,
        follow: true,
      },
    },
  };

  checkKeys(config?.apps, { blog: _default }, 'apps');
  const blog = merge({}, _default, config?.apps?.blog ?? {}) as AppBlogConfig;
  if (!Number.isSafeInteger(blog.postsPerPage) || blog.postsPerPage < 1)
    throw new Error('apps.blog.postsPerPage 请填写正整数');
  if (!['build', 'cache', 'refresh', 'off'].includes(blog.randomCoverMode))
    throw new Error('apps.blog.randomCoverMode 请填写 build、cache、refresh 或 off');
  postRoutePrefix(blog.post.permalink);
  if (!['list', 'grid', 'columns'].includes(blog.list.layout))
    throw new Error('apps.blog.list.layout 请填写 list、grid 或 columns');
  if (!['inherit', 'list', 'grid', 'columns'].includes(blog.list.mobileLayout)) {
    throw new Error('apps.blog.list.mobileLayout 请填写 inherit、list、grid 或 columns');
  }
  if (!['left', 'right'].includes(blog.list.coverPosition)) {
    throw new Error('apps.blog.list.coverPosition 请填写 left 或 right');
  }
  for (const key of ['descriptionLines', 'tagCount'] as const) {
    if (!Number.isSafeInteger(blog.list[key]) || blog.list[key] < 0)
      throw new Error('apps.blog.list.' + key + ' 须为非负整数');
  }
  if (!['smart', 'taxonomy'].includes(blog.relatedPostsMode)) {
    throw new Error('apps.blog.relatedPostsMode 请填写 smart 或 taxonomy');
  }
  for (const key of ['relatedPostsCount', 'randomPostsCount'] as const) {
    if (!Number.isSafeInteger(blog[key]) || blog[key] < 0) throw new Error('apps.blog.' + key + ' 须为非负整数');
  }
  if (!calloutThemes.includes(blog.post.calloutTheme)) {
    throw new Error('apps.blog.post.calloutTheme 请选择 github、obsidian、vitepress 或 docusaurus');
  }
  if (
    typeof blog.post.githubUser !== 'string' ||
    (blog.post.githubUser && !/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(blog.post.githubUser))
  ) {
    throw new Error('apps.blog.post.githubUser 请填写 GitHub 用户名，或留空字符串');
  }
  if (
    !Array.isArray(blog.post.noReferrerDomains) ||
    !blog.post.noReferrerDomains.every(
      (item) => typeof item === 'string' && /^(?:\*\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*$/i.test(item)
    )
  ) {
    throw new Error("apps.blog.post.noReferrerDomains 请填写域名数组，例如 ['example.org', '*.example.org']");
  }
  if (
    !Number.isSafeInteger(blog.post.viewTimeoutMs) ||
    blog.post.viewTimeoutMs < 1 ||
    blog.post.viewTimeoutMs > 2147483647
  ) {
    throw new Error('apps.blog.post.viewTimeoutMs 请填写 1 至 2147483647 之间的整数，单位为毫秒');
  }
  if (!Number.isSafeInteger(blog.post.outdatedAfterDays) || blog.post.outdatedAfterDays < 0) {
    throw new Error('apps.blog.post.outdatedAfterDays 请填写非负整数，0 表示关闭');
  }
  if (!['full', 'summary'].includes(blog.feed.contentMode)) {
    throw new Error('apps.blog.feed.contentMode 请填写 full 或 summary');
  }
  return blog;
};

const getUI = (config: Config) => {
  const _default = {
    theme: 'system',
    accent: 'default',
    avatar: '',
    reading: inheritReading,
    navIcons: 'inherit',
    fonts: { body: 'inter', heading: 'inherit', subset: true },
  };
  // navIcons also accepts a boolean. Validate the union after merging.
  checkKeys(
    config?.ui,
    { ..._default, navIcons: undefined, reading: { width: undefined, size: undefined, leading: undefined } },
    'ui'
  );
  const ui = merge({}, _default, config?.ui ?? {}) as UIConfig;
  if (!isAccent(ui.accent))
    throw new Error('ui.accent 请填 ' + Object.keys(accents).join('、') + ' 或带引号的 "#RRGGBB"。');
  if (
    ui.avatar &&
    !/^(?:[\p{L}\p{N}_-]+\/)*[\p{L}\p{N}_-][\p{L}\p{N}_.-]*\.(?:jpe?g|png|webp|gif|avif)$/iu.test(ui.avatar)
  )
    throw new Error('ui.avatar 请填 public 目录下的图片路径，如 images/avatar.webp');
  for (const key of Object.keys(metrics) as Measure[]) {
    const { min, max, step } = metrics[key];
    if (!isMeasure(key, ui.reading[key]))
      throw new Error('ui.reading.' + key + ' 请填 inherit 或 ' + min + ' 至 ' + max + ' 之间的数字，步长 ' + step);
  }
  if (ui.navIcons !== 'inherit' && typeof ui.navIcons !== 'boolean')
    throw new Error('ui.navIcons 请填写 inherit、true 或 false');
  if (!['system', 'light', 'dark', 'light:only', 'dark:only'].includes(ui.theme))
    throw new Error('ui.theme 请填写 system、light、dark、light:only 或 dark:only');
  if (typeof ui.fonts?.subset !== 'boolean') throw new Error('ui.fonts.subset 请填写 true 或 false');
  for (const slot of ['body', 'heading'] as const) {
    const font = ui.fonts[slot];
    if (slot === 'heading' && font === 'inherit') continue;
    if (
      typeof font !== 'string' ||
      (!['inter', 'system', 'serif'].includes(font) &&
        !/^[\p{L}\p{N}_ -][\p{L}\p{N}._ -]*\.(?:otf|ttf|woff2?)$/iu.test(font))
    )
      throw new Error('ui.fonts.' + slot + ' 请填写预设名或 fonts 目录下的字体文件名');
  }
  return ui;
};

const getAnalytics = (config: Config) => {
  const _default = {
    vendors: {
      googleAnalytics: {
        id: undefined,
        partytown: true,
      },
    },
  };

  checkKeys(config?.analytics, _default, 'analytics');
  return merge({}, _default, config?.analytics ?? {}) as AnalyticsConfig;
};

export default (config: Config) => {
  checkKeys(config, {
    site: undefined,
    metadata: undefined,
    i18n: undefined,
    apps: undefined,
    ui: undefined,
    analytics: undefined,
  });
  return {
    SITE: getSite(config),
    I18N: getI18N(config),
    METADATA: getMetadata(config),
    APP_BLOG: getAppBlog(config),
    UI: getUI(config),
    ANALYTICS: getAnalytics(config),
  };
};
