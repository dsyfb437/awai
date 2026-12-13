import merge from 'lodash.merge';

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

export interface SiteConfig {
  author?: string;
  name: string;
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
  language: string;
  textDirection: string;
  dateFormatter?: Intl.DateTimeFormat;
}
export interface AppBlogConfig {
  isEnabled: boolean;
  postsPerPage: number;
  feed: { contentMode: 'full' | 'summary' };
  randomCoverMode: 'build' | 'refresh' | 'off';
  isRelatedPostsEnabled: boolean;
  relatedPostsCount: number;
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
    wikiLinks: boolean;
    postCards: boolean;
    mermaid: boolean;
    mdxComponents: boolean;
    githubUser: string;
    showNavigation: boolean;
    showSeries: boolean;
    showSourceLink: boolean;
    showCover: boolean;
    showToc: boolean;
    imageZoom: boolean;
    showShare: boolean;
    robots: {
      index: boolean;
      follow: boolean;
    };
  };
  list: {
    isEnabled: boolean;
    showDescription?: boolean;
    layout: 'list' | 'grid';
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
}

const DEFAULT_SITE_NAME = 'Website';

const getSite = (config: Config) => {
  const _default = {
    name: DEFAULT_SITE_NAME,
    site: undefined,
    base: '/',
    trailingSlash: false,

    googleSiteVerificationId: '',
  };

  return merge({}, _default, config?.site ?? {}) as SiteConfig;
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

  return merge({}, _default, config?.metadata ?? {}) as MetaDataConfig;
};

const getI18N = (config: Config) => {
  const _default = {
    language: 'en',
    textDirection: 'ltr',
  };

  const value = merge({}, _default, config?.i18n ?? {});

  return value as I18NConfig;
};

const getAppBlog = (config: Config) => {
  const _default = {
    isEnabled: false,
    postsPerPage: 6,
    randomCoverMode: 'build',
    feed: { contentMode: 'full' },
    isRelatedPostsEnabled: false,
    relatedPostsCount: 4,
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
      wikiLinks: true,
      postCards: true,
      mermaid: true,
      mdxComponents: true,
      githubUser: '',
      showNavigation: true,
      showSeries: true,
      showSourceLink: true,
      showCover: true,
      showToc: true,
      imageZoom: true,
      showShare: true,
      robots: {
        index: true,
        follow: true,
      },
    },
    list: {
      isEnabled: true,
      showDescription: true,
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

  const blog = merge({}, _default, config?.apps?.blog ?? {}) as AppBlogConfig;
  for (const key of Object.keys(_default.post) as (keyof typeof _default.post)[]) {
    if (typeof _default.post[key] === 'boolean' && typeof blog.post[key] !== 'boolean') {
      throw new Error('apps.blog.post.' + key + ' 请填写 true 或 false，不要加引号');
    }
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
  };

  return merge({}, _default, config?.ui ?? {});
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

  return merge({}, _default, config?.analytics ?? {}) as AnalyticsConfig;
};

export default (config: Config) => ({
  SITE: getSite(config),
  I18N: getI18N(config),
  METADATA: getMetadata(config),
  APP_BLOG: getAppBlog(config),
  UI: getUI(config),
  ANALYTICS: getAnalytics(config),
});
