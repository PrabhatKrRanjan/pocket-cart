import { TrashIcon } from '@phosphor-icons/react';
import { defineTable } from '@/components/table/types';
import { Badge } from '@/components/ui/Badge';
import { IconButton } from '@/components/ui/IconButton';
import type { Category } from '@/features/catalog/catalogApi';

export function createPortalCategoriesTable({
  isAdmin,
  onDelete,
}: {
  readonly isAdmin: boolean;
  readonly onDelete: (id: string) => void;
}) {
  return defineTable<Category>({
    id: 'portal-categories-table',
    getRowKey: (row) => row.id,
    emptyTitle: 'No categories yet',
    columns: [
      {
        key: 'name',
        header: 'Category',
        render: (row) => (
          <div className="flex items-center gap-3">
            <img src={row.imageUrl} alt={row.name} className="h-10 w-14 rounded-lg object-cover" />
            <div>
              <p className="font-bold text-ink">{row.name}</p>
              <p className="font-mono text-[11px] text-ink-muted">{row.slug}</p>
            </div>
          </div>
        ),
      },
      {
        key: 'tag',
        header: 'Tag',
        render: (row) => <Badge tone="brand">{row.bannerTag || 'Curated'}</Badge>,
      },
      {
        key: 'desc',
        header: 'Description',
        render: (row) => <span className="text-xs text-ink-secondary">{row.description}</span>,
      },
      {
        key: 'order',
        header: 'Order',
        align: 'center',
        render: (row) => <span className="font-mono text-xs">{row.displayOrder}</span>,
      },
      ...(isAdmin
        ? [
            {
              key: 'actions',
              header: 'Actions',
              align: 'right' as const,
              render: (row: Category) => (
                <IconButton
                  tone="danger"
                  aria-label={`Delete ${row.name}`}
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
