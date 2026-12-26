import {
  COUPON_RULES,
  FLAT_SHIPPING_CENTS,
  FREE_SHIPPING_THRESHOLD_CENTS,
  TAX_RATE,
} from '../../config/constants.js';

export interface HydratedCartItem {
  productId: string;
  slug: string;
  title: string;
  brand: string;
  thumbnail: string;
  sellerId: string;
  sellerName: string;
  sellerRating: number;
  deliveryDays: number;
  warranty: string;
  returnPolicy: string;
  quantity: number;
  availableStock: number;
  unitPriceCents: number;
  mrpCents: number;
  lineTotalCents: number;
  discountPercent: number;
}

export interface PricingSummary {
  itemCount: number;
  mrpTotalCents: number;
  subtotalCents: number;
  productDiscountCents: number;
  couponDiscountCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  couponCode: string | null;
  couponLabel: string | null;
  freeShippingRemainingCents: number;
}

export function calculatePricing(
  lines: Array<{ unitPriceCents: number; mrpCents: number; quantity: number }>,
  couponCode?: string | null,
): PricingSummary {
  const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0);
  const mrpTotalCents = lines.reduce((sum, l) => sum + l.mrpCents * l.quantity, 0);
  const subtotalCents = lines.reduce((sum, l) => sum + l.unitPriceCents * l.quantity, 0);
  const productDiscountCents = Math.max(0, mrpTotalCents - subtotalCents);

  let shippingCents =
    subtotalCents === 0 || subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : FLAT_SHIPPING_CENTS;
  let couponDiscountCents = 0;
  let appliedCode: string | null = null;
  let couponLabel: string | null = null;

  if (couponCode) {
    const rule = COUPON_RULES[couponCode.toUpperCase()];
    if (rule && subtotalCents >= rule.minSubtotalCents && subtotalCents > 0) {
      appliedCode = rule.code;
      couponLabel = rule.label;
      if (rule.type === 'FREESHIP') {
        shippingCents = 0;
      } else {
        couponDiscountCents = Math.min(
          rule.maxDiscountCents,
          Math.round((subtotalCents * rule.value) / 100),
        );
      }
    }
  }

  const taxableBase = Math.max(0, subtotalCents - couponDiscountCents);
  const taxCents = Math.round(taxableBase * TAX_RATE);
  const totalCents = taxableBase + shippingCents + taxCents;

  return {
    itemCount,
    mrpTotalCents,
    subtotalCents,
    productDiscountCents,
    couponDiscountCents,
    shippingCents,
    taxCents,
    totalCents,
    couponCode: appliedCode,
    couponLabel,
    freeShippingRemainingCents: Math.max(0, FREE_SHIPPING_THRESHOLD_CENTS - subtotalCents),
  };
}
