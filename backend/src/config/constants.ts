export const USER_ROLES = ['CUSTOMER', 'SELLER', 'ADMIN'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const ORDER_STATUSES = [
  'PLACED',
  'CONFIRMED',
  'PACKED',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const TRACKING_PROGRESSION: readonly OrderStatus[] = [
  'PLACED',
  'CONFIRMED',
  'PACKED',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
];

export const PAYMENT_METHODS = ['UPI', 'CARD', 'COD'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_STATUSES = ['PAID', 'PENDING', 'REFUNDED'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const DEFAULT_PAGE_LIMIT = 20;
export const MAX_PAGE_LIMIT = 60;
export const FREE_SHIPPING_THRESHOLD_CENTS = 4900;
export const FLAT_SHIPPING_CENTS = 499;
export const TAX_RATE = 0.08;

export interface CouponRule {
  readonly code: string;
  readonly type: 'PERCENT' | 'FREESHIP';
  readonly value: number;
  readonly minSubtotalCents: number;
  readonly maxDiscountCents: number;
  readonly label: string;
}

export const COUPON_RULES: Readonly<Record<string, CouponRule>> = {
  POCKET10: {
    code: 'POCKET10',
    type: 'PERCENT',
    value: 10,
    minSubtotalCents: 2500,
    maxDiscountCents: 5000,
    label: '10% off qualifying orders (up to cap)',
  },
  FIRST20: {
    code: 'FIRST20',
    type: 'PERCENT',
    value: 20,
    minSubtotalCents: 4000,
    maxDiscountCents: 7500,
    label: '20% off qualifying orders (up to cap)',
  },
  FREESHIP: {
    code: 'FREESHIP',
    type: 'FREESHIP',
    value: 0,
    minSubtotalCents: 0,
    maxDiscountCents: FLAT_SHIPPING_CENTS,
    label: 'Free express shipping on any order',
  },
};
