import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '@phosphor-icons/react';
import { ROUTES } from '@/config/routes';
import type { ProductCard } from '@/features/catalog/catalogApi';
import { useCurrency } from '@/hooks/useCurrency';
import type { CategoryGroup } from '@/hooks/useGroupedCategories';

export interface MegaMenuPanelProps {
  readonly groups: readonly CategoryGroup[];
  readonly spotlightDeal?: ProductCard;
  readonly onMouseEnter: () => void;
  readonly onMouseLeave: () => void;
  readonly onClose: () => void;
}

export function MegaMenuPanel({
  groups,
  spotlightDeal,
  onMouseEnter,
  onMouseLeave,
  onClose,
}: MegaMenuPanelProps) {
  const { formatMoney } = useCurrency();

  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="absolute inset-x-0 top-full z-50 hidden border-b border-border bg-surface shadow-[0_24px_48px_-24px_rgba(23,23,21,0.18)] lg:block"
    >
      <div className="grid grid-cols-[1fr_270px] gap-8 p-7">
        <div className="grid grid-cols-3 gap-x-8 gap-y-6">
          {groups.map(({ group, items }) => (
            <div key={group} className="space-y-2">
              <h3 className="pb-1.5 text-xs font-bold uppercase tracking-wider text-brand-600">
                {group}
              </h3>
              <ul className="space-y-1">
                {items.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      to={ROUTES.category(cat.slug)}
                      onClick={onClose}
                      className="group flex items-center justify-between rounded-xl px-2 py-1.5 text-sm text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink"
                    >
                      <span className="font-medium group-hover:text-brand-700">{cat.name}</span>
                      {cat.productCount !== undefined && cat.productCount > 0 && (
                        <span className="rounded-full bg-surface-subtle px-2 py-0.5 font-mono text-[10px] font-semibold text-ink-muted group-hover:bg-white">
                          {cat.productCount}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {spotlightDeal && (
          <Link
            to={ROUTES.product(spotlightDeal.slug)}
            onClick={onClose}
            className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-white transition-all hover:border-brand-200 hover:shadow-lg"
          >
            <div className="product-well relative h-44 w-full shrink-0 overflow-hidden p-4">
              <img
                src={spotlightDeal.thumbnail}
                alt={spotlightDeal.title}
                loading="eager"
                className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
              />
              {spotlightDeal.discountPercent > 0 && (
                <span className="absolute top-3 left-3 rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-inset ring-border">
                  {spotlightDeal.discountPercent}% off
                </span>
              )}
            </div>
            <div className="flex flex-1 flex-col p-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600">
                Spotlight Deal
              </span>
              <p className="mt-1 line-clamp-2 text-sm font-bold text-ink">
                {spotlightDeal.title}
              </p>
              <p className="mt-auto pt-3 font-mono text-base font-extrabold text-ink">
                {formatMoney(spotlightDeal.basePriceCents)}
              </p>
              <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brand-600">
                View deal <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" weight="bold" />
              </span>
            </div>
          </Link>
        )}
      </div>
    </div>
  );
}
