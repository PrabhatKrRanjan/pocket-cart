import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { ArrowsDownUpIcon, FunnelSimpleIcon, XIcon } from '@phosphor-icons/react';
import { ProductCard } from '@/components/commerce/ProductCard';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { SORT_OPTIONS } from '@/constants/domain';
import { MESSAGES } from '@/constants/messages';
import { useCurrency } from '@/hooks/useCurrency';
import { getErrorMessage } from '@/utils/error';
import { useGetCategoriesQuery, useListProductsQuery } from '../catalogApi';
import { MobileCategoryBrowser } from '../components/MobileCategoryBrowser';

interface FilterPanelProps {
  readonly showCategories: boolean;
  readonly categories: readonly { id: string; slug: string; name: string }[];
  readonly activeCategory: string;
  readonly brands: readonly string[];
  readonly brand: string;
  readonly maxPrice: number | undefined;
  readonly minRating: number | undefined;
  readonly hasActive: boolean;
  readonly formatMoney: (cents: number) => string;
  readonly onSetParam: (key: string, value: string | undefined) => void;
  readonly onReset: () => void;
}

function FilterPanel({
  showCategories,
  categories,
  activeCategory,
  brands,
  brand,
  maxPrice,
  minRating,
  hasActive,
  formatMoney,
  onSetParam,
  onReset,
}: FilterPanelProps) {
  return (
    <div className="space-y-5">
      {hasActive && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
          >
            <XIcon className="h-3 w-3" weight="bold" />
            Clear all filters
          </button>
        </div>
      )}

      {showCategories && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Category</p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onSetParam('category', undefined)}
              className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium ${
                !activeCategory
                  ? 'bg-brand-600 text-white'
                  : 'bg-surface-subtle text-ink-secondary hover:text-ink'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSetParam('category', cat.slug)}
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
          onChange={(ev) => onSetParam('brand', ev.target.value || undefined)}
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
              onClick={() => onSetParam('maxPrice', maxPrice === val ? undefined : String(val))}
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
              onClick={() => onSetParam('minRating', minRating === val ? undefined : String(val))}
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
    </div>
  );
}

export default function CatalogPage() {
  const { formatMoney } = useCurrency();
  const { slug: categoryParam } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [mobileSortOpen, setMobileSortOpen] = useState(false);

  const q = searchParams.get('q') ?? '';
  const activeCategory = categoryParam ?? searchParams.get('category') ?? '';
  const brand = searchParams.get('brand') ?? '';
  const sort = searchParams.get('sort') ?? 'featured';
  const sortParam = searchParams.get('sort');
  const minRating = searchParams.get('minRating') ? Number(searchParams.get('minRating')) : undefined;
  const maxPrice = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined;
  const page = Number(searchParams.get('page') ?? 1) || 1;

  const isPlainCategoriesIndex =
    !categoryParam && !q && !brand && !sortParam && !minRating && !maxPrice && !searchParams.get('category');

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

  const activeFilterCount = [
    brand,
    minRating,
    maxPrice,
    !categoryParam && activeCategory ? activeCategory : '',
  ].filter(Boolean).length;
  const hasActive = activeFilterCount > 0 || Boolean(q);

  const setParam = (key: string, value: string | undefined) => {
    const next = new URLSearchParams(searchParams);
    if (!value) next.delete(key);
    else next.set(key, value);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const resetFilters = () => setSearchParams({});

  const filterPanelProps: FilterPanelProps = {
    showCategories: !categoryParam,
    categories,
    activeCategory,
    brands,
    brand,
    maxPrice,
    minRating,
    hasActive,
    formatMoney,
    onSetParam: setParam,
    onReset: resetFilters,
  };

  const activeSortLabel = SORT_OPTIONS.find((o) => o.value === sort)?.label ?? 'Featured';

  return (
    <>
      {/* Flipkart-style split-pane Categories explorer on mobile /products */}
      {isPlainCategoriesIndex && (
        <div className="-mx-4 -my-5 md:hidden">
          <MobileCategoryBrowser categories={categories} />
        </div>
      )}

      {/* Full catalog grid (always on desktop; on mobile when viewing a category, search, or sort) */}
      <div className={isPlainCategoriesIndex ? 'hidden space-y-6 md:block' : 'space-y-4 sm:space-y-6'}>
        <div className="hidden md:block">
          <PageHeader
            title={activeCatObj ? activeCatObj.name : q ? `Search: "${q}"` : 'All Products'}
            description={
              activeCatObj
                ? activeCatObj.description
                : `${meta?.total ?? 0} products available across verified sellers.`
            }
            actions={
              <div className="hidden items-center gap-2 lg:flex">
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
        </div>

        {/* Compact mobile category header + Flipkart-style sticky Sort | Filter bar */}
        <div className="-mx-4 -mt-5 md:hidden">
          <div className="flex items-baseline justify-between gap-2 bg-surface px-4 py-2.5">
            <h1 className="truncate font-display text-base font-bold text-ink">
              {activeCatObj ? activeCatObj.name : q ? `"${q}"` : 'All Products'}
            </h1>
            <span className="shrink-0 text-xs text-ink-muted">{meta?.total ?? 0} items</span>
          </div>
          <div className="grid h-10.5 grid-cols-2 divide-x divide-border border-y border-border bg-surface">
            <button
              type="button"
              onClick={() => setMobileSortOpen(true)}
              className="flex cursor-pointer items-center justify-center gap-1.5 text-xs font-semibold text-ink"
            >
              <ArrowsDownUpIcon className="h-4 w-4 text-ink-secondary" weight="bold" />
              Sort: {activeSortLabel}
            </button>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="flex cursor-pointer items-center justify-center gap-1.5 text-xs font-semibold text-ink"
            >
              <FunnelSimpleIcon
                className={`h-4 w-4 ${activeFilterCount > 0 ? 'text-brand-600' : 'text-ink-secondary'}`}
                weight="bold"
              />
              Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[250px_1fr]">
          {/* Desktop sticky sidebar filters */}
          <aside className="hidden space-y-4 lg:block">
            <Card className="sticky top-22 space-y-4 p-4">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-ink">
                <FunnelSimpleIcon className="h-4 w-4 text-brand-600" weight="bold" />
                Filters
              </span>
              <FilterPanel {...filterPanelProps} />
            </Card>
          </aside>

          <div className="space-y-6">
            {isLoading ? (
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <Skeleton key={i} className="h-72 w-full rounded-xl sm:h-80" />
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
                <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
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

      {/* Mobile Sort modal */}
      <Modal open={mobileSortOpen} onClose={() => setMobileSortOpen(false)} title="Sort By">
        <div className="divide-y divide-border">
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                setParam('sort', opt.value);
                setMobileSortOpen(false);
              }}
              className={`flex w-full cursor-pointer items-center justify-between py-3 text-sm ${
                sort === opt.value ? 'font-bold text-brand-600' : 'font-medium text-ink'
              }`}
            >
              <span>{opt.label}</span>
              {sort === opt.value && (
                <span className="h-2.5 w-2.5 rounded-full bg-brand-600" />
              )}
            </button>
          ))}
        </div>
      </Modal>

      {/* Mobile Filter modal */}
      <Modal
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Filter Products"
        description={activeCatObj ? activeCatObj.name : 'Refine by brand, price, or rating.'}
      >
        <div className="space-y-6">
          <FilterPanel {...filterPanelProps} />
          <div className="flex gap-2 border-t border-border pt-4">
            <Button
              variant="outline"
              size="md"
              className="flex-1"
              onClick={() => {
                resetFilters();
                setMobileFiltersOpen(false);
              }}
            >
              Reset
            </Button>
            <Button
              variant="brand"
              size="md"
              className="flex-1"
              onClick={() => setMobileFiltersOpen(false)}
            >
              Show results
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
