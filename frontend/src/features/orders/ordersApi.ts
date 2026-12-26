import { API_PATHS } from '@/utils/apiPaths';
import type { OrderStatus, PaymentMethod } from '@/constants/domain';
import { api, type ApiEnvelope } from '@/services/api';

export interface TrackingEvent {
  status: OrderStatus;
  title: string;
  description: string;
  location: string;
  timestamp: string;
  updatedBy: string;
}

export interface OrderItem {
  productId: string;
  slug: string;
  title: string;
  brand: string;
  thumbnail: string;
  sellerId: string;
  sellerName: string;
  quantity: number;
  unitPriceCents: number;
  mrpCents: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  status: OrderStatus;
  items: OrderItem[];
  shippingAddress: {
    label: string;
    fullName: string;
    phone: string;
    line1: string;
    line2: string;
    city: string;
    district?: string;
    state: string;
    postalCode: string;
    country: string;
  };
  paymentMethod: PaymentMethod;
  paymentStatus: 'PAID' | 'PENDING' | 'REFUNDED';
  pricing: {
    subtotalCents: number;
    mrpTotalCents: number;
    productDiscountCents: number;
    couponDiscountCents: number;
    shippingCents: number;
    taxCents: number;
    totalCents: number;
    couponCode: string | null;
  };
  courierName: string;
  trackingCode: string;
  estimatedDelivery: string;
  trackingEvents: TrackingEvent[];
  cancelledReason: string;
  createdAt: string;
  updatedAt: string;
}

export interface CheckoutPayload {
  shippingAddress: Order['shippingAddress'];
  paymentMethod: PaymentMethod;
  couponCode?: string;
  buyNowItem?: {
    productId: string;
    sellerId: string;
    quantity: number;
  };
}

export const ordersApi = api.injectEndpoints({
  endpoints: (build) => ({
    checkout: build.mutation<ApiEnvelope<Order>, CheckoutPayload>({
      query: (body) => ({ url: API_PATHS.ORDERS.CHECKOUT, method: 'POST', body }),
      invalidatesTags: ['Order', 'Cart', 'Product', 'Portal'],
    }),
    getOrders: build.query<ApiEnvelope<Order[]>, void>({
      query: () => API_PATHS.ORDERS.ROOT,
      providesTags: ['Order'],
    }),
    getOrderDetail: build.query<ApiEnvelope<Order>, string>({
      query: (orderNumberOrId) => API_PATHS.ORDERS.BY_ID(orderNumberOrId),
      providesTags: (_res, _err, arg) => [{ type: 'Order', id: arg }],
    }),
    cancelOrder: build.mutation<
      ApiEnvelope<Order>,
      { orderNumberOrId: string; reason?: string }
    >({
      query: ({ orderNumberOrId, reason }) => ({
        url: API_PATHS.ORDERS.CANCEL(orderNumberOrId),
        method: 'POST',
        body: { reason },
      }),
      invalidatesTags: ['Order', 'Product', 'Portal'],
    }),
  }),
});

export const {
  useCheckoutMutation,
  useGetOrdersQuery,
  useGetOrderDetailQuery,
  useCancelOrderMutation,
} = ordersApi;
