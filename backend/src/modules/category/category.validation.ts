import { z } from 'zod';

export const createCategorySchema = {
  body: z
    .object({
      name: z.string().trim().min(2).max(80),
      slug: z.string().trim().toLowerCase().min(2).max(96).optional(),
      description: z.string().trim().max(300).optional().default(''),
      imageUrl: z.string().trim().url(),
      bannerTag: z.string().trim().max(40).optional().default(''),
      displayOrder: z.coerce.number().int().min(0).optional().default(0),
      isFeatured: z.boolean().optional().default(true),
    })
    .strict(),
};

export const updateCategorySchema = {
  params: z.object({ id: z.string().min(1) }).strict(),
  body: createCategorySchema.body.partial().strict(),
};

export const categorySlugSchema = {
  params: z.object({ slug: z.string().min(1) }).strict(),
};
