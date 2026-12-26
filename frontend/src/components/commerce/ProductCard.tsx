import { Link } from 'react-router-dom';
import { HeartIcon, ShoppingCartIcon, StarIcon } from '@phosphor-icons/react';
import { IconButton } from '@/components/ui/IconButton';
import { ROUTES } from '@/config/routes';
import type { ProductCard as ProductCardModel } from '@/features/catalog/catalogApi';
import { useGetWishlistQuery } from '@/features/wishlist/wishlistApi';
import { useCommerceActions } from '@/hooks/useCommerceActions';
import { useCurrency } from '@/hooks/useCurrency';
import { cn } from '@/utils/cn';

export interface ProductCardProps {
  readonly product: ProductCardModel;
  readonly className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const { formatMoney } = useCurrency();
  const { token, toggleWishlist, addToCart, isTogglingWishlist, isAddingToCart } = useCommerceActions();
  const { data: wishlistRes } = useGetWishlistQuery(undefined, { skip: !token });
  const isWishlisted = wishlistRes?.data.productIds.includes(product.id) ?? false;

  const handleToggleWishlist = (ev: React.MouseEvent) => {
    ev.preventDefault();
    ev.stopPropagation();
    void toggleWishlist(product.id, product.defaultSellerId ?? undefined);
  };

  const handleQuickAdd = (ev: React.MouseEvent) => {
    ev.preventDefault();
    ev.stopPropagation();
    if (product.defaultSellerId) void addToCart(product.id, product.defaultSellerId, 1);
  };

  return (
    <article className={cn('surface-card surface-card-hover group flex flex-col overflow-hidden', className)}>
      <Link
        to={ROUTES.product(product.slug)}
        className="product-well relative block aspect-[4/3] overflow-hidden p-4 sm:aspect-[5/4]"
      >
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
        />

        <IconButton
          round
          size="sm"
          tone="ghost"
          isLoading={isTogglingWishlist}
          onClick={handleToggleWishlist}
          aria-label={isWishlisted ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
          className={cn(
            'absolute top-2.5 right-2.5 h-8 w-8 bg-surface/90 ring-1 ring-inset ring-border backdrop-blur-xs',
            isWishlisted ? 'text-rose-600' : 'text-ink-secondary hover:text-rose-600',
          )}
        >
          <HeartIcon className="h-4 w-4" weight={isWishlisted ? 'fill' : 'regular'} />
        </IconButton>

        <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-surface/95 px-2 py-0.5 text-[11px] font-semibold text-ink ring-1 ring-inset ring-border/80">
          <span className="font-mono tabular-nums">{product.rating.toFixed(1)}</span>
          <StarIcon className="h-3 w-3 text-amber-500" weight="fill" />
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-3.5">
        <Link
          to={ROUTES.product(product.slug)}
          className="line-clamp-2 min-h-[2.4rem] text-[13px] font-semibold leading-snug text-ink transition-colors hover:text-brand-600 sm:text-sm"
        >
          {product.title}
        </Link>

        <p className="mt-1 truncate text-[11px] text-ink-muted">
          {product.brand}
          {product.sellerCount > 1 ? ` · ${product.sellerCount} sellers` : ''}
          {product.totalStock <= 0 ? ' · Out of stock' : ''}
        </p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="flex min-w-0 flex-col">
            <div className="flex flex-wrap items-baseline gap-1.5">
              <span className="font-mono text-sm font-bold leading-tight text-ink tabular-nums sm:text-[15px]">
                {formatMoney(product.basePriceCents)}
              </span>
              {product.discountPercent > 0 && (
                <span className="text-[11px] font-semibold text-amber-700">
                  {product.discountPercent}% off
                </span>
              )}
            </div>
            {product.mrpCents > product.basePriceCents && (
              <span className="font-mono text-[11px] leading-tight text-ink-muted line-through tabular-nums">
                {formatMoney(product.mrpCents)}
              </span>
            )}
          </div>

          <IconButton
            round
            tone="solid"
            size="md"
            isLoading={isAddingToCart}
            disabled={product.totalStock === 0 || !product.defaultSellerId}
            onClick={handleQuickAdd}
            aria-label={`Add ${product.title} to cart`}
            className="h-9 w-9"
          >
            <ShoppingCartIcon className="h-4 w-4" weight="regular" />
          </IconButton>
        </div>
      </div>
    </article>
  );
}
