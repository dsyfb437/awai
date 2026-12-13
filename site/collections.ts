import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { articleCollection, projectCollection } from '~/utils/collection';
import { preset } from './preset';

export const collections = {
  posts: articleCollection('./src/content/posts', preset === 'minimal' ? ['**/*.{md,mdx}', '!examples/**'] : undefined),
  projects: projectCollection('./src/content/projects'),
  dynamic: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/dynamic' }),
    schema: z.object({
      published: z.coerce.date(),
      pinned: z.boolean().default(false),
      location: z.string().default(''),
      draft: z.boolean().default(false),
    }),
  }),
};
