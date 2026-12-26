import { z } from 'zod';

export const addItemSchema = {
  body: z
    .object({
      productId: z.string().min(1),
      sellerId: z.string().min(1),
      quantity: z.coerce.number().int().min(1).max(20).default(1),
    })
    .strict(),
};

export const updateItemSchema = {
  body: z
    .object({
      sellerId: z.string().min(1),
      quantity: z.coerce.number().int().min(1).max(20),
    })
    .strict(),
};

export const couponSchema = {
  body: z.object({ code: z.string().trim().min(2).max(32) }).strict(),
};
