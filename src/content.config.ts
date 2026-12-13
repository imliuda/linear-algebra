import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const book = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/book' }),
  schema: z.object({
    title: z.string(),
    chapter: z.number(),
    chapterLabel: z.string().optional(),
    volume: z.string().default('核心册'),
    section: z.number().optional(),
    chapterTitle: z.string(),
    part: z.string().default('核心册'),
    kind: z.enum(['chapter', 'section', 'exercises', 'summary']).default('section'),
    objectives: z.array(z.string()).default([]),
    prerequisites: z.array(z.string()).default([]),
    keywords: z.array(z.string()).default([]),
    difficulty: z.enum(['core', 'optional', 'advanced']).default('core'),
    estimatedMinutes: z.number().default(20),
    legacyIds: z.array(z.string()).default([]),
    order: z.number().default(0),
    draft: z.boolean().default(false),
  }),
});

export const collections = { book };
