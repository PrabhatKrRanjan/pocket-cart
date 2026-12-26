import { Link } from 'react-router-dom';
import { HeartIcon, ShoppingBagIcon, StarIcon } from '@phosphor-icons/react';
import { Badge } from '@/components/ui/Badge';
import { IconButton } from '@/components/ui/IconButton';
import { ROUTES } from '@/config/routes';
import type { ProductCard as ProductCardModel } from '@/features/catalog/catalogApi';
import { useGetWishlistQuery } from '@/features/wishlist/wishlistApi';
import { useCommerceActions } from '@/hooks/useCommerceActions';
import { useCurrency } from '@/hooks/useCurrency';
import { cn } from '@/utils/cn';

const WELL_CLASSES = ['well-blue', 'well-peach', 'well-slate', 'well-mint'] as const;

function pickWellClass(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return WELL_CLASSES[Math.abs(hash) % WELL_CLASSES.length] ?? 'well-slate';
}

export interface ProductCardProps {
  readonly product: ProductCardModel;
  readonly className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const { formatMoney } = useCurrency();
  const { token, toggleWishlist, addToCart, isTogglingWishlist, isAddingToCart } = useCommerceActions();
  const { data: wishlistRes } = useGetWishlistQuery(undefined, { skip: !token });
  const isWishlisted = wishlistRes?.data.productIds.includes(product.id) ?? false;
  const wellClass = pickWellClass(product.categorySlug || product.id);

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
    <article className={cn('ceramic-card ceramic-card-hover group flex flex-col p-2.5', className)}>
      <Link
        to={ROUTES.product(product.slug)}
        className={cn('relative block aspect-[5/4] overflow-hidden rounded-2xl p-4', wellClass)}
      >
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.07]"
        />

        <IconButton
          round
          size="sm"
          tone="ghost"
          isLoading={isTogglingWishlist}
          onClick={handleToggleWishlist}
          aria-label={isWishlisted ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
          className={cn(
            'absolute top-2.5 left-2.5 bg-white/90 shadow-xs backdrop-blur-xs',
            isWishlisted ? 'text-rose-600' : 'text-ink-secondary hover:text-rose-600',
          )}
        >
          <HeartIcon className="h-4 w-4" weight={isWishlisted ? 'fill' : 'regular'} />
        </IconButton>

        <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-bold text-ink shadow-xs backdrop-blur-xs">
          <span className="font-mono tabular-nums">{product.rating.toFixed(1)}</span>
          <StarIcon className="h-3 w-3 text-amber-500" weight="fill" />
        </span>

        {product.discountPercent > 0 && (
          <Badge tone="success" className="absolute bottom-2.5 left-2.5 bg-white/95 shadow-xs">
            {product.discountPercent}% off
          </Badge>
        )}
      </Link>

      <div className="flex flex-1 flex-col px-2 pt-3 pb-1.5">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={ROUTES.product(product.slug)}
            className="line-clamp-2 min-h-[2.5rem] text-sm font-bold leading-snug text-ink transition-colors hover:text-brand-600"
          >
            {product.title}
          </Link>
          {product.sellerCount > 1 && (
            <span className="shrink-0 rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white">
              {product.sellerCount} sellers
            </span>
          )}
        </div>

        <p className="mt-0.5 truncate text-[11px] font-medium text-ink-muted">
          {product.brand} • {product.totalStock > 0 ? 'Express' : 'Out of stock'}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
          <div className="flex min-w-0 flex-col">
            {product.mrpCents > product.basePriceCents && (
              <span className="font-mono text-[11px] leading-tight text-ink-muted line-through tabular-nums">
                {formatMoney(product.mrpCents)}
              </span>
            )}
            <span className="font-mono text-base font-extrabold leading-tight text-ink tabular-nums">
              {formatMoney(product.basePriceCents)}
            </span>
          </div>

          <IconButton
            round
            tone="solid"
            size="md"
            isLoading={isAddingToCart}
            disabled={product.totalStock === 0 || !product.defaultSellerId}
            onClick={handleQuickAdd}
            aria-label={`Add ${product.title} to cart`}
            className="shadow-[0_6px_14px_-6px_rgba(16,24,40,0.45)]"
          >
            <ShoppingBagIcon className="h-4 w-4" weight="bold" />
          </IconButton>
        </div>
      </div>
    </article>
  );
}
