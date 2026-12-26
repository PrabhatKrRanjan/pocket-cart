import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ProductRail } from '@/components/commerce/ProductRail';
import { Card } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { ROUTES } from '@/config/routes';
import { useGetCartQuery } from '@/features/cart/cartApi';
import { useGetWishlistQuery } from '@/features/wishlist/wishlistApi';
import { useCommerceActions } from '@/hooks/useCommerceActions';
import { useCurrency } from '@/hooks/useCurrency';
import { getErrorMessage } from '@/utils/error';
import { useGetProductDetailQuery, useGetRecommendationsQuery } from '../catalogApi';
import { BottomSummarySlider } from '../components/BottomSummarySlider';
import { ProductBuyBox } from '../components/ProductBuyBox';
import { ProductChatPanel } from '../components/ProductChatPanel';
import { ProductDetailsTabs, type DetailTab } from '../components/ProductDetailsTabs';
import { ProductGallery } from '../components/ProductGallery';
import { ProductReviews } from '../components/ProductReviews';

export default function ProductDetailPage() {
  const { slug = '' } = useParams();
  const location = useLocation();
  const { formatMoney } = useCurrency();
  const { token, toggleWishlist, addToCart, buyNow, isAddingToCart } = useCommerceActions();

  const { data, isLoading, error, refetch } = useGetProductDetailQuery(slug);
  const product = data?.data;
  const { data: recRes } = useGetRecommendationsQuery(product?.id ?? '', { skip: !product?.id });
  const { data: wishlistRes } = useGetWishlistQuery(undefined, { skip: !token });
  const { data: cartRes } = useGetCartQuery(undefined, { skip: !token });

  const [selectedSellerId, setSelectedSellerId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<DetailTab>('details');

  useEffect(() => {
    if (product?.sellerOffers[0]) {
      setSelectedSellerId(product.sellerOffers[0].sellerId);
      setQuantity(1);
      setActiveTab('details');
    }
  }, [product?.id, product?.sellerOffers]);

  useEffect(() => {
    if (location.hash === '#chat' && product) {
      document.getElementById('chat')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.hash, product]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <Skeleton className="aspect-square w-full rounded-2xl" />
        <div className="space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <ErrorState
        message={error ? getErrorMessage(error) : 'Product not found.'}
        onRetry={() => void refetch()}
      />
    );
  }

  const activeOffer =
    product.sellerOffers.find((o) => o.sellerId === selectedSellerId) ?? product.sellerOffers[0];
  const isWishlisted = wishlistRes?.data.productIds.includes(product.id) ?? false;
  const isInCart = cartRes?.data.items.some((item) => item.productId === product.id) ?? false;
  const similarProducts = recRes?.data.similar ?? [];
  const boughtTogether = recRes?.data.boughtTogether ?? [];

  const handleAddToCart = (sellerIdOverride?: string) => {
    const sid = sellerIdOverride ?? activeOffer?.sellerId;
    if (sid) void addToCart(product.id, sid, quantity);
  };

  const handleBuyNow = (sellerIdOverride?: string) => {
    const sid = sellerIdOverride ?? activeOffer?.sellerId;
    if (sid) buyNow(product.id, sid, quantity);
  };

  const jumpToSellersTab = () => {
    setActiveTab('sellers');
    document.getElementById('product-details')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-8 pb-20 sm:space-y-10 sm:pb-24">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-ink-secondary">
        <Link to={ROUTES.home} className="hover:text-brand-700">Home</Link>
        <span>/</span>
        <Link to={ROUTES.category(product.categorySlug)} className="hover:text-brand-700">
          {product.categoryName}
        </Link>
        <span>/</span>
        <span className="truncate font-medium text-ink">{product.title}</span>
      </nav>

      <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="lg:sticky lg:top-24 lg:col-span-6 xl:col-span-7">
          <ProductGallery images={product.images} title={product.title} />
        </div>
        <ProductBuyBox
          product={product}
          activeOffer={activeOffer}
          quantity={quantity}
          isWishlisted={isWishlisted}
          isAddingToCart={isAddingToCart}
          onQuantityChange={setQuantity}
          onJumpToSellers={jumpToSellersTab}
          onAddToCart={() => handleAddToCart()}
          onBuyNow={() => handleBuyNow()}
          onToggleWishlist={() => void toggleWishlist(product.id, activeOffer?.sellerId)}
        />
      </section>

      <ProductDetailsTabs
        product={product}
        activeOffer={activeOffer}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onSelectSeller={setSelectedSellerId}
        onBuyFromSeller={(sid) => handleBuyNow(sid)}
      />

      <ProductReviews productId={product.id} />
      <ProductChatPanel productId={product.id} productTitle={product.title} />

      {boughtTogether.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold tracking-tight text-ink">Pair It With</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {boughtTogether.map((item) => (
              <Card key={item.id} className="flex items-center gap-3 p-3.5">
                <Link to={ROUTES.product(item.slug)} className="shrink-0">
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className="h-16 w-16 rounded-lg object-cover"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link
                    to={ROUTES.product(item.slug)}
                    className="line-clamp-1 text-sm font-semibold text-ink hover:text-brand-700"
                  >
                    {item.title}
                  </Link>
                  <p className="font-mono text-xs font-bold text-ink">
                    {formatMoney(item.basePriceCents)}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (item.defaultSellerId) void addToCart(item.id, item.defaultSellerId, 1);
                    }}
                    className="mt-1 cursor-pointer text-xs font-semibold text-brand-700 hover:underline"
                  >
                    + Add to cart
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      <ProductRail
        title="Similar Products You May Like"
        subtitle="Scroll to compare alternatives in this category and brand."
        products={similarProducts}
        viewAllTo={ROUTES.category(product.categorySlug)}
      />

      <BottomSummarySlider
        product={product}
        activeOffer={activeOffer}
        quantity={quantity}
        isInCart={isInCart}
        isWishlisted={isWishlisted}
        onToggleWishlist={() => void toggleWishlist(product.id, activeOffer?.sellerId)}
        onAddToCart={() => handleAddToCart()}
        onBuyNow={() => handleBuyNow()}
        isAddingToCart={isAddingToCart}
      />
    </div>
  );
}
