import { API_PATHS } from '@/utils/apiPaths';
import { api, type ApiEnvelope } from '@/services/api';

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentGroup: string;
  productCount?: number;
  description: string;
  imageUrl: string;
  bannerTag: string;
  displayOrder: number;
  isFeatured: boolean;
}

export interface SearchSuggestions {
  query: string;
  products: ProductCard[];
  categories: Array<{ slug: string; name: string; count: number }>;
  brands: string[];
}

export interface Seller {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  rating: number;
  reviewCount: number;
  totalOrders: number;
  verified: boolean;
  dispatchCity: string;
  responseTime: string;
  returnPolicy: string;
  warrantySummary: string;
}

export interface ProductSpec {
  group: string;
  label: string;
  value: string;
}

export interface SellerOffer {
  sellerId: string;
  seller: Seller | null;
  priceCents: number;
  mrpCents: number;
  discountPercent: number;
  stock: number;
  deliveryDays: number;
  shippingLabel: string;
  codAvailable: boolean;
  warranty: string;
  returnPolicy: string;
  active: boolean;
}

export interface ProductCard {
  id: string;
  title: string;
  slug: string;
  sku: string;
  brand: string;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  summary: string;
  thumbnail: string;
  images: string[];
  basePriceCents: number;
  mrpCents: number;
  discountPercent: number;
  rating: number;
  reviewCount: number;
  totalStock: number;
  sellerCount: number;
  defaultSellerId: string | null;
  isFeatured: boolean;
  isSuggested: boolean;
  tags: string[];
}

export interface ProductDetail extends ProductCard {
  description: string;
  highlights: string[];
  specs: ProductSpec[];
  sellerOffers: SellerOffer[];
  externalSource: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface HomeFeed {
  categories: Category[];
  featured: ProductCard[];
  trendingDeals: ProductCard[];
  suggested: ProductCard[];
  categoryShelves: Array<{ category: Category; products: ProductCard[] }>;
  sellers: Seller[];
}

export interface ReviewItem {
  id: string;
  productId: string;
  userId: string | null;
  reviewerName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  helpfulCount: number;
  isHelpfulByMe: boolean;
  createdAt: string;
}

export interface RatingDistribution {
  average: number;
  total: number;
  buckets: Array<{ star: number; count: number; percent: number }>;
}

export interface ProductListParams {
  q?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStock?: boolean;
  featured?: boolean;
  suggested?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}

export const catalogApi = api.injectEndpoints({
  endpoints: (build) => ({
    getHomeFeed: build.query<ApiEnvelope<HomeFeed>, void>({
      query: () => API_PATHS.CATALOG.HOME,
      providesTags: ['Home', 'Product', 'Category', 'Seller'],
    }),
    getCategories: build.query<ApiEnvelope<Category[]>, void>({
      query: () => API_PATHS.CATALOG.CATEGORIES,
      providesTags: ['Category'],
    }),
    getSellers: build.query<ApiEnvelope<Seller[]>, void>({
      query: () => API_PATHS.CATALOG.SELLERS,
      providesTags: ['Seller'],
    }),
    listProducts: build.query<
      ApiEnvelope<{ items: ProductCard[]; brands: string[] }>,
      ProductListParams
    >({
      query: (params) => {
        const search = new URLSearchParams();
        Object.entries(params).forEach(([k, v]) => {
          if (v !== undefined && v !== '') search.set(k, String(v));
        });
        return `${API_PATHS.CATALOG.PRODUCTS}?${search.toString()}`;
      },
      providesTags: ['Product'],
    }),
    getSearchSuggestions: build.query<ApiEnvelope<SearchSuggestions>, string>({
      query: (q) => API_PATHS.CATALOG.SUGGESTIONS(q, 6),
      keepUnusedDataFor: 60,
    }),
    getProductDetail: build.query<ApiEnvelope<ProductDetail>, string>({
      query: (slugOrId) => API_PATHS.CATALOG.PRODUCT_DETAIL(slugOrId),
      providesTags: (_res, _err, arg) => [{ type: 'Product', id: arg }],
    }),
    getRecommendations: build.query<
      ApiEnvelope<{ similar: ProductCard[]; boughtTogether: ProductCard[] }>,
      string
    >({
      query: (productId) => API_PATHS.CATALOG.RECOMMENDATIONS(productId),
      providesTags: ['Product'],
    }),
    getProductReviews: build.query<
      ApiEnvelope<{ items: ReviewItem[]; distribution: RatingDistribution }>,
      { productId: string; rating?: number; sort?: string; page?: number }
    >({
      query: ({ productId, rating, sort = 'newest', page = 1 }) => {
        const search = new URLSearchParams({ sort, page: String(page), limit: '10' });
        if (rating) search.set('rating', String(rating));
        return `${API_PATHS.CATALOG.REVIEWS(productId)}?${search.toString()}`;
      },
      providesTags: (_res, _err, { productId }) => [{ type: 'Review', id: productId }],
    }),
    createReview: build.mutation<
      ApiEnvelope<{ review: ReviewItem; distribution: RatingDistribution }>,
      { productId: string; rating: number; title: string; comment: string }
    >({
      query: ({ productId, ...body }) => ({
        url: API_PATHS.CATALOG.REVIEWS(productId),
        method: 'POST',
        body,
      }),
      invalidatesTags: (_res, _err, { productId }) => [
        { type: 'Review', id: productId },
        { type: 'Product', id: productId },
        'Product',
      ],
    }),
    toggleReviewHelpful: build.mutation<
      ApiEnvelope<ReviewItem>,
      { reviewId: string; productId: string }
    >({
      query: ({ reviewId }) => ({
        url: API_PATHS.CATALOG.REVIEW_HELPFUL(reviewId),
        method: 'POST',
      }),
      invalidatesTags: (_res, _err, { productId }) => [{ type: 'Review', id: productId }],
    }),
  }),
});

export const {
  useGetHomeFeedQuery,
  useGetCategoriesQuery,
  useGetSellersQuery,
  useListProductsQuery,
  useGetSearchSuggestionsQuery,
  useGetProductDetailQuery,
  useGetRecommendationsQuery,
  useGetProductReviewsQuery,
  useCreateReviewMutation,
  useToggleReviewHelpfulMutation,
} = catalogApi;
