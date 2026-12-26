import { Link } from 'react-router-dom';
import { ArrowRightIcon, PackageIcon } from '@phosphor-icons/react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { buttonClasses } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { ROUTES } from '@/config/routes';
import { ORDER_STATUS_BADGE } from '@/constants/domain';
import { MESSAGES } from '@/constants/messages';
import { useCurrency } from '@/hooks/useCurrency';
import { getErrorMessage } from '@/utils/error';
import { formatShortDate } from '@/utils/format';
import { useGetOrdersQuery } from '../ordersApi';

export default function OrdersPage() {
  const { formatMoney } = useCurrency();
  const { data, isLoading, error, refetch } = useGetOrdersQuery();
  const orders = data?.data ?? [];

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders & Tracking"
        description="Click any order to view live delivery checkpoints and courier updates."
      />

      {orders.length === 0 ? (
        <EmptyState
          title={MESSAGES.empty.orders}
          description="Place an order from your cart or Buy Now to unlock live tracking."
          icon={<PackageIcon className="h-6 w-6 text-brand-600" weight="duotone" />}
          action={
            <Link to={ROUTES.products} className={buttonClasses()}>
              Start shopping
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const badge = ORDER_STATUS_BADGE[order.status];
            return (
              <Card key={order.id} className="p-5 transition-colors hover:border-border-strong">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-sm font-bold text-ink">{order.orderNumber}</span>
                    <Badge tone={badge.tone}>{badge.label}</Badge>
                    <span className="text-xs text-ink-secondary">
                      Placed {formatShortDate(order.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-ink">
                      {formatMoney(order.pricing.totalCents)}
                    </span>
                    <Link
                      to={ROUTES.orderTracking(order.orderNumber)}
                      className={buttonClasses({ variant: 'outline', size: 'sm' })}
                    >
                      Track order
                      <ArrowRightIcon className="h-3.5 w-3.5" weight="bold" />
                    </Link>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-4">
                  {order.items.map((item, idx) => (
                    <div key={`${item.productId}-${idx}`} className="flex items-center gap-3">
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        className="h-14 w-14 rounded-lg border border-border object-cover"
                      />
                      <div>
                        <p className="text-sm font-semibold text-ink">{item.title}</p>
                        <p className="text-xs text-ink-secondary">
                          Qty {item.quantity} • {item.sellerName}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
