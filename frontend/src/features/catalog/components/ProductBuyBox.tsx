import {
  CheckCircleIcon,
  HeartIcon,
  LightningIcon,
  SealCheckIcon,
  ShieldCheckIcon,
  ShoppingCartIcon,
  StorefrontIcon,
  TruckIcon,
} from '@phosphor-icons/react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PriceTag } from '@/components/ui/PriceTag';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { RatingStars } from '@/components/ui/RatingStars';
import type { ProductDetail, SellerOffer } from '@/features/catalog/catalogApi';
import { etaDateLabel } from '@/utils/format';

export interface ProductBuyBoxProps {
  readonly product: ProductDetail;
  readonly activeOffer?: SellerOffer;
  readonly quantity: number;
  readonly isWishlisted: boolean;
  readonly isAddingToCart: boolean;
  readonly onQuantityChange: (next: number) => void;
  readonly onJumpToSellers: () => void;
  readonly onAddToCart: () => void;
  readonly onBuyNow: () => void;
  readonly onToggleWishlist: () => void;
}

export function ProductBuyBox({
  product,
  activeOffer,
  quantity,
  isWishlisted,
  isAddingToCart,
  onQuantityChange,
  onJumpToSellers,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
}: ProductBuyBoxProps) {
  const availableStock = activeOffer?.stock ?? 0;

  return (
    <div className="space-y-5 lg:col-span-6 xl:col-span-5">
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="brand">{product.brand}</Badge>
          <span className="font-mono text-xs text-ink-muted">SKU {product.sku}</span>
        </div>
        <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-ink sm:text-3xl">
          {product.title}
        </h1>
        <div className="flex flex-wrap items-center gap-3">
          <a href="#reviews" className="hover:opacity-80">
            <RatingStars rating={product.rating} count={product.reviewCount} size="md" />
          </a>
          <span className="text-xs text-ink-muted">•</span>
          <button
            type="button"
            onClick={onJumpToSellers}
            className="cursor-pointer text-xs font-semibold text-brand-700 hover:underline"
          >
            Compare {product.sellerOffers.length} seller(s)
          </button>
          <span className="text-xs text-ink-muted">•</span>
          <a href="#chat" className="text-xs font-semibold text-brand-700 hover:underline">
            Ask in live chat
          </a>
        </div>
      </div>

      <Card className="space-y-5 p-5 sm:p-6">
        <div>
          <PriceTag
            priceCents={activeOffer?.priceCents ?? product.basePriceCents}
            mrpCents={activeOffer?.mrpCents ?? product.mrpCents}
            discountPercent={activeOffer?.discountPercent ?? product.discountPercent}
            size="lg"
          />
          <p className="mt-1 text-xs text-ink-muted">Inclusive of all applicable taxes</p>
        </div>

        {activeOffer && (
          <div className="space-y-2.5 rounded-xl border border-border bg-surface-subtle/60 p-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-bold text-ink">
                <StorefrontIcon className="h-4 w-4 text-brand-600" weight="fill" />
                {activeOffer.seller?.name ?? 'Verified Seller'}
                {activeOffer.seller?.verified && (
                  <SealCheckIcon className="h-4 w-4 text-brand-600" weight="fill" />
                )}
              </span>
              <button
                type="button"
                onClick={onJumpToSellers}
                className="cursor-pointer font-semibold text-brand-700 hover:underline"
              >
                Switch seller
              </button>
            </div>
            <div className="grid grid-cols-1 gap-1.5 text-ink-secondary sm:grid-cols-2">
              <p className="flex items-center gap-1.5">
                <TruckIcon className="h-4 w-4 shrink-0 text-brand-600" weight="duotone" />
                <span>
                  By <strong className="text-ink">{etaDateLabel(activeOffer.deliveryDays)}</strong>
                </span>
              </p>
              <p className="flex items-center gap-1.5">
                <ShieldCheckIcon className="h-4 w-4 shrink-0 text-ink-muted" weight="duotone" />
                <span className="truncate">{activeOffer.returnPolicy}</span>
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-ink-secondary">Qty</span>
          <QuantityStepper
            value={quantity}
            max={Math.max(1, Math.min(20, activeOffer?.stock ?? product.totalStock))}
            onChange={onQuantityChange}
          />
          <span className={availableStock > 0 ? 'text-xs font-medium text-ink-secondary' : 'text-xs font-semibold text-rose-600'}>
            {availableStock > 0 ? `${availableStock} available` : 'Out of stock'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <Button
            variant="outline"
            size="lg"
            isLoading={isAddingToCart}
            disabled={!activeOffer || availableStock <= 0}
            onClick={onAddToCart}
          >
            <ShoppingCartIcon className="h-4.5 w-4.5" weight="regular" />
            Add to cart
          </Button>
          <Button
            variant="brand"
            size="lg"
            disabled={!activeOffer || availableStock <= 0}
            onClick={onBuyNow}
          >
            <LightningIcon className="h-4.5 w-4.5" weight="fill" />
            Buy now
          </Button>
        </div>

        <Button variant="outline" fullWidth onClick={onToggleWishlist}>
          <HeartIcon
            className={`h-4.5 w-4.5 ${isWishlisted ? 'text-rose-600' : ''}`}
            weight={isWishlisted ? 'fill' : 'regular'}
          />
          {isWishlisted ? 'Saved in wishlist' : 'Add to wishlist'}
        </Button>

        <div className="border-t border-border pt-4">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
            Quick Highlights
          </p>
          <ul className="space-y-1.5">
            {product.highlights.slice(0, 4).map((item) => (
              <li key={item} className="flex items-start gap-2 text-xs text-ink">
                <CheckCircleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" weight="fill" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </div>
  );
}
