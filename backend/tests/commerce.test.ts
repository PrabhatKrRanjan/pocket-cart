import { describe, expect, it } from 'vitest';
import { calculatePricing } from '../src/modules/cart/cart.types.js';
import { calcDiscountPercent, generateOrderNumber, slugify, toCents } from '../src/utils/commerce.js';

describe('commerce utils', () => {
  it('slugifies titles safely', () => {
    expect(slugify('Merino Structured Overshirt (2026)!')).toBe('merino-structured-overshirt-2026');
  });

  it('calculates discount percent cleanly', () => {
    expect(calcDiscountPercent(7500, 10000)).toBe(25);
    expect(calcDiscountPercent(10000, 10000)).toBe(0);
    expect(calcDiscountPercent(12000, 10000)).toBe(0);
  });

  it('converts prices to integer cents', () => {
    expect(toCents(89.99)).toBe(8999);
    expect(toCents(-5)).toBe(0);
  });

  it('generates formatted order numbers', () => {
    expect(generateOrderNumber()).toMatch(/^PKT-\d{4}-\d{5}$/);
  });
});

describe('calculatePricing', () => {
  it('applies shipping below free shipping threshold and removes it above', () => {
    const small = calculatePricing([{ unitPriceCents: 2000, mrpCents: 2500, quantity: 1 }], null);
    expect(small.shippingCents).toBe(499);
    expect(small.productDiscountCents).toBe(500);

    const large = calculatePricing([{ unitPriceCents: 6000, mrpCents: 7500, quantity: 1 }], null);
    expect(large.shippingCents).toBe(0);
    expect(large.freeShippingRemainingCents).toBe(0);
  });

  it('applies POCKET10 coupon with cap and FREESHIP coupon', () => {
    const p10 = calculatePricing([{ unitPriceCents: 10000, mrpCents: 12000, quantity: 1 }], 'POCKET10');
    expect(p10.couponCode).toBe('POCKET10');
    expect(p10.couponDiscountCents).toBe(1000);

    const capped = calculatePricing([{ unitPriceCents: 90000, mrpCents: 90000, quantity: 1 }], 'POCKET10');
    expect(capped.couponDiscountCents).toBe(5000);

    const fs = calculatePricing([{ unitPriceCents: 1500, mrpCents: 1500, quantity: 1 }], 'FREESHIP');
    expect(fs.couponCode).toBe('FREESHIP');
    expect(fs.shippingCents).toBe(0);
  });
});
