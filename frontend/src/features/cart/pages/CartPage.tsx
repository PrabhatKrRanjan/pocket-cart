import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRightIcon,
  HeartIcon,
  ShoppingCartIcon,
  TagIcon,
  TrashIcon,
  TruckIcon,
} from '@phosphor-icons/react';
import { OrderPricingSummary } from '@/components/commerce/OrderPricingSummary';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonClasses } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Input } from '@/components/ui/Input';
import { PriceTag } from '@/components/ui/PriceTag';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { Skeleton } from '@/components/ui/Skeleton';
import { ROUTES } from '@/config/routes';
import { MESSAGES } from '@/constants/messages';
import { useCurrency } from '@/hooks/useCurrency';
import { getErrorMessage } from '@/utils/error';
import { etaDateLabel } from '@/utils/format';
import {
  useApplyCouponMutation,
  useGetCartQuery,
  useMoveCartToWishlistMutation,
  useRemoveCartItemMutation,
  useRemoveCouponMutation,
  useUpdateCartItemMutation,
} from '../cartApi';

export default function CartPage() {
  const navigate = useNavigate();
  const { formatMoney } = useCurrency();
  const { data, isLoading, error, refetch } = useGetCartQuery();
  const [updateQty] = useUpdateCartItemMutation();
  const [removeItem] = useRemoveCartItemMutation();
  const [moveToWishlist] = useMoveCartToWishlistMutation();
  const [applyCoupon, { isLoading: isApplying }] = useApplyCouponMutation();
  const [removeCoupon] = useRemoveCouponMutation();
  const [couponInput, setCouponInput] = useState('');

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
        <Skeleton className="h-72 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    );
  }

  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />;

  const items = data?.data.items ?? [];
  const pricing = data?.data.pricing;
  const coupons = data?.data.availableCoupons ?? [];

  const handleApplyCoupon = (ev: FormEvent) => {
    ev.preventDefault();
    if (!couponInput.trim()) return;
    void applyCoupon({ code: couponInput.trim() }).then((res) => {
      if ('data' in res) setCouponInput('');
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Shopping Cart"
        description={
          pricing ? `${pricing.itemCount} item(s) ready for checkout.` : 'Review your selected items.'
        }
        actions={
          <Link to={ROUTES.products} className={buttonClasses({ variant: 'outline', size: 'sm' })}>
            Continue shopping
          </Link>
        }
      />

      {items.length === 0 ? (
        <EmptyState
          title={MESSAGES.empty.cart}
          description="Explore curated products or move favorites over from your wishlist."
          icon={<ShoppingCartIcon className="h-6 w-6 text-brand-600" weight="duotone" />}
          action={
            <div className="flex flex-wrap gap-2">
              <Link to={ROUTES.products} className={buttonClasses()}>
                Shop now
              </Link>
              <Link to={ROUTES.wishlist} className={buttonClasses({ variant: 'outline' })}>
                View wishlist
              </Link>
            </div>
          }
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-4">
            {pricing && pricing.freeShippingRemainingCents > 0 && (
              <div className="flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800">
                <TruckIcon className="h-5 w-5 shrink-0 text-brand-600" weight="duotone" />
                <span>
                  Add <strong className="font-mono">{formatMoney(pricing.freeShippingRemainingCents)}</strong> more to unlock free express shipping.
                </span>
              </div>
            )}

            {items.map((item) => (
              <Card
                key={`${item.productId}-${item.sellerId}`}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5"
              >
                <Link
                  to={ROUTES.product(item.slug)}
                  className="aspect-square w-24 shrink-0 overflow-hidden rounded-xl bg-surface-subtle sm:w-28"
                >
                  <img src={item.thumbnail} alt={item.title} className="h-full w-full object-cover" />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                        {item.brand}
                      </p>
                      <Link
                        to={ROUTES.product(item.slug)}
                        className="text-base font-bold text-ink hover:text-brand-700"
                      >
                        {item.title}
                      </Link>
                      <p className="mt-0.5 text-xs text-ink-secondary">
                        Sold by <strong className="text-ink">{item.sellerName}</strong> • Est.{' '}
                        {etaDateLabel(item.deliveryDays)}
                      </p>
                    </div>
                    <PriceTag
                      priceCents={item.lineTotalCents}
                      mrpCents={item.mrpCents * item.quantity}
                      discountPercent={item.discountPercent}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                    <QuantityStepper
                      value={item.quantity}
                      max={Math.max(1, Math.min(20, item.availableStock))}
                      onChange={(nextQty) =>
                        void updateQty({
                          productId: item.productId,
                          sellerId: item.sellerId,
                          quantity: nextQty,
                        })
                      }
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          void moveToWishlist({
                            productId: item.productId,
                            sellerId: item.sellerId,
                          })
                        }
                      >
                        <HeartIcon className="h-3.5 w-3.5 text-rose-600" weight="bold" />
                        Move to wishlist
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          void removeItem({
                            productId: item.productId,
                            sellerId: item.sellerId,
                          })
                        }
                      >
                        <TrashIcon className="h-3.5 w-3.5 text-rose-600" weight="bold" />
                        Remove
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {pricing && (
            <Card className="sticky top-24 space-y-5 p-6">
              <h2 className="text-lg font-bold text-ink">Order Summary</h2>

              <form onSubmit={handleApplyCoupon} className="space-y-2.5">
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Input
                      id="cart-coupon-code"
                      label="Coupon code"
                      srOnlyLabel
                      compact
                      type="text"
                      value={couponInput}
                      onChange={(ev) => setCouponInput(ev.target.value.toUpperCase())}
                      placeholder="Coupon code (e.g. POCKET10)"
                      className="font-mono uppercase placeholder:font-sans placeholder:normal-case"
                    />
                  </div>
                  <Button type="submit" variant="outline" size="sm" isLoading={isApplying} className="h-10">
                    Apply
                  </Button>
                </div>
                {pricing.couponCode ? (
                  <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <TagIcon className="h-3.5 w-3.5" weight="fill" />
                      {pricing.couponCode} applied
                    </span>
                    <button
                      type="button"
                      onClick={() => void removeCoupon()}
                      className="cursor-pointer font-semibold underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {coupons.map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => setCouponInput(c.code)}
                        className="cursor-pointer"
                      >
                        <Badge tone="neutral">{c.code}</Badge>
                      </button>
                    ))}
                  </div>
                )}
              </form>

              <OrderPricingSummary
                mrpTotalCents={pricing.mrpTotalCents}
                subtotalCents={pricing.subtotalCents}
                productDiscountCents={pricing.productDiscountCents}
                couponDiscountCents={pricing.couponDiscountCents}
                couponCode={pricing.couponCode}
                shippingCents={pricing.shippingCents}
                taxCents={pricing.taxCents}
                totalCents={pricing.totalCents}
              />

              <Button
                variant="brand"
                size="lg"
                fullWidth
                onClick={() => navigate(ROUTES.checkout)}
              >
                Proceed to checkout
                <ArrowRightIcon className="h-4 w-4" weight="bold" />
              </Button>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
