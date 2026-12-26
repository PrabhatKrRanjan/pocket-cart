import { API_PATHS } from '@/utils/apiPaths';
import { api, type ApiEnvelope } from '@/services/api';
import type { ProductCard } from '@/features/catalog/catalogApi';

export interface WishlistItem {
  productId: string;
  sellerId: string | null;
  sellerName: string | null;
  addedAt: string;
  product: ProductCard;
}

export interface WishlistData {
  items: WishlistItem[];
  productIds: string[];
}

export const wishlistApi = api.injectEndpoints({
  endpoints: (build) => ({
    getWishlist: build.query<ApiEnvelope<WishlistData>, void>({
      query: () => API_PATHS.WISHLIST.ROOT,
      providesTags: ['Wishlist'],
    }),
    toggleWishlist: build.mutation<
      ApiEnvelope<WishlistData & { wishlisted: boolean }>,
      { productId: string; sellerId?: string }
    >({
      query: (body) => ({ url: API_PATHS.WISHLIST.TOGGLE, method: 'POST', body }),
      invalidatesTags: ['Wishlist'],
    }),
    removeFromWishlist: build.mutation<ApiEnvelope<WishlistData>, string>({
      query: (productId) => ({ url: API_PATHS.WISHLIST.BY_PRODUCT(productId), method: 'DELETE' }),
      invalidatesTags: ['Wishlist'],
    }),
    moveWishlistToCart: build.mutation<
      ApiEnvelope<{ wishlist: WishlistData }>,
      { productId: string; sellerId?: string }
    >({
      query: ({ productId, sellerId }) => ({
        url: API_PATHS.WISHLIST.MOVE_TO_CART(productId),
        method: 'POST',
        body: sellerId ? { sellerId } : {},
      }),
      invalidatesTags: ['Wishlist', 'Cart'],
    }),
  }),
});

export const {
  useGetWishlistQuery,
  useToggleWishlistMutation,
  useRemoveFromWishlistMutation,
  useMoveWishlistToCartMutation,
} = wishlistApi;
