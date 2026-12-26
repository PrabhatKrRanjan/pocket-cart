import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon, CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import type { ProductCard as ProductCardModel } from '@/features/catalog/catalogApi';
import { cssVars } from '@/utils/cssVars';
import { ProductCard } from './ProductCard';

export interface ProductRailProps {
  readonly title: string;
  readonly subtitle?: string;
  readonly products: readonly ProductCardModel[];
  readonly viewAllTo?: string;
  readonly viewAllLabel?: string;
}

export function ProductRail({
  title,
  subtitle,
  products,
  viewAllTo,
  viewAllLabel = 'View all',
}: ProductRailProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState({ widthPct: 30, leftPct: 0, scrollable: true });

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    const sync = () => {
      const { scrollLeft, scrollWidth, clientWidth } = node;
      const maxScroll = scrollWidth - clientWidth;
      if (maxScroll <= 4) {
        setThumb({ widthPct: 100, leftPct: 0, scrollable: false });
        return;
      }
      const widthPct = Math.max(18, (clientWidth / scrollWidth) * 100);
      const leftPct = (scrollLeft / maxScroll) * (100 - widthPct);
      setThumb({ widthPct, leftPct, scrollable: true });
    };
    sync();
    node.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      node.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [products.length]);

  const nudge = (direction: -1 | 1) => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollBy({ left: direction * Math.max(300, node.clientWidth * 0.72), behavior: 'smooth' });
  };

  const handleTrackClick = (ev: React.MouseEvent<HTMLDivElement>) => {
    const node = scrollRef.current;
    if (!node || !thumb.scrollable) return;
    const rect = ev.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (ev.clientX - rect.left) / rect.width));
    node.scrollTo({ left: ratio * (node.scrollWidth - node.clientWidth), behavior: 'smooth' });
  };

  if (products.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-[26px]">
            {title}
          </h2>
          {subtitle && <p className="mt-0.5 text-sm text-ink-secondary">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-2">
          {viewAllTo && (
            <Link
              to={viewAllTo}
              className="mr-1 inline-flex items-center gap-1 text-sm font-semibold text-ink-secondary transition-colors hover:text-brand-600"
            >
              {viewAllLabel}
              <ArrowRightIcon className="h-3.5 w-3.5" weight="bold" />
            </Link>
          )}
          <div className="hidden items-center gap-1.5 sm:flex">
            <button
              type="button"
              onClick={() => nudge(-1)}
              aria-label={`Scroll ${title} left`}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-ink shadow-xs transition-all hover:border-brand-300 hover:text-brand-600 active:scale-95"
            >
              <CaretLeftIcon className="h-4 w-4" weight="bold" />
            </button>
            <button
              type="button"
              onClick={() => nudge(1)}
              aria-label={`Scroll ${title} right`}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-ink shadow-xs transition-all hover:border-brand-300 hover:text-brand-600 active:scale-95"
            >
              <CaretRightIcon className="h-4 w-4" weight="bold" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            className="w-[248px] shrink-0 snap-start sm:w-[272px]"
          />
        ))}
      </div>

      {thumb.scrollable && (
        <div
          role="scrollbar"
          aria-label={`${title} scroll progress`}
          aria-orientation="horizontal"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(thumb.leftPct)}
          tabIndex={0}
          onClick={handleTrackClick}
          className="relative h-1.5 w-full cursor-pointer overflow-hidden rounded-full bg-ink/[0.07]"
        >
          <div
            style={cssVars({
              '--thumb-w': `${thumb.widthPct}%`,
              '--thumb-x': `${thumb.leftPct}%`,
            })}
            className="absolute inset-y-0 left-[var(--thumb-x)] w-[var(--thumb-w)] rounded-full bg-brand-600/80 transition-all duration-150 hover:bg-brand-600"
          />
        </div>
      )}
    </section>
  );
}
