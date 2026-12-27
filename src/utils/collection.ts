import { ui } from './ui';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { publishedContent } from './published-content';
import { checkedArticles } from './post-sources';
import { localizedContent } from '../i18n/locales';
import { APP_BLOG, SITE, I18N } from 'astrowind:config';
import { includeProtectedPosts } from '~site/settings';

const metadataDefinition = () =>
  z
    .object({
      title: z.string().optional(),
      ignoreTitleTemplate: z.boolean().optional(),

      canonical: z.url().optional(),

      robots: z
        .object({
          index: z.boolean().optional(),
          follow: z.boolean().optional(),
        })
        .optional(),

      description: z.string().optional(),

      openGraph: z
        .object({
          url: z.string().optional(),
          siteName: z.string().optional(),
          images: z
            .array(
              z.object({
                url: z.string(),
                width: z.number().optional(),
                height: z.number().optional(),
              })
            )
            .optional(),
          locale: z.string().optional(),
          type: z.string().optional(),
        })
        .optional(),

      twitter: z
        .object({
          handle: z.string().optional(),
          site: z.string().optional(),
          cardType: z.string().optional(),
        })
        .optional(),
    })
    .optional();

export function articleCollection(base: string, pattern: string | string[] = '**/*.{md,mdx}') {
  if (I18N.folder) base = localizedContent('posts', I18N.folder);
  return defineCollection({
    loader: checkedArticles(publishedContent(glob({ pattern, base })), base, pattern, {
      site: SITE,
      blog: APP_BLOG,
      includeProtected: includeProtectedPosts,
    }),
    schema: ({ image }) =>
      z.preprocess(
        (data) => {
          // Keep the original filename for the optional thumbnail. Only local
          // covers need an Astro asset import, scoped to this entry.
          const post = data as Record<string, unknown>;
          const cover = typeof post.image === 'string' ? post.image.trim() : '';
          return { ...post, localCover: cover.startsWith('./') || cover.startsWith('../') ? cover : undefined };
        },
        z.object({
          title: z.string(),
          published: z.coerce.date(),
          publishedDay: z.boolean().default(false),
          updated: z.coerce.date().optional(),
          updatedDay: z.boolean().default(false),
          description: z
            .string()
            .nullish()
            .transform((value) => value?.trim() ?? ''),
          draft: z.boolean().default(false),
          comment: z.boolean().default(true),
          pinned: z.boolean().default(false),
          lang: z.string().trim().optional(),
          translationKey: z.string().trim().min(1).optional(),
          sourceLink: z.union([z.literal(''), z.url({ protocol: /^https?$/ })]).optional(),
          outdatedAfterDays: z.number().int().nonnegative().optional(),
          imageCaptions: z.boolean().optional(),
          password: z.string().default(''),
          passwordHint: z.string().default(''),
          image: z.string().nullish(),
          localCover: image().optional(),
          imageAlt: z.string().optional(),
          category: z.string().nullish(),
          tags: z.array(z.string()).default([]),
          series: z.string().optional(),
          seriesOrder: z.number().optional(),
          seriesSlug: z
            .string()
            .trim()
            .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
            .optional(),
          seriesDescription: z.string().trim().optional(),
          seriesImage: z
            .string()
            .trim()
            .regex(/^(?:\/(?!\/)|https?:\/\/)/)
            .optional(),
          project: z.string().trim().optional(),
          author: z.string().optional(),
          licenseName: z.string().optional(),
          licenseUrl: z.string().optional(),
          metadata: metadataDefinition(),
        })
      ),
  });
}

// Keep the single-URL shorthand while accepting labelled links from Firefly.
const projectUrl = z.union([z.url({ protocol: /^(?:https?|mailto)$/ }), z.string().regex(/^\/(?![\\/])[^\s\\]*$/)]);

export function projectCollection(base: string, pattern: string | string[] = '**/*.{md,mdx}') {
  if (I18N.folder) base = localizedContent('projects', I18N.folder);
  return defineCollection({
    loader: publishedContent(glob({ pattern, base })),
    schema: ({ image }) =>
      z.object({
        title: z.string(),
        description: z.string().default(''),
        published: z.coerce.date(),
        order: z.number().optional(),
        lang: z.string().trim().optional(),
        image: z.union([z.string().regex(/^(?:$|\/|https?:\/\/)/i), image()]).optional(),
        status: z.string().default(ui('进行中')),
        tags: z.array(z.string()).default([]),
        draft: z.boolean().default(false),
        link: z
          .union([
            projectUrl.transform((value) => [{ label: ui('项目地址', 'Project link'), value, icon: '' }]),
            z.array(
              z.object({
                label: z.string().trim().min(1),
                icon: z.string().default(''),
                value: projectUrl,
              })
            ),
          ])
          .default([]),
      }),
  });
}

export function dynamicCollection(base: string, pattern: string | string[] = '**/*.md') {
  if (I18N.folder) base = localizedContent('dynamic', I18N.folder);
  return defineCollection({
    loader: publishedContent(glob({ pattern, base })),
    schema: z.object({
      published: z.coerce.date(),
      pinned: z.boolean().default(false),
      location: z.string().default(''),
      draft: z.boolean().default(false),
    }),
  });
}
