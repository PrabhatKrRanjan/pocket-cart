import type { ReactNode } from 'react';

export interface TableColumn<TRow> {
  readonly key: string;
  readonly header: string;
  readonly align?: 'left' | 'right' | 'center';
  readonly render: (row: TRow) => ReactNode;
}

export interface TableConfig<TRow> {
  readonly id: string;
  readonly columns: readonly TableColumn<TRow>[];
  readonly getRowKey: (row: TRow) => string;
  readonly emptyTitle: string;
  readonly emptyDescription?: string;
}

export function defineTable<TRow>(config: TableConfig<TRow>): TableConfig<TRow> {
  return config;
}
