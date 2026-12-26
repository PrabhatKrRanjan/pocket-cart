import { useEffect, useState } from 'react';
import {
  CaretDownIcon,
  CaretUpIcon,
  HeartIcon,
  LightningIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  TruckIcon,
} from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
import { PriceTag } from '@/components/ui/PriceTag';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import type { ProductDetail, SellerOffer } from '../catalogApi';
import { cn } from '@/utils/cn';
import { etaDateLabel } from '@/utils/format';

export interface BottomSummarySliderProps {
  readonly product: ProductDetail;
  readonly activeOffer: SellerOffer | undefined;
  readonly quantity: number;
  readonly onQuantityChange: (qty: number) => void;
  readonly isWishlisted: boolean;
  readonly onToggleWishlist: () => void;
  readonly onAddToCart: () => void;
  readonly onBuyNow: () => void;
  readonly isAddingToCart: boolean;
}

export function BottomSummarySlider({
  product,
  activeOffer,
  quantity,
  onQuantityChange,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
  isAddingToCart,
}: BottomSummarySliderProps) {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    document.body.dataset.summaryOpen = expanded ? 'true' : 'false';
    return () => {
      delete document.body.dataset.summaryOpen;
    };
  }, [expanded]);

  const unitPrice = activeOffer?.priceCents ?? product.basePriceCents;
  const unitMrp = activeOffer?.mrpCents ?? product.mrpCents;
  const discount = activeOffer?.discountPercent ?? product.discountPercent;
  const maxQty = Math.max(1, Math.min(20, activeOffer?.stock ?? product.totalStock));

  return (
    <div className="ceramic-pill-nav fixed inset-x-3 bottom-3 z-40 mx-auto max-w-[1400px] overflow-hidden rounded-3xl sm:inset-x-6">
      {/* Expandable Summary Slider Drawer */}
      {expanded && (
        <div className="max-h-[45dvh] overflow-y-auto border-b border-border bg-surface">
          <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-6 px-4 py-6 sm:grid-cols-3 sm:px-6">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Product Summary
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{product.summary}</p>
              <ul className="mt-2.5 space-y-1 text-xs text-ink">
                {product.highlights.slice(0, 3).map((h) => (
                  <li key={h}>• {h}</li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Selected Seller Offer
              </h4>
              <p className="mt-2 text-sm font-bold text-ink">
                {activeOffer?.seller?.name ?? 'Verified Seller'}
              </p>
              <div className="mt-2 space-y-1.5 text-xs text-ink-secondary">
                <p className="flex items-center gap-1.5">
                  <TruckIcon className="h-4 w-4 text-brand-600" weight="duotone" />
                  Est. delivery by <strong className="text-ink">{etaDateLabel(activeOffer?.deliveryDays ?? 3)}</strong>
                </p>
                <p className="flex items-center gap-1.5">
                  <ShieldCheckIcon className="h-4 w-4 text-emerald-600" weight="duotone" />
                  {activeOffer?.warranty ?? '1 year warranty'} • {activeOffer?.returnPolicy ?? '7-day replacement'}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Quick Specs
              </h4>
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                {product.specs.slice(0, 4).map((spec) => (
                  <div key={`${spec.group}-${spec.label}`} className="rounded-lg bg-surface-subtle p-3">
                    <p className="text-[10px] font-semibold uppercase text-ink-muted">{spec.label}</p>
                    <p className="mt-0.5 text-xs font-semibold leading-snug text-ink">{spec.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Compact Sticky Bottom Action Bar */}
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <img
            src={product.thumbnail}
            alt={product.title}
            className="hidden h-11 w-11 shrink-0 rounded-lg border border-border object-cover sm:block"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-bold text-ink">{product.title}</p>
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-surface-subtle px-2.5 py-0.5 text-[11px] font-semibold text-brand-700 hover:bg-brand-50"
              >
                {expanded ? 'Hide summary' : 'Summary slider'}
                {expanded ? (
                  <CaretDownIcon className="h-3 w-3" weight="bold" />
                ) : (
                  <CaretUpIcon className="h-3 w-3" weight="bold" />
                )}
              </button>
            </div>
            <PriceTag
              priceCents={unitPrice * quantity}
              mrpCents={unitMrp * quantity}
              discountPercent={discount}
              size="sm"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <QuantityStepper value={quantity} max={maxQty} onChange={onQuantityChange} />
          </div>
          <button
            type="button"
            onClick={onToggleWishlist}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className={cn(
              'flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-colors',
              isWishlisted
                ? 'border-rose-200 bg-rose-50 text-rose-600'
                : 'border-border-strong bg-surface text-ink-secondary hover:text-rose-600',
            )}
          >
            <HeartIcon className="h-5 w-5" weight={isWishlisted ? 'fill' : 'regular'} />
          </button>
          <Button
            variant="outline"
            size="md"
            isLoading={isAddingToCart}
            disabled={!activeOffer || activeOffer.stock <= 0}
            onClick={onAddToCart}
          >
            <ShoppingBagIcon className="h-4 w-4" weight="bold" />
            <span className="hidden sm:inline">Add to cart</span>
            <span className="sm:hidden">Add</span>
          </Button>
          <Button
            variant="brand"
            size="md"
            disabled={!activeOffer || activeOffer.stock <= 0}
            onClick={onBuyNow}
          >
            <LightningIcon className="h-4 w-4" weight="fill" />
            Buy now
          </Button>
        </div>
      </div>
    </div>
  );
}
