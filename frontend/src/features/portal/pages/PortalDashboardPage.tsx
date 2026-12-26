import { Link } from 'react-router-dom';
import {
  CloudArrowDownIcon,
  CurrencyDollarIcon,
  PackageIcon,
  PlusIcon,
  StorefrontIcon,
  TagIcon,
  WarningIcon,
} from '@phosphor-icons/react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { buttonClasses } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { ROUTES } from '@/config/routes';
import { ORDER_STATUS_BADGE } from '@/constants/domain';
import { useCurrency } from '@/hooks/useCurrency';
import { getErrorMessage } from '@/utils/error';
import { formatShortDate } from '@/utils/format';
import { useGetPortalDashboardQuery } from '../portalApi';

export default function PortalDashboardPage() {
  const { formatMoney } = useCurrency();
  const { data, isLoading, error, refetch } = useGetPortalDashboardQuery();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        message={error ? getErrorMessage(error) : 'Could not load portal metrics.'}
        onRetry={() => void refetch()}
      />
    );
  }

  const { kpis, recentOrders } = data.data;
  const stats = [
    { label: 'Gross Revenue', value: formatMoney(kpis.revenueCents), icon: CurrencyDollarIcon, tone: 'text-emerald-600' },
    { label: 'Total Orders', value: String(kpis.totalOrders), icon: PackageIcon, tone: 'text-brand-600' },
    { label: 'Active Products', value: String(kpis.totalProducts), icon: TagIcon, tone: 'text-ink' },
    { label: 'Low Stock SKUs', value: String(kpis.lowStockCount), icon: WarningIcon, tone: 'text-amber-600' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Seller & Admin Portal"
        description="Manage products, multi-seller pricing, live order tracking, and dummy API catalog imports."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              to={ROUTES.portalImport}
              className={buttonClasses({ variant: 'outline', size: 'sm' })}
            >
              <CloudArrowDownIcon className="h-4 w-4" weight="bold" />
              Import Dummy API
            </Link>
            <Link
              to={ROUTES.portalProductNew}
              className={buttonClasses({ variant: 'brand', size: 'sm' })}
            >
              <PlusIcon className="h-4 w-4" weight="bold" />
              Add Product
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <Card key={label} className="space-y-2 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">{label}</span>
              <Icon className={`h-5 w-5 ${tone}`} weight="duotone" />
            </div>
            <p className="font-mono text-2xl font-extrabold text-ink tabular-nums">{value}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">Recent Orders</h2>
            <Link to={ROUTES.portalOrders} className="text-xs font-semibold text-brand-700 hover:underline">
              Manage tracking →
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-secondary">No orders placed yet.</p>
          ) : (
            <div className="divide-y divide-border">
              {recentOrders.map((order) => {
                const badge = ORDER_STATUS_BADGE[order.status];
                return (
                  <div key={order.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                    <div>
                      <p className="font-mono font-bold text-ink">{order.orderNumber}</p>
                      <p className="text-xs text-ink-secondary">
                        {order.customerName} • {order.itemCount} item(s) • {formatShortDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge tone={badge.tone}>{badge.label}</Badge>
                      <span className="font-mono text-sm font-bold text-ink">
                        {formatMoney(order.totalCents)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="space-y-4 p-6">
          <h2 className="text-base font-bold text-ink">Marketplace Health</h2>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-lg bg-surface-subtle p-3">
              <span className="inline-flex items-center gap-2 text-ink-secondary">
                <StorefrontIcon className="h-4 w-4 text-brand-600" weight="fill" />
                Verified Sellers
              </span>
              <span className="font-mono font-bold text-ink">{kpis.totalSellers}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-surface-subtle p-3">
              <span className="text-ink-secondary">Categories</span>
              <span className="font-mono font-bold text-ink">{kpis.totalCategories}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-surface-subtle p-3">
              <span className="text-ink-secondary">Active Chat Rooms</span>
              <span className="font-mono font-bold text-ink">{kpis.activeChatRooms}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
