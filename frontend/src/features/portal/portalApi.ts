import { API_PATHS } from '@/utils/apiPaths';
import type { OrderStatus } from '@/constants/domain';
import type { Category, ProductDetail, ProductSpec, Seller } from '@/features/catalog/catalogApi';
import type { Order } from '@/features/orders/ordersApi';
import { api, type ApiEnvelope } from '@/services/api';

export interface PortalDashboard {
  kpis: {
    totalProducts: number;
    lowStockCount: number;
    totalOrders: number;
    revenueCents: number;
    totalSellers: number;
    totalCategories: number;
    activeChatRooms: number;
  };
  statusBreakdown: Record<string, number>;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    itemCount: number;
    totalCents: number;
    status: OrderStatus;
    createdAt: string;
  }>;
}

export interface ProductWritePayload {
  title: string;
  sku: string;
  brand: string;
  categorySlug: string;
  summary: string;
  description: string;
  highlights: string[];
  specs: ProductSpec[];
  tags: string[];
  images: string[];
  isFeatured: boolean;
  isSuggested: boolean;
  sellerOffers: Array<{
    sellerId: string;
    price: number;
    mrp: number;
    stock: number;
    deliveryDays: number;
    shippingLabel: string;
    codAvailable: boolean;
    warranty: string;
    returnPolicy: string;
    active: boolean;
  }>;
}

export const portalApi = api.injectEndpoints({
  endpoints: (build) => ({
    getPortalDashboard: build.query<ApiEnvelope<PortalDashboard>, void>({
      query: () => API_PATHS.PORTAL.DASHBOARD,
      providesTags: ['Portal', 'Order', 'Product'],
    }),
    createProduct: build.mutation<ApiEnvelope<ProductDetail>, ProductWritePayload>({
      query: (body) => ({ url: API_PATHS.PORTAL.PRODUCTS, method: 'POST', body }),
      invalidatesTags: ['Product', 'Home', 'Portal'],
    }),
    updateProduct: build.mutation<
      ApiEnvelope<ProductDetail>,
      { id: string; body: Partial<ProductWritePayload> }
    >({
      query: ({ id, body }) => ({ url: API_PATHS.PORTAL.PRODUCT_BY_ID(id), method: 'PATCH', body }),
      invalidatesTags: ['Product', 'Home', 'Portal'],
    }),
    deleteProduct: build.mutation<void, string>({
      query: (id) => ({ url: API_PATHS.PORTAL.PRODUCT_BY_ID(id), method: 'DELETE' }),
      invalidatesTags: ['Product', 'Home', 'Portal'],
    }),
    getPortalOrders: build.query<
      ApiEnvelope<Order[]>,
      { status?: string; q?: string } | void
    >({
      query: (params) => {
        const search = new URLSearchParams();
        if (params?.status) search.set('status', params.status);
        if (params?.q) search.set('q', params.q);
        const qs = search.toString();
        return `${API_PATHS.PORTAL.ORDERS}${qs ? `?${qs}` : ''}`;
      },
      providesTags: ['Order', 'Portal'],
    }),
    updateOrderStatus: build.mutation<
      ApiEnvelope<Order>,
      {
        id: string;
        status: OrderStatus;
        title?: string;
        description?: string;
        location?: string;
        courierName?: string;
      }
    >({
      query: ({ id, ...body }) => ({ url: API_PATHS.PORTAL.ORDER_STATUS(id), method: 'PATCH', body }),
      invalidatesTags: ['Order', 'Portal'],
    }),
    createSeller: build.mutation<ApiEnvelope<Seller>, Partial<Seller> & { name: string }>({
      query: (body) => ({ url: API_PATHS.PORTAL.SELLERS, method: 'POST', body }),
      invalidatesTags: ['Seller', 'Portal'],
    }),
    deleteSeller: build.mutation<void, string>({
      query: (id) => ({ url: API_PATHS.PORTAL.SELLER_BY_ID(id), method: 'DELETE' }),
      invalidatesTags: ['Seller', 'Portal'],
    }),
    createCategory: build.mutation<
      ApiEnvelope<Category>,
      { name: string; description?: string; imageUrl: string; bannerTag?: string; displayOrder?: number }
    >({
      query: (body) => ({ url: API_PATHS.PORTAL.CATEGORIES, method: 'POST', body }),
      invalidatesTags: ['Category', 'Home', 'Portal'],
    }),
    deleteCategory: build.mutation<void, string>({
      query: (id) => ({ url: API_PATHS.PORTAL.CATEGORY_BY_ID(id), method: 'DELETE' }),
      invalidatesTags: ['Category', 'Home', 'Portal'],
    }),
    importDummyProducts: build.mutation<
      ApiEnvelope<{
        source: string;
        importedCount: number;
        skippedCount?: number;
        importedTitles?: string[];
        preview?: Array<{
          externalId: string;
          title: string;
          brand: string;
          categoryName: string;
          price: number;
          images: string[];
        }>;
      }>,
      { source: 'dummyjson' | 'platzi'; limit: number; category?: string; previewOnly?: boolean }
    >({
      query: (body) => ({ url: API_PATHS.PORTAL.IMPORT_DUMMY, method: 'POST', body }),
      invalidatesTags: ['Product', 'Category', 'Home', 'Portal'],
    }),
  }),
});

export const {
  useGetPortalDashboardQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useGetPortalOrdersQuery,
  useUpdateOrderStatusMutation,
  useCreateSellerMutation,
  useDeleteSellerMutation,
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useImportDummyProductsMutation,
} = portalApi;
