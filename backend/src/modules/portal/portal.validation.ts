import { z } from 'zod';

export const importDummySchema = {
  body: z
    .object({
      source: z.enum(['dummyjson', 'platzi']).default('dummyjson'),
      limit: z.coerce.number().int().min(1).max(30).default(10),
      category: z.string().trim().max(60).optional(),
      previewOnly: z.boolean().optional().default(false),
    })
    .strict(),
};

export type ImportDummyInput = z.infer<typeof importDummySchema.body>;
