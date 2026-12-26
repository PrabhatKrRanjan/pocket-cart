import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon, SquaresFourIcon, StarIcon } from '@phosphor-icons/react';
import { ROUTES } from '@/config/routes';
import { useCurrency } from '@/hooks/useCurrency';
import { useGroupedCategories } from '@/hooks/useGroupedCategories';
import { cn } from '@/utils/cn';
import { useListProductsQuery, type Category } from '../catalogApi';

export interface MobileCategoryBrowserProps {
  readonly categories: readonly Category[];
}

/** Flipkart-inspired split-pane mobile Categories browser (left group rail + right subcategory/product pane). */
export function MobileCategoryBrowser({ categories }: MobileCategoryBrowserProps) {
  const { formatMoney } = useCurrency();
  const groups = useGroupedCategories(categories);
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');

  const activeGroupObj =
    selectedGroup === 'ALL'
      ? null
      : (groups.find((g) => g.group === selectedGroup) ?? groups[0] ?? null);
  const activeSlug = activeGroupObj?.items[0]?.slug;

  const { data: previewRes, isFetching } = useListProductsQuery(
    { category: activeSlug, sort: 'rating', limit: 6 },
    { skip: !activeSlug },
  );
  const previewProducts = previewRes?.data.items ?? [];

  return (
    <div className="flex h-[calc(100dvh-105px)] overflow-hidden bg-surface md:hidden">
      {/* Left Vertical Group Rail */}
      <aside
        aria-label="Category groups"
        className="no-scrollbar w-[92px] shrink-0 overflow-y-auto border-r border-border bg-[#f4f4f0] pb-6"
      >
        <button
          type="button"
          onClick={() => setSelectedGroup('ALL')}
          className={cn(
            'relative flex w-full cursor-pointer flex-col items-center gap-1.5 px-2 py-3 text-center transition-colors',
            selectedGroup === 'ALL'
              ? 'bg-surface font-bold text-brand-600'
              : 'text-ink-secondary hover:text-ink',
          )}
        >
          {selectedGroup === 'ALL' && (
            <span className="absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-brand-600" />
          )}
          <span
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-2xl',
              selectedGroup === 'ALL'
                ? 'bg-brand-50 text-brand-600'
                : 'bg-surface text-ink-secondary',
            )}
          >
            <SquaresFourIcon className="h-6 w-6" weight={selectedGroup === 'ALL' ? 'fill' : 'regular'} />
          </span>
          <span className="text-[11px] leading-tight">For You</span>
        </button>

        {groups.map(({ group, items }) => {
          const isActive = activeGroupObj?.group === group;
          const thumb = items[0]?.imageUrl;
          return (
            <button
              key={group}
              type="button"
              onClick={() => setSelectedGroup(group)}
              className={cn(
                'relative flex w-full cursor-pointer flex-col items-center gap-1.5 px-2 py-3 text-center transition-colors',
                isActive
                  ? 'bg-surface font-bold text-brand-600'
                  : 'text-ink-secondary hover:text-ink',
              )}
            >
              {isActive && (
                <span className="absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-brand-600" />
              )}
              <span
                className={cn(
                  'flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl p-1.5',
                  isActive ? 'bg-brand-50 ring-1 ring-inset ring-brand-200' : 'bg-surface',
                )}
              >
                {thumb ? (
                  <img
                    src={thumb}
                    alt={group}
                    loading="lazy"
                    className="h-full w-full object-contain mix-blend-multiply"
                  />
                ) : (
                  <SquaresFourIcon className="h-5 w-5 text-ink-muted" />
                )}
              </span>
              <span className="line-clamp-2 text-[11px] leading-tight">{group}</span>
            </button>
          );
        })}
      </aside>

      {/* Right Scrollable Subcategories & Featured Products Pane */}
      <section className="no-scrollbar flex-1 overflow-y-auto px-3.5 pt-4 pb-8">
        {selectedGroup === 'ALL' ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="font-display text-base font-bold text-ink">All Categories</h1>
              <Link
                to={`${ROUTES.products}?sort=featured`}
                className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand-600"
              >
                Browse all
                <ArrowRightIcon className="h-3 w-3" weight="bold" />
              </Link>
            </div>

            {groups.map(({ group, items }) => (
              <div key={group} className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    {group}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSelectedGroup(group)}
                    className="cursor-pointer text-[11px] font-semibold text-brand-600"
                  >
                    See more
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-x-2.5 gap-y-4">
                  {items.map((cat) => (
                    <Link
                      key={cat.id}
                      to={ROUTES.category(cat.slug)}
                      className="flex flex-col items-center text-center"
                    >
                      <span className="product-well flex h-16 w-16 items-center justify-center overflow-hidden rounded-full p-2.5">
                        <img
                          src={cat.imageUrl}
                          alt={cat.name}
                          loading="lazy"
                          className="h-full w-full object-contain mix-blend-multiply"
                        />
                      </span>
                      <span className="mt-1.5 line-clamp-2 text-[11px] font-medium leading-tight text-ink">
                        {cat.name}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          activeGroupObj && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="font-display text-base font-bold text-ink">
                    {activeGroupObj.group}
                  </h1>
                  <p className="text-[11px] text-ink-muted">
                    {activeGroupObj.items.length} subcategories
                  </p>
                </div>
                {activeSlug && (
                  <Link
                    to={ROUTES.category(activeSlug)}
                    className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand-600"
                  >
                    View all
                    <ArrowRightIcon className="h-3 w-3" weight="bold" />
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-3 gap-x-2.5 gap-y-4">
                {activeGroupObj.items.map((cat) => (
                  <Link
                    key={cat.id}
                    to={ROUTES.category(cat.slug)}
                    className="flex flex-col items-center text-center"
                  >
                    <span className="product-well flex h-16 w-16 items-center justify-center overflow-hidden rounded-full p-2.5">
                      <img
                        src={cat.imageUrl}
                        alt={cat.name}
                        loading="lazy"
                        className="h-full w-full object-contain mix-blend-multiply"
                      />
                    </span>
                    <span className="mt-1.5 line-clamp-2 text-[11px] font-medium leading-tight text-ink">
                      {cat.name}
                    </span>
                    {cat.productCount !== undefined && cat.productCount > 0 && (
                      <span className="text-[10px] text-ink-muted">{cat.productCount} items</span>
                    )}
                  </Link>
                ))}
              </div>

              {(isFetching || previewProducts.length > 0) && (
                <div className="space-y-3 border-t border-border pt-4">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    Popular in {activeGroupObj.items[0]?.name}
                  </h2>
                  {isFetching ? (
                    <div className="grid grid-cols-2 gap-2.5">
                      {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="product-well h-36 animate-pulse rounded-xl" />
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5">
                      {previewProducts.map((product) => (
                        <Link
                          key={product.id}
                          to={ROUTES.product(product.slug)}
                          className="surface-card flex flex-col overflow-hidden"
                        >
                          <div className="product-well relative aspect-square p-2.5">
                            <img
                              src={product.thumbnail}
                              alt={product.title}
                              loading="lazy"
                              className="h-full w-full object-contain mix-blend-multiply"
                            />
                            <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-0.5 rounded-full bg-surface/95 px-1.5 py-0.5 text-[10px] font-semibold text-ink">
                              {product.rating.toFixed(1)}
                              <StarIcon className="h-2.5 w-2.5 text-amber-500" weight="fill" />
                            </span>
                          </div>
                          <div className="p-2">
                            <p className="line-clamp-2 min-h-[2rem] text-[11px] font-medium leading-tight text-ink">
                              {product.title}
                            </p>
                            <div className="mt-1 flex flex-wrap items-baseline gap-1">
                              <span className="font-mono text-xs font-bold text-ink">
                                {formatMoney(product.basePriceCents)}
                              </span>
                              {product.discountPercent > 0 && (
                                <span className="text-[10px] font-semibold text-brand-700">
                                  {product.discountPercent}% off
                                </span>
                              )}
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        )}
      </section>
    </div>
  );
}
