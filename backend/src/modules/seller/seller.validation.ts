import { z } from 'zod';

export const createSellerSchema = {
  body: z
    .object({
      name: z.string().trim().min(2).max(100),
      slug: z.string().trim().toLowerCase().min(2).max(100).optional(),
      tagline: z.string().trim().max(180).optional().default('Verified marketplace merchant'),
      rating: z.coerce.number().min(0).max(5).optional().default(4.6),
      reviewCount: z.coerce.number().int().min(0).optional().default(120),
      totalOrders: z.coerce.number().int().min(0).optional().default(450),
      verified: z.boolean().optional().default(true),
      dispatchCity: z.string().trim().min(2).max(80).optional().default('Bengaluru'),
      responseTime: z.string().trim().max(80).optional().default('Replies within 15 mins'),
      returnPolicy: z.string().trim().max(140).optional().default('7-day easy replacement & return'),
      warrantySummary: z.string().trim().max(140).optional().default('1-year seller protection'),
    })
    .strict(),
};

export const updateSellerSchema = {
  params: z.object({ id: z.string().min(1) }).strict(),
  body: createSellerSchema.body.partial().strict(),
};
