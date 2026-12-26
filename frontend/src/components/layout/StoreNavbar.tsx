import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  CaretDownIcon,
  HeartIcon,
  PackageIcon,
  ShoppingCartIcon,
  SignOutIcon,
  SquaresFourIcon,
  UserIcon,
} from '@phosphor-icons/react';
import { useAppSelector } from '@/app/hooks';
import { BrandLogo } from '@/components/ui/BrandLogo';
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
import { SearchAutocomplete } from './SearchAutocomplete';

export function StoreNavbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [megaOpen, setMegaOpen] = useState(false);
  const isCategoriesTabRoot = location.pathname === ROUTES.products && !location.search;
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const user = useAppSelector((s) => s.auth.user);
  const token = useAppSelector((s) => s.auth.token);
  const { data: cartRes } = useGetCartQuery(undefined, { skip: !token });
  const { data: wishlistRes } = useGetWishlistQuery(undefined, { skip: !token });
  const { data: categoriesRes } = useGetCategoriesQuery();
  const { data: homeRes } = useGetHomeFeedQuery();
  const [logoutUser] = useLogoutUserMutation();

  const categories = categoriesRes?.data ?? [];
  const groupedCategories = useGroupedCategories(categories);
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
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-md">
      <div className="relative mx-auto max-w-[1400px] px-3 sm:px-6">
        {/* Single compact row — no hamburger menu on mobile */}
        <div className="flex h-12 items-center gap-2.5 sm:h-16 sm:gap-4">
          <Link to={ROUTES.home} aria-label="PocketCart home" className="shrink-0">
            <span className="sm:hidden">
              <BrandLogo iconOnly />
            </span>
            <span className="hidden sm:inline-flex">
              <BrandLogo />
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
                  'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-semibold transition-colors',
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

          {/* Inline single-line search bar on BOTH mobile and desktop */}
          <SearchAutocomplete className="min-w-0 max-w-xl flex-1" />

          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
            {canOpenPortal && (
              <Link
                to={ROUTES.portal}
                className="hidden items-center gap-1.5 whitespace-nowrap rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 ring-1 ring-inset ring-brand-200/70 transition-colors hover:bg-brand-100 md:inline-flex"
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

            {/* Mobile top-right keeps Wishlist heart; Cart lives in bottom nav on mobile */}
            <Link
              to={ROUTES.wishlist}
              aria-label={`Wishlist (${wishlistCount} items)`}
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink sm:h-10 sm:w-10"
            >
              <HeartIcon className="h-5 w-5" weight="regular" />
              {wishlistCount > 0 && (
                <span className="absolute top-0.5 right-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-rose-600 px-1 font-mono text-[10px] font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to={ROUTES.cart}
              aria-label={`Cart (${cartCount} items)`}
              className="relative hidden h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-subtle md:flex"
            >
              <ShoppingCartIcon className="h-5 w-5" weight="regular" />
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-brand-600 px-1 font-mono text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="hidden items-center gap-1 md:flex">
                <Link
                  to={ROUTES.account}
                  aria-label={user.name}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-surface p-1.5 text-sm font-semibold text-ink transition-colors hover:border-border-strong lg:pr-3.5"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-surface-subtle text-ink-secondary">
                    <UserIcon className="h-4 w-4" weight="bold" />
                  </span>
                  <span className="hidden max-w-[84px] truncate lg:inline">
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
                >
                  <SignOutIcon className="h-4.5 w-4.5" weight="bold" />
                </IconButton>
              </div>
            ) : (
              <Link
                to={ROUTES.login}
                className="hidden h-10 items-center whitespace-nowrap rounded-full bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700 md:inline-flex"
              >
                Sign in
              </Link>
            )}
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

      {/* Thin horizontal strip showing ALL categories below the search bar on mobile */}
      {!isCategoriesTabRoot && (
        <nav
          aria-label="All categories"
          className="no-scrollbar flex h-8.5 items-center gap-4 overflow-x-auto border-t border-border/70 bg-canvas/85 px-3 text-xs font-medium text-ink-secondary md:hidden"
        >
          <Link to={ROUTES.products} className="shrink-0 font-semibold text-ink">
            All
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={ROUTES.category(cat.slug)}
              className="shrink-0 whitespace-nowrap transition-colors hover:text-brand-600"
            >
              {cat.name}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
