import { z } from 'zod';

export const listReviewsSchema = {
  query: z
    .object({
      rating: z.coerce.number().int().min(1).max(5).optional(),
      sort: z.enum(['newest', 'helpful', 'rating_desc', 'rating_asc']).optional().default('newest'),
      page: z.coerce.number().int().min(1).optional().default(1),
      limit: z.coerce.number().int().min(1).max(30).optional().default(10),
    })
    .strict(),
};

export const createReviewSchema = {
  body: z
    .object({
      rating: z.coerce.number().int().min(1).max(5),
      title: z.string().trim().min(2).max(140),
      comment: z.string().trim().min(8).max(1200),
    })
    .strict(),
};
