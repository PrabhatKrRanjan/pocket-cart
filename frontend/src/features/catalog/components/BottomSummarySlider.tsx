import { useNavigate } from 'react-router-dom';
import { HeartIcon, ShoppingCartIcon } from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { ROUTES } from '@/config/routes';
import { useCurrency } from '@/hooks/useCurrency';
import { cn } from '@/utils/cn';
import type { ProductDetail, SellerOffer } from '../catalogApi';

export interface BottomSummarySliderProps {
  readonly product: ProductDetail;
  readonly activeOffer: SellerOffer | undefined;
  readonly quantity: number;
  readonly isInCart: boolean;
  readonly isWishlisted: boolean;
  readonly onToggleWishlist: () => void;
  readonly onAddToCart: () => void;
  readonly onBuyNow: () => void;
  readonly isAddingToCart: boolean;
}

/** Slim single-line sticky bar — Cart icon + prominent Buy Now button on mobile. */
export function BottomSummarySlider({
  product,
  activeOffer,
  quantity,
  isInCart,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
  isAddingToCart,
}: BottomSummarySliderProps) {
  const navigate = useNavigate();
  const { formatMoney } = useCurrency();

  const unitPrice = activeOffer?.priceCents ?? product.basePriceCents;
  const discount = activeOffer?.discountPercent ?? product.discountPercent;
  const inStock = Boolean(activeOffer && activeOffer.stock > 0);

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
      <div className="mx-auto flex h-14.5 max-w-[1400px] items-center justify-between gap-2.5 px-3 sm:h-16 sm:gap-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <img
            src={product.thumbnail}
            alt={product.title}
            className="product-well hidden h-10 w-10 shrink-0 rounded-lg object-contain p-1 mix-blend-multiply sm:block"
          />
          <div className="min-w-0">
            <p className="hidden truncate text-sm font-semibold text-ink sm:block">{product.title}</p>
            <div className="flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="font-mono text-sm font-bold text-ink tabular-nums">
                {formatMoney(unitPrice * quantity)}
              </span>
              {discount > 0 && (
                <span className="shrink-0 text-[11px] font-semibold text-brand-700">
                  {discount}% off
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-end gap-2 sm:flex-initial">
          <span className="hidden sm:inline-flex">
            <IconButton
              round
              size="md"
              tone="neutral"
              onClick={onToggleWishlist}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              className={cn(isWishlisted && 'border-rose-200 bg-rose-50 text-rose-600')}
            >
              <HeartIcon className="h-4.5 w-4.5" weight={isWishlisted ? 'fill' : 'regular'} />
            </IconButton>
          </span>

          {/* Mobile: compact circular Cart icon button; Desktop: pill button with text */}
          <span className="sm:hidden">
            <IconButton
              round
              size="lg"
              tone={isInCart ? 'brand' : 'neutral'}
              isLoading={isAddingToCart}
              disabled={!isInCart && !inStock}
              onClick={() => (isInCart ? navigate(ROUTES.cart) : onAddToCart())}
              aria-label={isInCart ? 'Go to Cart' : 'Add to Cart'}
              className="h-10.5 w-10.5 border-border-strong"
            >
              <ShoppingCartIcon className="h-5 w-5" weight={isInCart ? 'fill' : 'regular'} />
            </IconButton>
          </span>

          <span className="hidden sm:inline-flex">
            {isInCart ? (
              <Button variant="outline" size="md" onClick={() => navigate(ROUTES.cart)}>
                <ShoppingCartIcon className="h-4.5 w-4.5" weight="fill" />
                Go to Cart
              </Button>
            ) : (
              <Button
                variant="outline"
                size="md"
                isLoading={isAddingToCart}
                disabled={!inStock}
                onClick={onAddToCart}
              >
                <ShoppingCartIcon className="h-4.5 w-4.5" weight="regular" />
                Add to Cart
              </Button>
            )}
          </span>

          <Button
            variant="brand"
            size="md"
            disabled={!inStock}
            className="h-10.5 flex-1 text-sm font-bold sm:flex-initial sm:px-7"
            onClick={onBuyNow}
          >
            Buy Now
          </Button>
        </div>
      </div>
    </div>
  );
}
