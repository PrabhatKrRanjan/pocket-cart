import { useParams, useSearchParams } from 'react-router-dom';
import { FunnelSimpleIcon, XIcon } from '@phosphor-icons/react';
import { ProductCard } from '@/components/commerce/ProductCard';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { SORT_OPTIONS } from '@/constants/domain';
import { MESSAGES } from '@/constants/messages';
import { useCurrency } from '@/hooks/useCurrency';
import { getErrorMessage } from '@/utils/error';
import { useGetCategoriesQuery, useListProductsQuery } from '../catalogApi';

export default function CatalogPage() {
  const { formatMoney } = useCurrency();
  const { slug: categoryParam } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get('q') ?? '';
  const activeCategory = categoryParam ?? searchParams.get('category') ?? '';
  const brand = searchParams.get('brand') ?? '';
  const sort = searchParams.get('sort') ?? 'featured';
  const minRating = searchParams.get('minRating') ? Number(searchParams.get('minRating')) : undefined;
  const maxPrice = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined;
  const page = Number(searchParams.get('page') ?? 1) || 1;

  const { data: categoriesRes } = useGetCategoriesQuery();
  const { data, isLoading, error, refetch } = useListProductsQuery({
    q: q || undefined,
    category: activeCategory || undefined,
    brand: brand || undefined,
    sort,
    minRating,
    maxPrice,
    page,
    limit: 20,
  });

  const categories = categoriesRes?.data ?? [];
  const activeCatObj = categories.find((c) => c.slug === activeCategory);
  const products = data?.data.items ?? [];
  const brands = data?.data.brands ?? [];
  const meta = data?.meta;

  const setParam = (key: string, value: string | undefined) => {
    const next = new URLSearchParams(searchParams);
    if (!value) next.delete(key);
    else next.set(key, value);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const resetFilters = () => setSearchParams({});

  return (
    <div className="space-y-6">
      <PageHeader
        title={activeCatObj ? activeCatObj.name : q ? `Search: "${q}"` : 'All Products'}
        description={
          activeCatObj
            ? activeCatObj.description
            : `${meta?.total ?? 0} products available across verified sellers.`
        }
        actions={
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-ink-secondary">Sort</span>
            <div className="w-44">
              <Select
                id="catalog-sort"
                label="Sort products"
                srOnlyLabel
                compact
                value={sort}
                onChange={(ev) => setParam('sort', ev.target.value)}
                options={SORT_OPTIONS.map((opt) => ({ value: opt.value, label: opt.label }))}
              />
            </div>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[250px_1fr]">
        <aside className="space-y-4">
          <Card className="space-y-5 p-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-ink">
                <FunnelSimpleIcon className="h-4 w-4 text-brand-600" weight="bold" />
                Filters
              </span>
              {(q || brand || minRating || maxPrice || (!categoryParam && activeCategory)) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
                >
                  <XIcon className="h-3 w-3" weight="bold" />
                  Clear
                </button>
              )}
            </div>

            {!categoryParam && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Category</p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setParam('category', undefined)}
                    className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium ${
                      !activeCategory
                        ? 'bg-ink text-white'
                        : 'bg-surface-subtle text-ink-secondary hover:text-ink'
                    }`}
                  >
                    All
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setParam('category', cat.slug)}
                      className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium ${
                        activeCategory === cat.slug
                          ? 'bg-brand-600 text-white'
                          : 'bg-surface-subtle text-ink-secondary hover:text-ink'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Brand</p>
              <Select
                id="catalog-brand"
                label="Filter by brand"
                srOnlyLabel
                compact
                placeholder="All brands"
                value={brand}
                onChange={(ev) => setParam('brand', ev.target.value || undefined)}
                options={brands.map((b) => ({ value: b, label: b }))}
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Max Price</p>
              <div className="flex flex-wrap gap-1.5">
                {[50, 100, 200, 500].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setParam('maxPrice', maxPrice === val ? undefined : String(val))}
                    className={`cursor-pointer rounded-full px-2.5 py-1 font-mono text-xs font-medium ${
                      maxPrice === val
                        ? 'bg-brand-600 text-white'
                        : 'bg-surface-subtle text-ink-secondary hover:text-ink'
                    }`}
                  >
                    ≤ {formatMoney(val * 100)}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Min Rating</p>
              <div className="flex flex-wrap gap-1.5">
                {[4.5, 4, 3.5].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setParam('minRating', minRating === val ? undefined : String(val))}
                    className={`cursor-pointer rounded-full px-2.5 py-1 font-mono text-xs font-medium ${
                      minRating === val
                        ? 'bg-brand-600 text-white'
                        : 'bg-surface-subtle text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {val}+ ★
                  </button>
                ))}
              </div>
            </div>
          </Card>
        </aside>

        <div className="space-y-6">
          {isLoading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <Skeleton key={i} className="h-80 w-full rounded-xl" />
              ))}
            </div>
          ) : error ? (
            <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
          ) : products.length === 0 ? (
            <EmptyState
              title={MESSAGES.empty.products}
              description="Try clearing a filter or broadening your search query."
              action={
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  Reset filters
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {meta && meta.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setParam('page', String(page - 1))}
                  >
                    Previous
                  </Button>
                  <span className="px-3 font-mono text-xs text-ink-secondary">
                    Page {meta.page} of {meta.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= meta.totalPages}
                    onClick={() => setParam('page', String(page + 1))}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
