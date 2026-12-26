import { z } from 'zod';
import { ORDER_STATUSES, PAYMENT_METHODS } from '../../config/constants.js';

export const checkoutSchema = {
  body: z
    .object({
      shippingAddress: z
        .object({
          label: z.string().trim().min(1).max(40).default('Home'),
          fullName: z.string().trim().min(2).max(100),
          phone: z.string().trim().min(6).max(24),
          line1: z.string().trim().min(4).max(160),
          line2: z.string().trim().max(160).optional().default(''),
          city: z.string().trim().min(2).max(80),
          district: z.string().trim().max(80).optional().default(''),
          state: z.string().trim().min(2).max(80),
          postalCode: z.string().trim().min(3).max(20),
          country: z.string().trim().min(2).max(60).default('India'),
        })
        .strict(),
      paymentMethod: z.enum(PAYMENT_METHODS),
      couponCode: z.string().trim().max(32).optional(),
      buyNowItem: z
        .object({
          productId: z.string().min(1),
          sellerId: z.string().min(1),
          quantity: z.coerce.number().int().min(1).max(20).default(1),
        })
        .strict()
        .optional(),
    })
    .strict(),
};

export const updateOrderStatusSchema = {
  params: z.object({ id: z.string().min(1) }).strict(),
  body: z
    .object({
      status: z.enum(ORDER_STATUSES),
      title: z.string().trim().min(2).max(120).optional(),
      description: z.string().trim().min(4).max(320).optional(),
      location: z.string().trim().min(2).max(120).optional(),
      courierName: z.string().trim().min(2).max(80).optional(),
      estimatedDeliveryDays: z.coerce.number().int().min(0).max(30).optional(),
    })
    .strict(),
};

export const cancelOrderSchema = {
  body: z
    .object({
      reason: z.string().trim().max(240).optional().default('Cancelled by customer'),
    })
    .strict()
    .optional(),
};

export type CheckoutInput = z.infer<typeof checkoutSchema.body>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema.body>;
