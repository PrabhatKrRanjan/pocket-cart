import { useMemo } from 'react';
import type { Category } from '@/features/catalog/catalogApi';

const GROUP_ORDER = [
  'Electronics',
  'Fashion',
  'Footwear & Bags',
  'Beauty & Care',
  'Home & Living',
  'Sports & Daily',
];

export interface CategoryGroup {
  readonly group: string;
  readonly items: readonly Category[];
}

export function useGroupedCategories(categories: readonly Category[] | undefined): CategoryGroup[] {
  return useMemo(() => {
    const map = new Map<string, Category[]>();
    for (const cat of categories ?? []) {
      const group = cat.parentGroup || 'Lifestyle';
      const list = map.get(group) ?? [];
      list.push(cat);
      map.set(group, list);
    }

    const ordered = GROUP_ORDER.filter((g) => map.has(g)).map((g) => ({
      group: g,
      items: map.get(g) ?? [],
    }));
    const extras = Array.from(map.entries())
      .filter(([g]) => !GROUP_ORDER.includes(g))
      .map(([group, items]) => ({ group, items }));

    return [...ordered, ...extras];
  }, [categories]);
}
