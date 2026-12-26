import { z } from 'zod';

export const toggleWishlistSchema = {
  body: z
    .object({
      productId: z.string().min(1),
      sellerId: z.string().min(1).optional(),
    })
    .strict(),
};

export const moveToCartSchema = {
  body: z
    .object({
      sellerId: z.string().min(1).optional(),
    })
    .strict()
    .optional(),
};
