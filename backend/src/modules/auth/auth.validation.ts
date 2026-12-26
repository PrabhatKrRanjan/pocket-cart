import { z } from 'zod';
import { COUNTRY_CODES } from '../../config/currencies.js';

export const registerSchema = {
  body: z
    .object({
      name: z.string().trim().min(2).max(100),
      email: z.string().trim().toLowerCase().email().max(254),
      password: z.string().min(8).max(128),
      phone: z.string().trim().max(24).optional(),
      country: z.enum(COUNTRY_CODES).optional().default('IN'),
      accountType: z.enum(['CUSTOMER', 'SELLER']).optional().default('CUSTOMER'),
    })
    .strict(),
};

export const loginSchema = {
  body: z
    .object({
      email: z.string().trim().toLowerCase().email().max(254),
      password: z.string().min(1).max(128),
    })
    .strict(),
};

export const refreshSchema = {
  body: z
    .object({
      refreshToken: z.string().min(20).max(240).optional(),
    })
    .strict()
    .optional(),
};
