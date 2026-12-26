import { useCurrency } from '@/hooks/useCurrency';

export interface OrderPricingSummaryProps {
  readonly mrpTotalCents?: number;
  readonly subtotalCents: number;
  readonly productDiscountCents?: number;
  readonly couponDiscountCents: number;
  readonly couponCode?: string | null;
  readonly shippingCents: number;
  readonly taxCents: number;
  readonly totalCents: number;
}

export function OrderPricingSummary({
  mrpTotalCents,
  subtotalCents,
  productDiscountCents = 0,
  couponDiscountCents,
  couponCode,
  shippingCents,
  taxCents,
  totalCents,
}: OrderPricingSummaryProps) {
  const { formatMoney } = useCurrency();

  return (
    <dl className="space-y-2.5 border-t border-border pt-4 text-sm">
      {mrpTotalCents !== undefined && (
        <div className="flex justify-between text-ink-secondary">
          <dt>Total MRP</dt>
          <dd className="font-mono tabular-nums">{formatMoney(mrpTotalCents)}</dd>
        </div>
      )}
      {productDiscountCents > 0 ? (
        <div className="flex justify-between text-emerald-700">
          <dt>Product discount</dt>
          <dd className="font-mono tabular-nums">-{formatMoney(productDiscountCents)}</dd>
        </div>
      ) : (
        <div className="flex justify-between text-ink-secondary">
          <dt>Subtotal</dt>
          <dd className="font-mono tabular-nums">{formatMoney(subtotalCents)}</dd>
        </div>
      )}
      {couponDiscountCents > 0 && (
        <div className="flex justify-between text-emerald-700">
          <dt>Coupon{couponCode ? ` (${couponCode})` : ''}</dt>
          <dd className="font-mono tabular-nums">-{formatMoney(couponDiscountCents)}</dd>
        </div>
      )}
      <div className="flex justify-between text-ink-secondary">
        <dt>Shipping</dt>
        <dd className="font-mono tabular-nums">
          {shippingCents === 0 ? 'Free' : formatMoney(shippingCents)}
        </dd>
      </div>
      <div className="flex justify-between text-ink-secondary">
        <dt>Estimated tax (8%)</dt>
        <dd className="font-mono tabular-nums">{formatMoney(taxCents)}</dd>
      </div>
      <div className="flex justify-between border-t border-border pt-3 text-base font-extrabold text-ink">
        <dt>Total payable</dt>
        <dd className="font-mono tabular-nums">{formatMoney(totalCents)}</dd>
      </div>
    </dl>
  );
}
