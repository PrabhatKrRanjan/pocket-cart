import { Link } from 'react-router-dom';
import { TruckIcon } from '@phosphor-icons/react';
import { defineTable } from '@/components/table/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/config/routes';
import { ORDER_STATUS_BADGE } from '@/constants/domain';
import type { Order } from '@/features/orders/ordersApi';
import { formatDateTime } from '@/utils/format';

export function createPortalOrdersTable({
  formatMoney,
  onSelectOrder,
}: {
  readonly formatMoney: (cents: number) => string;
  readonly onSelectOrder: (order: Order) => void;
}) {
  return defineTable<Order>({
    id: 'portal-orders-table',
    getRowKey: (row) => row.id,
    emptyTitle: 'No orders found',
    emptyDescription: 'Orders placed on the storefront will appear here for live dispatch updates.',
    columns: [
      {
        key: 'order',
        header: 'Order / Tracking',
        render: (row) => (
          <div>
            <Link
              to={ROUTES.orderTracking(row.orderNumber)}
              className="font-mono font-bold text-brand-700 hover:underline"
            >
              {row.orderNumber}
            </Link>
            <p className="font-mono text-[11px] text-ink-muted">{row.trackingCode}</p>
          </div>
        ),
      },
      {
        key: 'customer',
        header: 'Customer',
        render: (row) => (
          <div>
            <p className="font-semibold text-ink">{row.shippingAddress.fullName}</p>
            <p className="text-xs text-ink-secondary">{row.shippingAddress.city}</p>
          </div>
        ),
      },
      {
        key: 'items',
        header: 'Items',
        align: 'center',
        render: (row) => (
          <span className="font-mono text-xs">
            {row.items.reduce((sum, item) => sum + item.quantity, 0)}
          </span>
        ),
      },
      {
        key: 'total',
        header: 'Total',
        align: 'right',
        render: (row) => (
          <span className="font-mono font-bold text-ink">
            {formatMoney(row.pricing.totalCents)}
          </span>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (row) => {
          const badge = ORDER_STATUS_BADGE[row.status];
          return <Badge tone={badge.tone}>{badge.label}</Badge>;
        },
      },
      {
        key: 'updated',
        header: 'Last Update',
        render: (row) => (
          <span className="font-mono text-xs text-ink-muted">
            {formatDateTime(row.updatedAt)}
          </span>
        ),
      },
      {
        key: 'actions',
        header: 'Tracking',
        align: 'right',
        render: (row) => (
          <Button
            variant="outline"
            size="sm"
            disabled={row.status === 'DELIVERED' || row.status === 'CANCELLED'}
            onClick={() => onSelectOrder(row)}
          >
            <TruckIcon className="h-3.5 w-3.5 text-brand-600" weight="bold" />
            Update status
          </Button>
        ),
      },
    ],
  });
}
