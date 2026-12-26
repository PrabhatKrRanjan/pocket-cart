import { Link } from 'react-router-dom';
import { HeartIcon, ShoppingBagIcon, TrashIcon } from '@phosphor-icons/react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button, buttonClasses } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { IconButton } from '@/components/ui/IconButton';
import { PriceTag } from '@/components/ui/PriceTag';
import { Skeleton } from '@/components/ui/Skeleton';
import { ROUTES } from '@/config/routes';
import { MESSAGES } from '@/constants/messages';
import { getErrorMessage } from '@/utils/error';
import {
  useGetWishlistQuery,
  useMoveWishlistToCartMutation,
  useRemoveFromWishlistMutation,
} from '../wishlistApi';

export default function WishlistPage() {
  const { data, isLoading, error, refetch } = useGetWishlistQuery();
  const [moveToCart, { isLoading: isMoving }] = useMoveWishlistToCartMutation();
  const [removeItem] = useRemoveFromWishlistMutation();

  const items = data?.data.items ?? [];

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-80 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Wishlist"
        description={`${items.length} saved favorite(s) ready to move to your cart anytime.`}
        actions={
          <Link to={ROUTES.products} className={buttonClasses({ variant: 'outline', size: 'sm' })}>
            Continue shopping
          </Link>
        }
      />

      {items.length === 0 ? (
        <EmptyState
          title={MESSAGES.empty.wishlist}
          description="Tap the heart icon on any product to save it here for quick comparison."
          icon={<HeartIcon className="h-6 w-6 text-rose-500" weight="duotone" />}
          action={
            <Link to={ROUTES.products} className={buttonClasses()}>
              Browse products
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <Card key={item.productId} className="ceramic-card-hover flex flex-col overflow-hidden p-2.5">
              <Link
                to={ROUTES.product(item.product.slug)}
                className="well-slate relative aspect-[5/4] overflow-hidden rounded-2xl p-4"
              >
                <img
                  src={item.product.thumbnail}
                  alt={item.product.title}
                  className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-105"
                />
              </Link>
              <div className="flex flex-1 flex-col px-2 pt-3 pb-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                  {item.product.brand}
                </p>
                <Link
                  to={ROUTES.product(item.product.slug)}
                  className="mt-0.5 line-clamp-2 text-sm font-bold text-ink hover:text-brand-700"
                >
                  {item.product.title}
                </Link>
                {item.sellerName && (
                  <p className="mt-1 text-xs text-ink-secondary">Seller: {item.sellerName}</p>
                )}
                <PriceTag
                  priceCents={item.product.basePriceCents}
                  mrpCents={item.product.mrpCents}
                  discountPercent={item.product.discountPercent}
                  className="mt-2"
                />
                <div className="mt-auto flex gap-2 pt-4">
                  <Button
                    variant="primary"
                    size="sm"
                    className="flex-1"
                    disabled={isMoving || item.product.totalStock <= 0}
                    onClick={() =>
                      void moveToCart({
                        productId: item.productId,
                        sellerId: item.sellerId ?? undefined,
                      })
                    }
                  >
                    <ShoppingBagIcon className="h-3.5 w-3.5" weight="bold" />
                    Move to cart
                  </Button>
                  <IconButton
                    tone="danger"
                    size="md"
                    aria-label={`Remove ${item.product.title} from wishlist`}
                    onClick={() => void removeItem(item.productId)}
                    className="border-border-strong"
                  >
                    <TrashIcon className="h-4 w-4" weight="bold" />
                  </IconButton>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
