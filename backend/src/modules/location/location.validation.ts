import { z } from 'zod';

export const pincodeSchema = {
  params: z.object({ code: z.string().trim().min(3).max(16) }).strict(),
  query: z
    .object({ country: z.string().trim().toUpperCase().min(2).max(2).optional().default('IN') })
    .strict(),
};
