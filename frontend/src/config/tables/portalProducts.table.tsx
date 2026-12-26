import { Link } from 'react-router-dom';
import { PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react';
import { defineTable } from '@/components/table/types';
import { Badge } from '@/components/ui/Badge';
import { IconButton } from '@/components/ui/IconButton';
import { ROUTES } from '@/config/routes';
import type { ProductCard } from '@/features/catalog/catalogApi';

export function createPortalProductsTable({
  formatMoney,
  onDelete,
}: {
  readonly formatMoney: (cents: number) => string;
  readonly onDelete: (id: string) => void;
}) {
  return defineTable<ProductCard>({
    id: 'portal-products-table',
    getRowKey: (row) => row.id,
    emptyTitle: 'No products yet',
    emptyDescription: 'Add your first product manually or import from DummyJSON.',
    columns: [
      {
        key: 'product',
        header: 'Product',
        render: (row) => (
          <div className="flex items-center gap-3">
            <img
              src={row.thumbnail}
              alt={row.title}
              className="h-11 w-11 shrink-0 rounded-lg border border-border object-cover"
            />
            <div className="min-w-0">
              <Link
                to={ROUTES.product(row.slug)}
                className="line-clamp-1 font-bold text-ink hover:text-brand-700"
              >
                {row.title}
              </Link>
              <p className="font-mono text-[11px] text-ink-muted">
                {row.brand} • {row.sku}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: 'category',
        header: 'Category',
        render: (row) => <Badge tone="neutral">{row.categoryName}</Badge>,
      },
      {
        key: 'price',
        header: 'Base Price',
        align: 'right',
        render: (row) => (
          <span className="font-mono font-bold text-ink">{formatMoney(row.basePriceCents)}</span>
        ),
      },
      {
        key: 'sellers',
        header: 'Sellers',
        align: 'center',
        render: (row) => <span className="font-mono text-xs">{row.sellerCount}</span>,
      },
      {
        key: 'stock',
        header: 'Stock',
        align: 'center',
        render: (row) => (
          <Badge tone={row.totalStock <= 8 ? 'warning' : 'success'}>{row.totalStock}</Badge>
        ),
      },
      {
        key: 'actions',
        header: 'Actions',
        align: 'right',
        render: (row) => (
          <div className="inline-flex items-center gap-1.5">
            <Link
              to={ROUTES.portalProductEdit(row.id)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-ink-secondary hover:border-brand-600 hover:text-brand-600"
              aria-label={`Edit ${row.title}`}
            >
              <PencilSimpleIcon className="h-4 w-4" weight="bold" />
            </Link>
            <IconButton
              tone="danger"
              aria-label={`Delete ${row.title}`}
              onClick={() => onDelete(row.id)}
            >
              <TrashIcon className="h-4 w-4" weight="bold" />
            </IconButton>
          </div>
        ),
      },
    ],
  });
}
