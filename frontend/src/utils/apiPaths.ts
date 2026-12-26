export const API_PATHS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },
  USERS: {
    ME: '/users/me',
    ADDRESSES: '/users/me/addresses',
    ADDRESS_BY_ID: (id: string) => `/users/me/addresses/${id}`,
  },
  LOCATION: {
    PINCODE: (code: string, country: string) =>
      `/location/pincode/${encodeURIComponent(code)}?country=${encodeURIComponent(country)}`,
  },
  CATALOG: {
    HOME: '/products/home',
    CATEGORIES: '/categories',
    SELLERS: '/sellers',
    PRODUCTS: '/products',
    SUGGESTIONS: (q: string, limit = 6) =>
      `/products/suggestions?q=${encodeURIComponent(q)}&limit=${limit}`,
    PRODUCT_DETAIL: (slugOrId: string) => `/products/${slugOrId}`,
    RECOMMENDATIONS: (productId: string) => `/products/${productId}/recommendations`,
    REVIEWS: (productId: string) => `/products/${productId}/reviews`,
    REVIEW_HELPFUL: (reviewId: string) => `/reviews/${reviewId}/helpful`,
  },
  WISHLIST: {
    ROOT: '/wishlist',
    TOGGLE: '/wishlist/toggle',
    BY_PRODUCT: (productId: string) => `/wishlist/${productId}`,
    MOVE_TO_CART: (productId: string) => `/wishlist/${productId}/move-to-cart`,
  },
  CART: {
    ROOT: '/cart',
    ITEMS: '/cart/items',
    ITEM_BY_PRODUCT: (productId: string) => `/cart/items/${productId}`,
    MOVE_TO_WISHLIST: (productId: string) => `/cart/items/${productId}/move-to-wishlist`,
    COUPON: '/cart/coupon',
  },
  ORDERS: {
    ROOT: '/orders',
    CHECKOUT: '/orders/checkout',
    BY_ID: (orderNumberOrId: string) => `/orders/${orderNumberOrId}`,
    CANCEL: (orderNumberOrId: string) => `/orders/${orderNumberOrId}/cancel`,
  },
  CHAT: {
    ROOMS: '/chat/rooms',
    PRODUCT_MESSAGES: (productId: string) => `/products/${productId}/chat`,
  },
  PORTAL: {
    DASHBOARD: '/portal/dashboard',
    PRODUCTS: '/portal/products',
    PRODUCT_BY_ID: (id: string) => `/portal/products/${id}`,
    ORDERS: '/portal/orders',
    ORDER_STATUS: (id: string) => `/portal/orders/${id}/status`,
    SELLERS: '/portal/sellers',
    SELLER_BY_ID: (id: string) => `/portal/sellers/${id}`,
    CATEGORIES: '/portal/categories',
    CATEGORY_BY_ID: (id: string) => `/portal/categories/${id}`,
    IMPORT_DUMMY: '/portal/import-dummy',
  },
} as const;
