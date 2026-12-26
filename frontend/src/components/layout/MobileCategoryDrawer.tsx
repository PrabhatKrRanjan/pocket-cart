import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { CaretDownIcon, XIcon } from '@phosphor-icons/react';
import { IconButton } from '@/components/ui/IconButton';
import { ROUTES } from '@/config/routes';
import type { CategoryGroup } from '@/hooks/useGroupedCategories';
import { cn } from '@/utils/cn';

export interface MobileCategoryDrawerProps {
  readonly open: boolean;
  readonly groups: readonly CategoryGroup[];
  readonly isAuthenticated: boolean;
  readonly canOpenPortal: boolean;
  readonly onClose: () => void;
}

export function MobileCategoryDrawer({
  open,
  groups,
  isAuthenticated,
  canOpenPortal,
  onClose,
}: MobileCategoryDrawerProps) {
  const [expandedGroup, setExpandedGroup] = useState<string | null>('Electronics');

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex bg-ink/55 backdrop-blur-xs lg:hidden"
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-[86vw] max-w-sm flex-col bg-surface shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-4 py-4">
          <span className="text-base font-extrabold text-ink">
            Pocket<span className="text-brand-600">Cart</span> Menu
          </span>
          <IconButton aria-label="Close menu" tone="ghost" size="md" onClick={onClose}>
            <XIcon className="h-5 w-5" weight="bold" />
          </IconButton>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="mb-4 flex flex-col gap-1 border-b border-border pb-4 text-sm font-semibold">
            <Link to={ROUTES.products} onClick={onClose} className="rounded-lg px-2 py-2 hover:bg-surface-subtle">
              All Products
            </Link>
            {isAuthenticated && (
              <Link to={ROUTES.orders} onClick={onClose} className="rounded-lg px-2 py-2 hover:bg-surface-subtle">
                Orders & Tracking
              </Link>
            )}
            {canOpenPortal && (
              <Link to={ROUTES.portal} onClick={onClose} className="rounded-lg bg-brand-50 px-2 py-2 text-brand-700">
                Seller & Admin Portal
              </Link>
            )}
          </div>

          <div className="space-y-2">
            {groups.map(({ group, items }) => {
              const isOpen = expandedGroup === group;
              return (
                <div key={group} className="rounded-xl border border-border">
                  <button
                    type="button"
                    onClick={() => setExpandedGroup(isOpen ? null : group)}
                    className="flex w-full cursor-pointer items-center justify-between px-3.5 py-2.5 text-sm font-bold text-ink"
                  >
                    <span>{group}</span>
                    <CaretDownIcon
                      className={cn('h-4 w-4 transition-transform', isOpen && 'rotate-180')}
                      weight="bold"
                    />
                  </button>
                  {isOpen && (
                    <ul className="space-y-1 border-t border-border px-2 py-2">
                      {items.map((cat) => (
                        <li key={cat.id}>
                          <Link
                            to={ROUTES.category(cat.slug)}
                            onClick={onClose}
                            className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm text-ink-secondary hover:bg-surface-subtle hover:text-ink"
                          >
                            <span>{cat.name}</span>
                            {cat.productCount !== undefined && (
                              <span className="font-mono text-xs text-ink-muted">
                                {cat.productCount}
                              </span>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
