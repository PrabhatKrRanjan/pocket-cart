import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRightIcon, CircleNotchIcon, MagnifyingGlassIcon, TagIcon, XIcon } from '@phosphor-icons/react';
import { ROUTES } from '@/config/routes';
import { useGetSearchSuggestionsQuery } from '@/features/catalog/catalogApi';
import { useCurrency } from '@/hooks/useCurrency';
import { useDebounce } from '@/hooks/useDebounce';
import { cn } from '@/utils/cn';

export interface SearchAutocompleteProps {
  readonly className?: string;
}

export function SearchAutocomplete({ className }: SearchAutocompleteProps) {
  const navigate = useNavigate();
  const { formatMoney } = useCurrency();
  const containerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const debouncedQuery = useDebounce(query.trim(), 300);
  const shouldFetch = open && debouncedQuery.length >= 1;
  const { data, isFetching } = useGetSearchSuggestionsQuery(debouncedQuery, {
    skip: !shouldFetch,
  });

  const products = data?.data.products ?? [];
  const categories = data?.data.categories ?? [];
  const brands = data?.data.brands ?? [];

  useEffect(() => {
    setActiveIndex(-1);
  }, [debouncedQuery]);

  useEffect(() => {
    const onPointerDown = (ev: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(ev.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  const submitSearch = (term: string) => {
    const clean = term.trim();
    setOpen(false);
    navigate(clean ? `${ROUTES.products}?q=${encodeURIComponent(clean)}` : ROUTES.products);
  };

  const handleSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    if (activeIndex >= 0 && products[activeIndex]) {
      setOpen(false);
      navigate(ROUTES.product(products[activeIndex].slug));
      return;
    }
    submitSearch(query);
  };

  const handleKeyDown = (ev: KeyboardEvent<HTMLInputElement>) => {
    if (ev.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (!open || products.length === 0) return;
    if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      setActiveIndex((prev) => (prev + 1) % products.length);
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? products.length - 1 : prev - 1));
    }
  };

  return (
    <div ref={containerRef} className={cn('relative flex-1', className)}>
      <form onSubmit={handleSubmit} role="search" className="relative">
        <MagnifyingGlassIcon
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
          weight="bold"
        />
        <input
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(ev) => {
            setQuery(ev.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search phones, shoes, watches..."
          aria-label="Search products"
          aria-expanded={open && shouldFetch}
          aria-autocomplete="list"
          className="pocket-search h-10 w-full rounded-full border border-transparent bg-surface-subtle/85 pr-10 pl-10 text-sm text-ink transition-all placeholder:text-ink-muted focus:border-brand-300 focus:bg-surface focus:ring-4 focus:ring-brand-50 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQuery('');
              setActiveIndex(-1);
            }}
            className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-ink-muted hover:bg-border hover:text-ink"
          >
            {isFetching ? (
              <CircleNotchIcon className="h-3.5 w-3.5 animate-spin text-brand-600" weight="bold" />
            ) : (
              <XIcon className="h-3.5 w-3.5" weight="bold" />
            )}
          </button>
        )}
      </form>

      {open && query.trim().length > 0 && (
        <div
          role="listbox"
          className="absolute top-[calc(100%+8px)] left-0 z-50 w-full min-w-0 overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-[0_24px_60px_-20px_rgba(14,17,22,0.28)] sm:min-w-[420px]"
        >
          {isFetching && products.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-ink-secondary">
              <CircleNotchIcon className="h-4 w-4 animate-spin text-brand-600" weight="bold" />
              Searching catalog...
            </div>
          ) : products.length === 0 && categories.length === 0 ? (
            <div className="px-4 py-7 text-center text-sm text-ink-secondary">
              No matches found for <strong className="text-ink">&ldquo;{debouncedQuery || query}&rdquo;</strong>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {(categories.length > 0 || brands.length > 0) && (
                <div className="flex flex-wrap items-center gap-1.5 bg-surface-subtle/50 px-3.5 py-2.5">
                  {categories.map((cat) => (
                    <Link
                      key={cat.slug}
                      to={ROUTES.category(cat.slug)}
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-brand-700 ring-1 ring-inset ring-brand-200 hover:bg-brand-50"
                    >
                      <TagIcon className="h-3 w-3" weight="fill" />
                      {cat.name}
                      <span className="font-mono text-[10px] text-ink-muted">({cat.count})</span>
                    </Link>
                  ))}
                  {brands.map((brand) => (
                    <button
                      key={brand}
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        navigate(`${ROUTES.products}?brand=${encodeURIComponent(brand)}`);
                      }}
                      className="cursor-pointer rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-ink-secondary ring-1 ring-inset ring-border hover:border-brand-600 hover:text-ink"
                    >
                      {brand}
                    </button>
                  ))}
                </div>
              )}

              <ul className="max-h-[340px] divide-y divide-border/70 overflow-y-auto">
                {products.map((product, idx) => (
                  <li key={product.id}>
                    <Link
                      to={ROUTES.product(product.slug)}
                      onClick={() => setOpen(false)}
                      className={cn(
                        'flex items-center gap-3 px-3.5 py-2.5 transition-colors',
                        idx === activeIndex ? 'bg-brand-50' : 'hover:bg-surface-subtle',
                      )}
                    >
                      <img
                        src={product.thumbnail}
                        alt={product.title}
                        className="h-11 w-11 shrink-0 rounded-lg border border-border bg-surface-subtle object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">{product.title}</p>
                        <p className="truncate text-[11px] text-ink-secondary">
                          {product.brand} • {product.categoryName}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-mono text-sm font-bold text-ink tabular-nums">
                          {formatMoney(product.basePriceCents)}
                        </p>
                        {product.discountPercent > 0 && (
                          <p className="text-[10px] font-bold text-emerald-700">
                            {product.discountPercent}% off
                          </p>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => submitSearch(query)}
                className="flex w-full cursor-pointer items-center justify-between bg-surface-subtle/60 px-4 py-2.5 text-xs font-bold text-brand-700 transition-colors hover:bg-brand-50"
              >
                <span>View all results for &ldquo;{query.trim()}&rdquo;</span>
                <ArrowRightIcon className="h-3.5 w-3.5" weight="bold" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
