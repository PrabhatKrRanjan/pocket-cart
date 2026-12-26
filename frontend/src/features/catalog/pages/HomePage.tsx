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

export default function HomePage() {
  const { formatMoney } = useCurrency();
  const { data, isLoading, error, refetch } = useGetHomeFeedQuery();

  if (isLoading) {
    return (
      <div className="space-y-10">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Skeleton className="h-[340px] rounded-2xl lg:col-span-8" />
          <div className="grid gap-4 lg:col-span-4">
            <Skeleton className="h-[162px] rounded-2xl" />
            <Skeleton className="h-[162px] rounded-2xl" />
          </div>
        </div>
        <div className="flex gap-4 overflow-hidden">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-72 w-60 shrink-0 rounded-2xl" />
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
  const sideDrops = featured.filter((p) => p.id !== heroMain?.id).slice(0, 2);
  const sortedSuggested = [...suggested].sort((a, b) => b.rating - a.rating || b.discountPercent - a.discountPercent);
  const editorsSpotlight = sortedSuggested[0];
  const editorsSide = sortedSuggested.slice(1, 5);
  const remainingSuggested = sortedSuggested.slice(5, 10);

  return (
    <div className="space-y-12 pb-8 sm:space-y-14">
      {/* Quiet Editorial Hero Bento */}
      <section className="animate-fade-up grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="surface-card grid grid-cols-1 items-center overflow-hidden sm:grid-cols-12 lg:col-span-8">
          <div className="space-y-4 p-6 sm:col-span-7 sm:p-10">
            <h1 className="font-display text-3xl font-bold leading-[1.08] tracking-tight text-ink sm:text-[40px] lg:text-[44px]">
              Everything you love, tracked live.
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-ink-secondary sm:text-base">
              Transparent multi-seller pricing and real-time order tracking across curated tech and everyday essentials.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link to={ROUTES.products} className={buttonClasses({ variant: 'primary', size: 'lg' })}>
                Explore Catalog
                <ArrowRightIcon className="h-4 w-4" weight="bold" />
              </Link>
              <Link to={ROUTES.orders} className={buttonClasses({ variant: 'outline', size: 'lg' })}>
                Track Orders
              </Link>
            </div>
          </div>

          {heroMain && (
            <Link
              to={ROUTES.product(heroMain.slug)}
              className="product-well group flex min-h-[220px] items-center justify-center p-6 sm:col-span-5 sm:h-full sm:min-h-[340px]"
            >
              <img
                src={heroMain.thumbnail}
                alt={heroMain.title}
                loading="eager"
                className="max-h-[220px] w-full object-contain mix-blend-multiply transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 sm:max-h-[280px]"
              />
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
          {sideDrops.map((item) => (
            <Link
              key={item.id}
              to={ROUTES.product(item.slug)}
              className="surface-card surface-card-hover group flex h-full min-h-[144px] items-center justify-between gap-4 overflow-hidden px-5 py-4"
            >
              <div className="min-w-0 space-y-1">
                <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                  {item.brand}
                </p>
                <p className="line-clamp-2 font-display text-base font-bold leading-snug text-ink sm:text-lg">
                  {item.title}
                </p>
                <p className="font-mono text-sm font-bold text-ink tabular-nums sm:text-base">
                  {formatMoney(item.basePriceCents)}
                </p>
              </div>
              <div className="product-well flex h-24 w-24 shrink-0 items-center justify-center rounded-xl p-2 sm:h-28 sm:w-28">
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Clean Uniform Category Tiles (desktop/tablet; mobile already has thin strip in header) */}
      <section className="relative hidden md:block">
        <div className="pocket-scrollbar flex gap-3 overflow-x-auto pb-2.5 pr-10">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={ROUTES.category(cat.slug)}
              title={cat.name}
              className="surface-card surface-card-hover group flex w-[144px] shrink-0 flex-col items-center p-3.5 text-center"
            >
              <div className="product-well flex h-18 w-18 items-center justify-center overflow-hidden rounded-full p-2.5">
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  loading="lazy"
                  className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <p className="mt-2.5 line-clamp-2 min-h-[2.2rem] text-xs font-semibold leading-tight text-ink">
                {cat.name}
              </p>
            </Link>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-canvas to-transparent" />
      </section>

      {/* Main Horizontal Product Rail */}
      <ProductRail
        title="Trending Now"
        subtitle="Compare our most-discounted verified offers."
        products={trendingDeals}
        viewAllTo={`${ROUTES.products}?sort=discount`}
        viewAllLabel="View all"
      />

      {/* Curated Picks */}
      {editorsSpotlight && editorsSide.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                Curated Picks
              </h2>
              <p className="mt-0.5 text-sm text-ink-secondary">
                Highest-rated essentials across tech, style, and everyday living.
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

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Link
              to={ROUTES.product(editorsSpotlight.slug)}
              className="surface-card surface-card-hover group flex flex-col overflow-hidden p-4 lg:col-span-5"
            >
              <div className="product-well relative flex min-h-[240px] flex-1 items-center justify-center rounded-xl p-6">
                <img
                  src={editorsSpotlight.thumbnail}
                  alt={editorsSpotlight.title}
                  className="h-56 w-full max-w-[300px] object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105 sm:h-68"
                />
                <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-ink ring-1 ring-inset ring-border">
                  {editorsSpotlight.rating.toFixed(1)}
                  <StarIcon className="h-3.5 w-3.5 text-amber-500" weight="fill" />
                </span>
              </div>
              <div className="space-y-1.5 pt-4">
                <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                  {editorsSpotlight.brand}
                </p>
                <h3 className="font-display text-xl font-bold text-ink sm:text-2xl">
                  {editorsSpotlight.title}
                </h3>
                <div className="flex items-center justify-between pt-2">
                  <span className="font-mono text-lg font-bold text-ink">
                    {formatMoney(editorsSpotlight.basePriceCents)}
                  </span>
                  <span className={buttonClasses({ variant: 'outline', size: 'sm' })}>
                    View details
                  </span>
                </div>
              </div>
            </Link>

            <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:col-span-7">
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
          <h2 className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
            More Suggestions
          </h2>
          <div className="grid grid-cols-2 gap-3.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
            {remainingSuggested.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Category-Wise Sections */}
      <div className="space-y-12 sm:space-y-14">
        {categoryShelves.slice(0, 6).map(({ category, products }, idx) =>
          idx % 2 === 1 ? (
            <section key={category.id} className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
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
              <div className="grid grid-cols-2 gap-3.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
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
          <h2 className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Verified Sellers
          </h2>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Transparent ratings, dispatch cities, and return policies on every product.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-5">
          {sellers.slice(0, 5).map((seller) => (
            <Card key={seller.id} className="surface-card-hover space-y-2.5 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink">{seller.name}</span>
                {seller.verified && (
                  <SealCheckIcon className="h-4 w-4 shrink-0 text-brand-600" weight="fill" />
                )}
              </div>
              <p className="line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                {seller.tagline}
              </p>
              <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs">
                <span className="inline-flex items-center gap-1 font-mono font-semibold text-ink">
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
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 sm:gap-4">
        <Card className="flex items-start gap-3.5 p-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-subtle text-ink">
            <TruckIcon className="h-5 w-5" weight="duotone" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-ink">Live Checkpoint Tracking</h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
              Follow every stage from seller confirmation through doorstep delivery.
            </p>
          </div>
        </Card>
        <Card className="flex items-start gap-3.5 p-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-subtle text-ink">
            <ShieldCheckIcon className="h-5 w-5" weight="duotone" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-ink">Protected Multi-Seller Offers</h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
              Compare prices, warranties, and return windows across verified merchants.
            </p>
          </div>
        </Card>
        <Card className="flex items-start gap-3.5 p-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-subtle text-ink">
            <StarIcon className="h-5 w-5" weight="duotone" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-ink">Authentic Reviews & Chat</h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
              Verified-purchase ratings paired with real-time seller Q&A on every item.
            </p>
          </div>
        </Card>
      </section>
    </div>
  );
}
