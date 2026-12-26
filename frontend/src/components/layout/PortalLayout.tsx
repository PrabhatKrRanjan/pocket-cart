import { Link, NavLink, Outlet } from 'react-router-dom';
import { ArrowLeftIcon, ShoppingBagIcon } from '@phosphor-icons/react';
import { useAppSelector } from '@/app/hooks';
import { PORTAL_NAV_ITEMS } from '@/config/navigation';
import { ROUTES } from '@/config/routes';
import { cn } from '@/utils/cn';
import { ScrollToTop } from './ScrollToTop';

export function PortalLayout() {
  const user = useAppSelector((s) => s.auth.user);

  return (
    <div className="min-h-[100dvh] bg-canvas lg:grid lg:grid-cols-[260px_1fr]">
      <ScrollToTop />
      <aside className="flex flex-col border-b border-border bg-surface/90 backdrop-blur-xl lg:min-h-[100dvh] lg:border-r lg:border-b-0">
        <div className="flex h-[72px] items-center justify-between border-b border-border px-5">
          <Link to={ROUTES.portal} className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
              <ShoppingBagIcon className="h-4.5 w-4.5" weight="fill" />
            </span>
            <div>
              <p className="text-sm font-extrabold leading-none text-ink">PocketCart</p>
              <p className="text-[11px] font-medium text-ink-secondary">Seller Portal</p>
            </div>
          </Link>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-1 lg:flex-col" aria-label="Portal navigation">
          {PORTAL_NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-medium transition-all',
                  isActive
                    ? 'bg-brand-50 font-semibold text-brand-700 ring-1 ring-inset ring-brand-200/70'
                    : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink',
                )
              }
            >
              <Icon className="h-4.5 w-4.5" weight="bold" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border p-4">
          <div className="mb-3">
            <p className="truncate text-sm font-semibold text-ink">{user?.name}</p>
            <p className="truncate font-mono text-[11px] uppercase text-brand-700">{user?.role}</p>
          </div>
          <Link
            to={ROUTES.home}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-border-strong px-3 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-subtle"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" weight="bold" />
            Back to storefront
          </Link>
        </div>
      </aside>

      <main className="mx-auto w-full max-w-[1280px] p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
