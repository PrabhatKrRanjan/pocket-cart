import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CaretDownIcon,
  HeartIcon,
  ListIcon,
  PackageIcon,
  ShoppingBagIcon,
  SignOutIcon,
  SquaresFourIcon,
  StorefrontIcon,
  UserIcon,
} from '@phosphor-icons/react';
import { useAppSelector } from '@/app/hooks';
import { IconButton } from '@/components/ui/IconButton';
import { STORE_QUICK_LINKS } from '@/config/navigation';
import { ROUTES } from '@/config/routes';
import { useLogoutUserMutation } from '@/features/auth/authApi';
import { useGetCartQuery } from '@/features/cart/cartApi';
import { useGetCategoriesQuery, useGetHomeFeedQuery } from '@/features/catalog/catalogApi';
import { useGetWishlistQuery } from '@/features/wishlist/wishlistApi';
import { useGroupedCategories } from '@/hooks/useGroupedCategories';
import { cn } from '@/utils/cn';
import { MegaMenuPanel } from './MegaMenuPanel';
import { MobileCategoryDrawer } from './MobileCategoryDrawer';
import { SearchAutocomplete } from './SearchAutocomplete';

export function StoreNavbar() {
  const navigate = useNavigate();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const user = useAppSelector((s) => s.auth.user);
  const token = useAppSelector((s) => s.auth.token);
  const { data: cartRes } = useGetCartQuery(undefined, { skip: !token });
  const { data: wishlistRes } = useGetWishlistQuery(undefined, { skip: !token });
  const { data: categoriesRes } = useGetCategoriesQuery();
  const { data: homeRes } = useGetHomeFeedQuery();
  const [logoutUser] = useLogoutUserMutation();

  const groupedCategories = useGroupedCategories(categoriesRes?.data);
  const cartCount = cartRes?.data.pricing.itemCount ?? 0;
  const wishlistCount = wishlistRes?.data.items.length ?? 0;
  const canOpenPortal = user?.role === 'SELLER' || user?.role === 'ADMIN';
  const spotlightDeal =
    homeRes?.data.featured.find((p) => p.categorySlug === 'mens-shoes' || p.categorySlug === 'smartphones') ??
    homeRes?.data.featured[0] ??
    homeRes?.data.trendingDeals[0];

  const scheduleOpen = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (!megaOpen) openTimerRef.current = window.setTimeout(() => setMegaOpen(true), 120);
  };

  const scheduleClose = () => {
    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    closeTimerRef.current = window.setTimeout(() => setMegaOpen(false), 180);
  };

  const closeNow = () => {
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    setMegaOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
      <div className="relative mx-auto max-w-[1400px]">
        <div className="ceramic-pill-nav rounded-3xl px-3 py-2.5 sm:rounded-full sm:px-4 sm:py-2">
          <div className="flex h-11 items-center gap-2 sm:gap-3.5">
            <IconButton
              aria-label="Open category menu"
              tone="ghost"
              round
              size="md"
              onClick={() => setMobileOpen(true)}
              className="text-ink lg:hidden"
            >
              <ListIcon className="h-5 w-5" weight="bold" />
            </IconButton>

            <Link to={ROUTES.home} className="flex shrink-0 items-center gap-2.5 pl-0.5 sm:pl-1.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-[0_6px_16px_-6px_rgba(0,102,255,0.6)]">
                <ShoppingBagIcon className="h-5 w-5" weight="fill" />
              </span>
              <span className="hidden font-display text-lg font-extrabold tracking-tight text-ink sm:inline">
                Pocket<span className="text-brand-600">Cart</span>
              </span>
            </Link>

            <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary categories">
              <div onMouseEnter={scheduleOpen} onMouseLeave={scheduleClose}>
                <Link
                  to={ROUTES.products}
                  onClick={closeNow}
                  aria-haspopup="true"
                  aria-expanded={megaOpen}
                  className={cn(
                    'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-semibold transition-all',
                    megaOpen
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-ink hover:bg-surface-subtle hover:text-brand-700',
                  )}
                >
                  All Products
                  <CaretDownIcon
                    className={cn('h-3.5 w-3.5 transition-transform duration-200', megaOpen && 'rotate-180')}
                    weight="bold"
                  />
                </Link>
              </div>
              {STORE_QUICK_LINKS.map((item) => (
                <Link
                  key={item.slug}
                  to={ROUTES.category(item.slug)}
                  className="hidden whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink 2xl:inline-flex"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <SearchAutocomplete className="hidden max-w-xl sm:block" />

            <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
              {canOpenPortal && (
                <Link
                  to={ROUTES.portal}
                  className="hidden items-center gap-1.5 whitespace-nowrap rounded-full bg-brand-50 px-3.5 py-2 text-xs font-semibold text-brand-700 ring-1 ring-inset ring-brand-200/70 transition-colors hover:bg-brand-100 md:inline-flex"
                >
                  <SquaresFourIcon className="h-3.5 w-3.5" weight="bold" />
                  Portal
                </Link>
              )}

              {token && (
                <Link
                  to={ROUTES.orders}
                  title="Orders & Tracking"
                  className="hidden items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink xl:inline-flex"
                >
                  <PackageIcon className="h-4.5 w-4.5" weight="regular" />
                  <span>Orders</span>
                </Link>
              )}

              <Link
                to={ROUTES.wishlist}
                aria-label={`Wishlist (${wishlistCount} items)`}
                className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink"
              >
                <HeartIcon className="h-5 w-5" weight="regular" />
                {wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 flex h-4.5 min-w-[1.125rem] items-center justify-center rounded-full bg-rose-600 px-1 font-mono text-[10px] font-bold text-white shadow-xs">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <Link
                to={ROUTES.cart}
                aria-label={`Cart (${cartCount} items)`}
                className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink"
              >
                <ShoppingBagIcon className="h-5 w-5" weight="regular" />
                {cartCount > 0 && (
                  <span className="absolute top-1 right-1 flex h-4.5 min-w-[1.125rem] items-center justify-center rounded-full bg-brand-600 px-1 font-mono text-[10px] font-bold text-white shadow-xs">
                    {cartCount}
                  </span>
                )}
              </Link>

              {user ? (
                <div className="flex items-center gap-1">
                  <Link
                    to={ROUTES.account}
                    aria-label={user.name}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-surface-subtle/90 p-1.5 text-sm font-semibold text-ink ring-1 ring-inset ring-border transition-colors hover:bg-brand-50 hover:text-brand-700 md:pr-3.5"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-brand-600 shadow-xs">
                      <UserIcon className="h-4 w-4" weight="bold" />
                    </span>
                    <span className="hidden max-w-[84px] truncate md:inline">
                      {user.name.split(' ')[0]}
                    </span>
                  </Link>
                  <IconButton
                    aria-label="Sign out"
                    title="Sign out"
                    tone="ghostDanger"
                    round
                    size="md"
                    onClick={() => void logoutUser().then(() => navigate(ROUTES.home))}
                    className="hidden sm:flex"
                  >
                    <SignOutIcon className="h-4.5 w-4.5" weight="bold" />
                  </IconButton>
                </div>
              ) : (
                <Link
                  to={ROUTES.login}
                  className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full bg-ink px-4 text-sm font-semibold text-white transition-all hover:bg-brand-600 active:scale-[0.97]"
                >
                  <StorefrontIcon className="hidden h-4 w-4 sm:block" weight="bold" />
                  Sign in
                </Link>
              )}
            </div>
          </div>

          <div className="mt-2 sm:hidden">
            <SearchAutocomplete />
          </div>
        </div>

        {megaOpen && (
          <MegaMenuPanel
            groups={groupedCategories}
            spotlightDeal={spotlightDeal}
            onMouseEnter={scheduleOpen}
            onMouseLeave={scheduleClose}
            onClose={closeNow}
          />
        )}
      </div>

      <MobileCategoryDrawer
        open={mobileOpen}
        groups={groupedCategories}
        isAuthenticated={Boolean(token)}
        canOpenPortal={canOpenPortal}
        onClose={() => setMobileOpen(false)}
      />
    </header>
  );
}
