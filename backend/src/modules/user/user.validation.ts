import { z } from 'zod';
import { COUNTRY_CODES, CURRENCY_CODES } from '../../config/currencies.js';

export const addressBodySchema = z
  .object({
    label: z.string().trim().min(1).max(40),
    fullName: z.string().trim().min(2).max(100),
    phone: z.string().trim().min(6).max(24),
    line1: z.string().trim().min(4).max(160),
    line2: z.string().trim().max(160).optional().default(''),
    city: z.string().trim().min(2).max(80),
    district: z.string().trim().max(80).optional().default(''),
    state: z.string().trim().min(2).max(80),
    postalCode: z.string().trim().min(3).max(20),
    country: z.string().trim().min(2).max(60).default('India'),
    isDefault: z.boolean().optional().default(false),
  })
  .strict();

export const updateProfileSchema = {
  body: z
    .object({
      name: z.string().trim().min(2).max(100).optional(),
      phone: z.string().trim().max(24).optional(),
      avatarUrl: z.string().trim().url().or(z.literal('')).optional(),
      country: z.enum(COUNTRY_CODES).optional(),
      currency: z.enum(CURRENCY_CODES).optional(),
    })
    .strict(),
};

export const createAddressSchema = { body: addressBodySchema };
export const updateAddressSchema = {
  params: z.object({ addressId: z.string().min(1) }).strict(),
  body: addressBodySchema.partial().strict(),
};
export const addressParamSchema = {
  params: z.object({ addressId: z.string().min(1) }).strict(),
};

export type AddressInput = z.infer<typeof addressBodySchema>;
