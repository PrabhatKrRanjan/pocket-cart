import { NavLink, useMatch } from 'react-router-dom';
import {
  HouseIcon,
  ShoppingCartIcon,
  SquaresFourIcon,
  UserIcon,
} from '@phosphor-icons/react';
import { useAppSelector } from '@/app/hooks';
import { ROUTES } from '@/config/routes';
import { useGetCartQuery } from '@/features/cart/cartApi';
import { cn } from '@/utils/cn';

export function MobileBottomNav() {
  const isProductPage = Boolean(useMatch('/products/:slug'));
  const token = useAppSelector((s) => s.auth.token);
  const { data: cartRes } = useGetCartQuery(undefined, { skip: !token });
  const cartCount = cartRes?.data.pricing.itemCount ?? 0;

  // Product detail pages show their dedicated single-line Cart + Buy Now bar instead.
  if (isProductPage) return null;

  const items = [
    { to: ROUTES.home, label: 'Home', icon: HouseIcon, end: true },
    { to: ROUTES.products, label: 'Categories', icon: SquaresFourIcon, end: false },
    { to: token ? ROUTES.account : ROUTES.login, label: 'Account', icon: UserIcon, end: false },
    { to: ROUTES.cart, label: 'Cart', icon: ShoppingCartIcon, end: false, badge: cartCount },
  ] as const;

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <div className="grid h-14 grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;
          const badge = 'badge' in item ? item.badge : 0;
          return (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors',
                  isActive ? 'text-brand-600' : 'text-ink-muted hover:text-ink',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className="relative">
                    <Icon className="h-5 w-5" weight={isActive ? 'fill' : 'regular'} />
                    {badge > 0 && (
                      <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-brand-600 px-1 font-mono text-[9px] font-bold text-white">
                        {badge}
                      </span>
                    )}
                  </span>
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
