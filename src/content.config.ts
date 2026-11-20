import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/projects',
  }),
  schema: ({ image }) =>
    z
      .object({
        locale: z.enum(['es', 'en']),
        translationKey: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
        title: z.string().min(8).max(90),
        summary: z.string().min(80).max(240),
        role: z.string().min(3).max(80),
        year: z.number().int().min(2018).max(2100),
        stack: z.array(z.string().min(1).max(40)).min(3).max(12),
        featured: z.boolean().default(false),
        order: z.number().int().nonnegative().default(100),
        cover: image().optional(),
        coverAlt: z.string().min(8).max(180).optional(),
        links: z
          .object({
            repo: z.url().startsWith('https://').optional(),
            demo: z.url().startsWith('https://').optional(),
          })
          .refine((links) => Boolean(links.repo || links.demo), {
            message: 'Debe existir al menos un enlace de repositorio o demo',
          }),
        seo: z
          .object({
            title: z.string().min(20).max(60).optional(),
            description: z.string().min(80).max(160).optional(),
          })
          .optional(),
        draft: z.boolean().default(false),
      })
      .refine((data) => Boolean(data.cover) === Boolean(data.coverAlt), {
        message: 'cover y coverAlt deben existir juntos',
        path: ['coverAlt'],
      }),
});

export const collections = { projects };
