import { Link } from 'react-router-dom';
import {
  ArrowRightIcon,
  SealCheckIcon,
  ShieldCheckIcon,
  StarIcon,
  TruckIcon,
} from '@phosphor-icons/react';
import { ProductCard } from '@/components/commerce/ProductCard';
import { ProductRail } from '@/components/commerce/ProductRail';
import { buttonClasses } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { ROUTES } from '@/config/routes';
import { useCurrency } from '@/hooks/useCurrency';
import { getErrorMessage } from '@/utils/error';
import { useGetHomeFeedQuery } from '../catalogApi';

const TILE_WELLS = ['well-blue', 'well-mint', 'well-peach', 'well-slate'] as const;

export default function HomePage() {
  const { formatMoney } = useCurrency();
  const { data, isLoading, error, refetch } = useGetHomeFeedQuery();

  if (isLoading) {
    return (
      <div className="space-y-10">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Skeleton className="h-[380px] rounded-[28px] lg:col-span-8" />
          <div className="grid gap-5 lg:col-span-4">
            <Skeleton className="h-[180px] rounded-[28px]" />
            <Skeleton className="h-[180px] rounded-[28px]" />
          </div>
        </div>
        <div className="flex gap-4 overflow-hidden">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-72 w-64 shrink-0 rounded-3xl" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        message={error ? getErrorMessage(error) : 'Could not load storefront catalog.'}
        onRetry={() => void refetch()}
      />
    );
  }

  const { categories, featured, trendingDeals, suggested, categoryShelves, sellers } = data.data;
  const heroMain =
    featured.find((p) => p.categorySlug === 'laptops') ??
    featured.find((p) => p.categorySlug === 'smartphones') ??
    featured[0];
  const sideDrops = featured
    .filter((p) => p.id !== heroMain?.id)
    .slice(0, 2);
  const sortedSuggested = [...suggested].sort((a, b) => b.rating - a.rating || b.discountPercent - a.discountPercent);
  const editorsSpotlight = sortedSuggested[0];
  const editorsSide = sortedSuggested.slice(1, 5);
  const remainingSuggested = sortedSuggested.slice(5, 10);

  return (
    <div className="space-y-14 pb-10">
      {/* 65 / 35 Asymmetrical Double-Bezel Ceramic Hero Bento */}
      <section className="animate-fade-up grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="ceramic-tray lg:col-span-8">
          <div className="ceramic-core relative grid h-full grid-cols-1 items-center overflow-hidden sm:grid-cols-12">
            <div className="relative z-10 space-y-5 p-7 sm:col-span-7 sm:p-9 lg:p-11">
              <h1 className="font-display text-[34px] font-extrabold leading-[1.06] tracking-tight text-ink sm:text-[40px] lg:text-[44px] xl:text-[46px]">
                Everything you love, tracked live.
              </h1>
              <p className="max-w-md text-base leading-relaxed text-ink-secondary">
                Live multi-seller pricing and instant order tracking across curated tech and lifestyle.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={ROUTES.products}
                  className={buttonClasses({
                    variant: 'primary',
                    size: 'lg',
                    className: 'group pr-2 pl-6',
                  })}
                >
                  <span>Explore Catalog</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-ink transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:scale-105">
                    <ArrowRightIcon className="h-4 w-4" weight="bold" />
                  </span>
                </Link>
                <Link
                  to={ROUTES.orders}
                  className={buttonClasses({ variant: 'outline', size: 'lg' })}
                >
                  Track Orders
                </Link>
              </div>
            </div>

            {heroMain && (
              <Link
                to={ROUTES.product(heroMain.slug)}
                className="group relative flex min-h-[260px] items-center justify-center overflow-hidden bg-gradient-to-br from-[#eef4ff] via-[#e7f0ff] to-[#dceaff] p-5 sm:col-span-5 sm:h-full sm:min-h-[340px] sm:rounded-l-[48%] lg:p-6"
              >
                <img
                  src={heroMain.thumbnail}
                  alt={heroMain.title}
                  loading="eager"
                  className="max-h-[240px] w-full object-contain mix-blend-multiply drop-shadow-[0_24px_28px_rgba(16,24,40,0.16)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 sm:max-h-[280px] lg:max-h-[300px]"
                />
              </Link>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
          {sideDrops.map((item, idx) => (
            <Link
              key={item.id}
              to={ROUTES.product(item.slug)}
              className="ceramic-tray group block"
            >
              <div
                className={`ceramic-core flex h-full min-h-[168px] items-center justify-between gap-4 overflow-hidden px-6 py-5 ${
                  idx === 0 ? 'well-mint' : 'well-blue'
                }`}
              >
                <div className="min-w-0 space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                    {item.brand}
                  </p>
                  <p className="line-clamp-2 font-display text-lg font-bold leading-snug text-ink">
                    {item.title}
                  </p>
                  <p className="font-mono text-base font-extrabold text-brand-600 tabular-nums">
                    {formatMoney(item.basePriceCents)}
                  </p>
                </div>
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className="h-28 w-28 shrink-0 object-contain mix-blend-multiply transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110 sm:h-32 sm:w-32"
                />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Ceramic Category Tiles Row */}
      <section className="relative space-y-4">
        <div className="pocket-scrollbar flex gap-3.5 overflow-x-auto pb-3 pr-10">
          {categories.map((cat, idx) => (
            <Link
              key={cat.id}
              to={ROUTES.category(cat.slug)}
              title={cat.name}
              className="ceramic-card ceramic-card-hover group flex w-[152px] shrink-0 flex-col items-center p-4 text-center sm:w-[164px]"
            >
              <div
                className={`flex h-20 w-20 items-center justify-center overflow-hidden rounded-full p-2.5 ${
                  TILE_WELLS[idx % TILE_WELLS.length]
                }`}
              >
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  loading="lazy"
                  className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <p className="mt-3 line-clamp-2 min-h-[2.25rem] text-[13px] font-bold leading-tight text-ink">
                {cat.name}
              </p>
            </Link>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-canvas via-canvas/75 to-transparent" />
      </section>

      {/* Main Horizontal Product Rail */}
      <ProductRail
        title="Trending Now"
        subtitle="Swipe or scroll to compare our highest-discount verified offers."
        products={trendingDeals}
        viewAllTo={`${ROUTES.products}?sort=discount`}
        viewAllLabel="View all"
      />

      {/* Asymmetrical Editor's Picks Bento (breaks rail repetition) */}
      {editorsSpotlight && editorsSide.length > 0 && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-[26px]">
                Curated Picks
              </h2>
              <p className="mt-0.5 text-sm text-ink-secondary">
                Top-rated essentials across tech, style, and everyday living.
              </p>
            </div>
            <Link
              to={`${ROUTES.products}?sort=rating`}
              className="inline-flex items-center gap-1 text-sm font-semibold text-ink-secondary transition-colors hover:text-brand-600"
            >
              Top rated
              <ArrowRightIcon className="h-3.5 w-3.5" weight="bold" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Link
              to={ROUTES.product(editorsSpotlight.slug)}
              className="ceramic-tray group lg:col-span-5"
            >
              <div className="ceramic-core flex h-full flex-col overflow-hidden p-4">
                <div className="well-blue relative flex min-h-[260px] flex-1 items-center justify-center rounded-2xl p-6">
                  <img
                    src={editorsSpotlight.thumbnail}
                    alt={editorsSpotlight.title}
                    className="h-60 w-full max-w-[320px] object-contain mix-blend-multiply transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 sm:h-72"
                  />
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-ink shadow-xs">
                    {editorsSpotlight.rating.toFixed(1)}
                    <StarIcon className="h-3.5 w-3.5 text-amber-500" weight="fill" />
                  </span>
                </div>
                <div className="space-y-1.5 px-2 pt-4 pb-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                    {editorsSpotlight.brand}
                  </p>
                  <h3 className="font-display text-2xl font-bold text-ink">
                    {editorsSpotlight.title}
                  </h3>
                  <div className="flex items-center justify-between pt-2">
                    <span className="font-mono text-xl font-extrabold text-ink">
                      {formatMoney(editorsSpotlight.basePriceCents)}
                    </span>
                    <span className={buttonClasses({ variant: 'primary', size: 'sm' })}>
                      View details
                    </span>
                  </div>
                </div>
              </div>
            </Link>

            <div className="grid grid-cols-2 gap-4 lg:col-span-7">
              {editorsSide.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Remaining Suggested Grid */}
      {remainingSuggested.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-[26px]">
            More Suggestions
          </h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {remainingSuggested.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Category-Wise Sections (alternating grid + rails for visual rhythm) */}
      <div className="space-y-14">
        {categoryShelves.slice(0, 6).map(({ category, products }, idx) =>
          idx % 2 === 1 ? (
            <section key={category.id} className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-[26px]">
                    {category.name}
                  </h2>
                  <p className="mt-0.5 text-sm text-ink-secondary">{category.description}</p>
                </div>
                <Link
                  to={ROUTES.category(category.slug)}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-ink-secondary transition-colors hover:text-brand-600"
                >
                  Explore {category.name}
                  <ArrowRightIcon className="h-3.5 w-3.5" weight="bold" />
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {products.slice(0, 4).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          ) : (
            <ProductRail
              key={category.id}
              title={category.name}
              subtitle={category.description}
              products={products}
              viewAllTo={ROUTES.category(category.slug)}
              viewAllLabel={`Explore ${category.name}`}
            />
          ),
        )}
      </div>

      {/* Verified Marketplace Sellers */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-[26px]">
            Verified Sellers
          </h2>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Transparent ratings, dispatch cities, and return policies on every product page.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {sellers.slice(0, 5).map((seller) => (
            <Card key={seller.id} className="ceramic-card-hover space-y-2.5 p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-ink">{seller.name}</span>
                {seller.verified && (
                  <SealCheckIcon className="h-4.5 w-4.5 shrink-0 text-emerald-600" weight="fill" />
                )}
              </div>
              <p className="line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                {seller.tagline}
              </p>
              <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs">
                <span className="inline-flex items-center gap-1 font-mono font-bold text-ink">
                  <StarIcon className="h-3.5 w-3.5 text-amber-500" weight="fill" />
                  {seller.rating.toFixed(1)}
                </span>
                <span className="text-ink-muted">{seller.dispatchCity}</span>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Store Guarantees */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="flex items-start gap-4 p-6">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <TruckIcon className="h-6 w-6" weight="duotone" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-ink">Live Checkpoint Tracking</h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
              Follow every stage from seller confirmation through doorstep delivery.
            </p>
          </div>
        </Card>
        <Card className="flex items-start gap-4 p-6">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <ShieldCheckIcon className="h-6 w-6" weight="duotone" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-ink">Protected Multi-Seller Offers</h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
              Compare prices, warranties, and return windows across verified merchants.
            </p>
          </div>
        </Card>
        <Card className="flex items-start gap-4 p-6">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
            <StarIcon className="h-6 w-6" weight="duotone" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-ink">Authentic Reviews & Chat</h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
              Verified-purchase ratings paired with real-time seller Q&A on every item.
            </p>
          </div>
        </Card>
      </section>
    </div>
  );
}
