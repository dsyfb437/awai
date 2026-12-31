import { showcaseAnalytics } from '../vendor/showcase';

export * from '../site/services';

// An unconfigured handbook must never fall back to the blog's tracker.
export const umami = {
  enabled: true,
  ...(showcaseAnalytics('docs') ?? { scriptUrl: '', websiteId: '' }),
};
