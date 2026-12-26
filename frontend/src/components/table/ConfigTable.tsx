import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/utils/cn';
import type { TableConfig } from './types';

export interface ConfigTableProps<TRow> {
  readonly config: TableConfig<TRow>;
  readonly rows: readonly TRow[];
  readonly isLoading?: boolean;
  readonly error?: string | null;
  readonly onRetry?: () => void;
}

const ALIGN_CLASS = {
  left: 'text-left',
  right: 'text-right',
  center: 'text-center',
} as const;

export function ConfigTable<TRow>({
  config,
  rows,
  isLoading = false,
  error = null,
  onRetry,
}: ConfigTableProps<TRow>) {
  if (error) return <ErrorState message={error} onRetry={onRetry} />;

  if (isLoading) {
    return (
      <div className="ceramic-card space-y-2 p-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (rows.length === 0) {
    return <EmptyState title={config.emptyTitle} description={config.emptyDescription} />;
  }

  return (
    <div className="ceramic-card overflow-x-auto">
      <table id={config.id} className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-border bg-surface-subtle/70">
            {config.columns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  'px-4 py-3 text-xs font-semibold uppercase tracking-wider text-ink-secondary',
                  ALIGN_CLASS[col.align ?? 'left'],
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr
              key={config.getRowKey(row)}
              className="transition-colors hover:bg-surface-subtle/40"
            >
              {config.columns.map((col) => (
                <td
                  key={col.key}
                  className={cn('px-4 py-3.5 text-ink', ALIGN_CLASS[col.align ?? 'left'])}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
