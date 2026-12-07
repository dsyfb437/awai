import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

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
  return defineCollection({
    loader: glob({ pattern, base }),
    schema: z.object({
      title: z.string(),
      published: z.coerce.date(),
      updated: z.coerce.date().optional(),
      description: z
        .string()
        .nullish()
        .transform((value) => value?.trim() ?? ''),
      draft: z.boolean().default(false),
      comment: z.boolean().default(true),
      password: z.string().default(''),
      passwordHint: z.string().default(''),
      image: z.string().nullish(),
      imageAlt: z.string().optional(),
      category: z.string().nullish(),
      tags: z.array(z.string()).default([]),
      series: z.string().optional(),
      seriesOrder: z.number().optional(),
      author: z.string().optional(),
      licenseName: z.string().optional(),
      licenseUrl: z.string().optional(),
      metadata: metadataDefinition(),
    }),
  });
}
