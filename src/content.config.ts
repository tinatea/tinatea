import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const caseSchema = z.object({
  title: z.string(),
  year: z.number(),
  role: z.string(),
  tags: z.array(z.string()),
  cover: z.string(),
  summary: z.string(),
  url: z.url().optional(),
  draft: z.boolean().optional().default(false),
});

const casesZh = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/cases/zh-tw' }),
  schema: caseSchema,
});

const casesJa = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/cases/ja' }),
  schema: caseSchema,
});

export const collections = { casesZh, casesJa };
