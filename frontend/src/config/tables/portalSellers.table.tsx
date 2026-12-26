import { SealCheckIcon, TrashIcon } from '@phosphor-icons/react';
import { defineTable } from '@/components/table/types';
import { Badge } from '@/components/ui/Badge';
import { IconButton } from '@/components/ui/IconButton';
import type { Seller } from '@/features/catalog/catalogApi';

export function createPortalSellersTable({
  isAdmin,
  onDelete,
}: {
  readonly isAdmin: boolean;
  readonly onDelete: (id: string) => void;
}) {
  return defineTable<Seller>({
    id: 'portal-sellers-table',
    getRowKey: (row) => row.id,
    emptyTitle: 'No sellers configured',
    columns: [
      {
        key: 'name',
        header: 'Seller',
        render: (row) => (
          <div>
            <p className="inline-flex items-center gap-1 font-bold text-ink">
              {row.name}
              {row.verified && <SealCheckIcon className="h-4 w-4 text-emerald-600" weight="fill" />}
            </p>
            <p className="text-xs text-ink-secondary">{row.tagline}</p>
          </div>
        ),
      },
      { key: 'city', header: 'Dispatch City', render: (row) => row.dispatchCity },
      {
        key: 'rating',
        header: 'Rating',
        align: 'center',
        render: (row) => <Badge tone="warning">{row.rating.toFixed(1)} ★</Badge>,
      },
      { key: 'returns', header: 'Returns', render: (row) => row.returnPolicy },
      ...(isAdmin
        ? [
            {
              key: 'actions',
              header: 'Actions',
              align: 'right' as const,
              render: (row: Seller) => (
                <IconButton
                  tone="danger"
                  aria-label={`Remove ${row.name}`}
                  onClick={() => onDelete(row.id)}
                >
                  <TrashIcon className="h-4 w-4" weight="bold" />
                </IconButton>
              ),
            },
          ]
        : []),
    ],
  });
}
