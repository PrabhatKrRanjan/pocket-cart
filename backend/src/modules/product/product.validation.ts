import { z } from 'zod';
import { DEFAULT_PAGE_LIMIT, MAX_PAGE_LIMIT } from '../../config/constants.js';

export const productSortOptions = [
  'featured',
  'price_asc',
  'price_desc',
  'rating',
  'newest',
  'discount',
] as const;

export const listProductsSchema = {
  query: z
    .object({
      q: z.string().trim().max(120).optional(),
      category: z.string().trim().toLowerCase().max(80).optional(),
      brand: z.string().trim().max(80).optional(),
      minPrice: z.coerce.number().min(0).optional(),
      maxPrice: z.coerce.number().min(0).optional(),
      minRating: z.coerce.number().min(0).max(5).optional(),
      inStock: z
        .enum(['true', 'false'])
        .transform((v) => v === 'true')
        .optional(),
      featured: z
        .enum(['true', 'false'])
        .transform((v) => v === 'true')
        .optional(),
      suggested: z
        .enum(['true', 'false'])
        .transform((v) => v === 'true')
        .optional(),
      sort: z.enum(productSortOptions).optional().default('featured'),
      page: z.coerce.number().int().min(1).optional().default(1),
      limit: z.coerce
        .number()
        .int()
        .min(1)
        .max(MAX_PAGE_LIMIT)
        .optional()
        .default(DEFAULT_PAGE_LIMIT),
    })
    .strict(),
};

export const specInputSchema = z
  .object({
    group: z.string().trim().min(1).max(60),
    label: z.string().trim().min(1).max(80),
    value: z.string().trim().min(1).max(180),
  })
  .strict();

export const sellerOfferInputSchema = z
  .object({
    sellerId: z.string().min(1),
    price: z.coerce.number().positive(),
    mrp: z.coerce.number().positive(),
    stock: z.coerce.number().int().min(0),
    deliveryDays: z.coerce.number().int().min(1).max(30).default(3),
    shippingLabel: z.string().trim().max(80).optional().default('Free Express Delivery'),
    codAvailable: z.boolean().optional().default(true),
    warranty: z.string().trim().max(120).optional().default('1 year brand warranty'),
    returnPolicy: z.string().trim().max(120).optional().default('7-day easy replacement'),
    active: z.boolean().optional().default(true),
  })
  .strict();

export const createProductSchema = {
  body: z
    .object({
      title: z.string().trim().min(3).max(180),
      slug: z.string().trim().toLowerCase().max(120).optional(),
      sku: z.string().trim().toUpperCase().min(2).max(40),
      brand: z.string().trim().min(1).max(80),
      categorySlug: z.string().trim().toLowerCase().min(1).max(80),
      summary: z.string().trim().min(5).max(260),
      description: z.string().trim().min(10).max(2400),
      highlights: z.array(z.string().trim().min(1).max(160)).max(10).optional().default([]),
      specs: z.array(specInputSchema).max(24).optional().default([]),
      tags: z.array(z.string().trim().min(1).max(40)).max(15).optional().default([]),
      images: z.array(z.string().trim().url()).min(1).max(10),
      thumbnail: z.string().trim().url().optional(),
      isFeatured: z.boolean().optional().default(false),
      isSuggested: z.boolean().optional().default(false),
      sellerOffers: z.array(sellerOfferInputSchema).min(1).max(10),
    })
    .strict(),
};

export const updateProductSchema = {
  params: z.object({ id: z.string().min(1) }).strict(),
  body: createProductSchema.body.partial().strict(),
};

export const suggestProductsSchema = {
  query: z
    .object({
      q: z.string().trim().max(120).optional().default(''),
      limit: z.coerce.number().int().min(1).max(12).optional().default(6),
    })
    .strict(),
};

export type ListProductsQuery = z.infer<typeof listProductsSchema.query>;
export type CreateProductInput = z.infer<typeof createProductSchema.body>;
