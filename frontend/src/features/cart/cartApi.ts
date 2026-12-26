import { API_PATHS } from '@/utils/apiPaths';
import { api, type ApiEnvelope } from '@/services/api';

export interface CartItem {
  productId: string;
  slug: string;
  title: string;
  brand: string;
  thumbnail: string;
  sellerId: string;
  sellerName: string;
  sellerRating: number;
  deliveryDays: number;
  warranty: string;
  returnPolicy: string;
  quantity: number;
  availableStock: number;
  unitPriceCents: number;
  mrpCents: number;
  lineTotalCents: number;
  discountPercent: number;
}

export interface CartPricing {
  itemCount: number;
  mrpTotalCents: number;
  subtotalCents: number;
  productDiscountCents: number;
  couponDiscountCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  couponCode: string | null;
  couponLabel: string | null;
  freeShippingRemainingCents: number;
}

export interface CartData {
  items: CartItem[];
  pricing: CartPricing;
  availableCoupons: Array<{ code: string; label: string }>;
}

export const cartApi = api.injectEndpoints({
  endpoints: (build) => ({
    getCart: build.query<ApiEnvelope<CartData>, void>({
      query: () => API_PATHS.CART.ROOT,
      providesTags: ['Cart'],
    }),
    addToCart: build.mutation<
      ApiEnvelope<CartData>,
      { productId: string; sellerId: string; quantity?: number }
    >({
      query: (body) => ({ url: API_PATHS.CART.ITEMS, method: 'POST', body }),
      invalidatesTags: ['Cart'],
    }),
    updateCartItem: build.mutation<
      ApiEnvelope<CartData>,
      { productId: string; sellerId: string; quantity: number }
    >({
      query: ({ productId, sellerId, quantity }) => ({
        url: API_PATHS.CART.ITEM_BY_PRODUCT(productId),
        method: 'PATCH',
        body: { sellerId, quantity },
      }),
      invalidatesTags: ['Cart'],
    }),
    removeCartItem: build.mutation<
      ApiEnvelope<CartData>,
      { productId: string; sellerId: string }
    >({
      query: ({ productId, sellerId }) => ({
        url: `${API_PATHS.CART.ITEM_BY_PRODUCT(productId)}?sellerId=${encodeURIComponent(sellerId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Cart'],
    }),
    moveCartToWishlist: build.mutation<
      ApiEnvelope<{ cart: CartData }>,
      { productId: string; sellerId: string }
    >({
      query: ({ productId, sellerId }) => ({
        url: API_PATHS.CART.MOVE_TO_WISHLIST(productId),
        method: 'POST',
        body: { sellerId },
      }),
      invalidatesTags: ['Cart', 'Wishlist'],
    }),
    applyCoupon: build.mutation<ApiEnvelope<CartData>, { code: string }>({
      query: (body) => ({ url: API_PATHS.CART.COUPON, method: 'POST', body }),
      invalidatesTags: ['Cart'],
    }),
    removeCoupon: build.mutation<ApiEnvelope<CartData>, void>({
      query: () => ({ url: API_PATHS.CART.COUPON, method: 'DELETE' }),
      invalidatesTags: ['Cart'],
    }),
  }),
});

export const {
  useGetCartQuery,
  useAddToCartMutation,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  useMoveCartToWishlistMutation,
  useApplyCouponMutation,
  useRemoveCouponMutation,
} = cartApi;
