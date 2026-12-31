import { documentSearch } from './vendor/document-search';
import { handbook, showcase, siteOrigin } from './vendor/showcase';
import { dictionary } from './src/i18n/messages';
import { selectEdition, localeBuild } from './vendor/locales';
import path from 'path';
import { guideLinks } from './src/utils/guide-links';
import { emailLinks } from './src/utils/email-links';
import { draftPreview } from './src/utils/draft-preview';
import { fileURLToPath } from 'url';

import { defineConfig, fontProviders } from 'astro/config';

import { rehypeHeadingIds, unified } from '@astrojs/markdown-remark';

import { releaseChecks } from './vendor/release';
import { siteMapIntegrations } from './src/utils/sitemap';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import svelte from '@astrojs/svelte';
import remarkDirective from 'remark-directive';
import {
  mdxTabs,
  wikiLinks,
  codeGroups,
  imageGrids,
  articleResources,
  articleReferences,
  repositoryLinks,
} from './src/utils/post-markup';
import { localFonts } from './src/utils/local-fonts';
import { diagramPlugin } from './src/utils/mermaid';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import pythonAdmonitions from 'remark-admonition-to-blockquote-callout';
import rehypeCallouts from 'rehype-callouts';
import { calloutOptions } from './src/utils/callout-options';
import expressiveCode from 'astro-expressive-code';
import { createPostCodeOptions } from './src/utils/post-code';
import { parseDirectiveNode } from './src/utils/remark-directive-rehype.js';
import { remarkDisplayMath } from './src/utils/remark-display-math.mjs';
import partytown from '@astrojs/partytown';
import icon from 'astro-icon';
import compress from 'astro-compress';
import type { AstroIntegration } from 'astro';

import astrowind, { readThemeConfig } from './vendor/integration';
import type { InlineConfig } from 'vite';
import { codeConfig } from './site/code';
import siteSearch from './vendor/site-search';
import { siteExtensions } from './vendor/site-extensions';
import { articleRoutes, sectionRoutes } from './src/sections/routes';

import {
  excerptRemarkPlugin,
  headingLinks,
  postImageCaptions,
  readingTimeRemarkPlugin,
  responsiveTablesRehypePlugin,
} from './src/utils/frontmatter';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const hasExternalScripts = false;
const whenExternalScripts = (items: (() => AstroIntegration) | (() => AstroIntegration)[] = []) =>
  hasExternalScripts ? (Array.isArray(items) ? items.map((item) => item()) : [items()]) : [];

interface ThemeOptions {
  profile?: string;
  cacheDir?: string;
  posts?: string;
  publicDir?: string;
  iconDir?: string;
  extra?: AstroIntegration[];
  sitemapFilter?: (url: string) => boolean;
  aliases?: Record<string, string>;
  defaultAuthor?: string;
  code?: typeof codeConfig & { compactFold?: boolean };
}
export function defineTheme(options: ThemeOptions = {}) {
  const profile = options.profile ?? path.join(__dirname, 'site');
  // Keep builds, live previews and drafts independent even when node_modules is shared.
  const command = process.argv.find((arg) => ['dev', 'build', 'check', 'sync', 'preview'].includes(arg)) ?? 'dev';
  const mode = command === 'dev' && process.env.AWAI_DRAFTS === '1' ? 'drafts' : command;
  const config = path.join(profile, 'config.yaml');
  const settings = readThemeConfig(config);
  if (handbook || showcase) {
    settings.SITE.site = siteOrigin(handbook ? 'docs' : 'demo');
    settings.SITE.base = '/';
    settings.I18N.language = 'zh-CN';
    settings.I18N.locales = ['en'];
    settings.METADATA.openGraph = {
      ...settings.METADATA.openGraph,
      images: [{ url: '/awai-{lang}.png', width: 1280, height: 640 }],
    };
    if (handbook) {
      settings.SITE.name = 'Awai';
      settings.METADATA.description =
        process.env.AWAI_EDITION === 'en'
          ? 'Install Awai, write a post and publish your blog.'
          : '安装 Awai，写第一篇文章，配置和发布博客。';
    }
  }
  const edition = selectEdition(settings);
  // scripts/showcase.mjs builds each edition into its own sibling directory.
  if ((handbook || showcase) && !edition) settings.SITE.base = '/zh';
  const cacheDir =
    (options.cacheDir ?? path.join('.astro', (options.profile ? 'site-' : 'awai-') + mode)) +
    (edition ? '-' + edition : '') +
    (handbook ? '-docs' : showcase ? '-demo' : '');
  if (!settings.SITE.author?.trim() && options.defaultAuthor) settings.SITE.author = options.defaultAuthor.trim();
  const messages = dictionary(settings.I18N.language);
  const english = /^en(?:-|$)/i.test(settings.I18N.language);
  const aliases: NonNullable<InlineConfig['resolve']>['alias'] = {
    '@/components/firefly-mdx': path.join(__dirname, 'src/components/awai-mdx.ts'),
    'awai-callouts.css': fileURLToPath(
      import.meta.resolve('rehype-callouts/theme/' + settings.APP_BLOG.post.calloutTheme)
    ),
    // The handbook shares the blog layout, but has its own Umami property.
    ...(handbook ? { '~site/services': path.join(__dirname, 'handbook/services.ts') } : {}),
    '~site': profile,
    '~posts': options.posts ?? path.join(__dirname, 'src/content/posts'),
    ...options.aliases,
    '~': path.join(__dirname, 'src'),
  };
  return defineConfig({
    ...(handbook ? { srcDir: './handbook' } : {}),
    publicDir: handbook ? './handbook/public' : (options.publicDir ?? './public'),
    cacheDir,
    output: 'static',
    prerenderConflictBehavior: 'error',

    // Prefetch a link when the reader hovers over it or gives it keyboard focus.
    prefetch: {
      prefetchAll: true,
      defaultStrategy: 'hover',
    },

    // Native Fonts API: self-hosts + subsets + preloads Inter and generates
    // metric-adjusted fallbacks. Injected via <Font /> in Layout.astro and
    // consumed through the `--font-inter` CSS variable in CustomStyles.astro.
    fonts: [
      {
        provider: fontProviders.local(),
        options: {
          variants: [{ src: ['./src/assets/fonts/inter-latin-wght-normal.woff2'], weight: '100 900', style: 'normal' }],
        },
        name: 'Inter',
        cssVariable: '--font-inter',
        fallbacks: ['sans-serif'],
      },
    ],

    integrations: [
      draftPreview(__dirname),
      ...siteMapIntegrations(options.sitemapFilter),
      // Expressive Code reads the deployment base when its setup hook runs.
      astrowind({
        config,
        settings,
      }),
      expressiveCode(
        createPostCodeOptions(options.code ?? codeConfig, settings.APP_BLOG.post.codeLanguageIcons, english, messages)
      ),
      mdx(),
      svelte(),
      icon({
        // Local SVG icons (used as <Icon name="file-name" />) live next to the other assets.
        iconDir: options.iconDir ?? './src/icons',
        include: {
          tabler: ['*'],
          'material-symbols': ['*'],
          mdi: ['*'],
          'fa7-solid': ['*'],
          'fa7-brands': ['*'],
          'simple-icons': ['osu'],
          'flat-color-icons': [
            'template',
            'gallery',
            'approval',
            'document',
            'advertising',
            'currency-exchange',
            'voice-presentation',
            'business-contact',
            'database',
          ],
        },
      }),

      ...whenExternalScripts(() =>
        partytown({
          config: { forward: ['dataLayer.push'] },
        })
      ),

      compress({
        // csso off on purpose: its parser doesn't understand the media range
        // syntax Tailwind v4 emits for breakpoints (`@media (width>=48rem)`) and
        // silently drops every one of those blocks — the site then renders as if
        // all `md:`/`lg:` classes were missing. lightningcss parses it correctly.
        CSS: { csso: false, lightningcss: { minify: true } },
        HTML: {
          'html-minifier-terser': {
            // Svelte hydrates against the exact sequence of text nodes and
            // comments from SSR. Minify the page around each island.
            ignoreCustomFragments: [/<astro-island\b[\s\S]*?<\/astro-island>/gi],
            removeAttributeQuotes: false,
          },
        },
        Image: false,
        JavaScript: true,
        SVG: false,
        Logger: 1,
      }),

      ...(handbook
        ? []
        : [articleRoutes(__dirname, settings.APP_BLOG), siteExtensions(profile), ...(options.extra ?? [])]),
      handbook ? documentSearch() : siteSearch(settings.APP_BLOG.post.spoilers, settings.SITE),
      localFonts(profile, settings.UI.fonts),
      ...(handbook || showcase ? [] : [localeBuild(settings)]),
      releaseChecks(settings.SITE.hostedPaths, settings.I18N, !handbook),
    ],

    image: {
      // Astro's default Sharp service handles local images.
      //
      // Most remote CDN images (Unsplash, Cloudinary, Imgix…) are routed by
      // src/components/common/Image.astro through `unpic`, which rewrites the
      // URL with CDN-side query parameters and serves it straight from the
      // provider — Astro never downloads it, so they don't need to be listed.
      //
      // `domains` only matters for remote URLs that fall through to Astro's
      // native <Image /> (i.e. providers Unpic can't detect, like Pixabay).
      // Listed entries are authorized to be processed by Sharp.
      // Unsplash is listed so post covers can be rendered as real 1200×626 Open Graph images.
      domains: ['cdn.pixabay.com', 'images.unsplash.com'],

      // Emit responsive styles for the native <Image layout=…> used by
      // src/components/common/Image.astro (local images). Utility classes on
      // each usage still win, since these styles use low-specificity selectors.
      responsiveStyles: true,
    },

    markdown: {
      processor: unified({
        remarkPlugins: [
          ...(settings.APP_BLOG.post.pythonAdmonitions ? [pythonAdmonitions] : []),
          remarkDirective,
          mdxTabs,
          ...(settings.APP_BLOG.post.imageGrids ? [imageGrids] : []),
          codeGroups(settings.APP_BLOG.post.codeGroups),
          ...(settings.APP_BLOG.post.wikiLinks ? [wikiLinks] : []),
          diagramPlugin(settings.APP_BLOG.post, english, messages),
          excerptRemarkPlugin,
          parseDirectiveNode,
          readingTimeRemarkPlugin,
          remarkMath,
          remarkDisplayMath,
        ],
        // Collect readable heading labels before KaTeX expands formulas into MathML and HTML.
        rehypePlugins: [
          ...(settings.APP_BLOG.post.showBacklinks ? [articleReferences] : []),
          responsiveTablesRehypePlugin,
          guideLinks(settings.SITE),
          ...(settings.APP_BLOG.post.emailProtection ? [emailLinks] : []),
          rehypeHeadingIds,
          headingLinks(english, messages),
          repositoryLinks(settings.APP_BLOG.post.githubCards, settings.APP_BLOG.post.githubCardStats),
          articleResources({
            base: settings.SITE.base,
            site: settings.SITE.site,
            externalLinksNewTab: settings.APP_BLOG.post.externalLinksNewTab,
            noReferrerDomains: settings.APP_BLOG.post.noReferrerDomains,
          }),
          ...(settings.APP_BLOG.post.imageCaptions ? [postImageCaptions] : []),
          [rehypeCallouts, calloutOptions(settings.APP_BLOG.post.calloutTheme, english, messages)],
          rehypeKatex,
        ],
      }),
    },

    vite: {
      cacheDir: path.resolve(cacheDir, 'vite'),
      plugins: [tailwindcss()],
      resolve: {
        preserveSymlinks: true,
        dedupe: ['svelte', 'astro', 'astro-icon'],
        alias: aliases,
      },
    },
  });
}

export default defineTheme({
  extra: [sectionRoutes(__dirname)],
  sitemapFilter: (url) => !/\/(?:404(?:\.html)?|dynamic\/comments)\/?$/.test(new URL(url).pathname),
});
