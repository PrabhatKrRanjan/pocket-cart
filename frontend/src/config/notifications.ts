export const TOAST_DURATION_MS = 3800;
export const MAX_TOASTS = 4;

export const SUCCESS_MESSAGES: Readonly<Record<string, string>> = {
  login: 'Signed in successfully.',
  register: 'Account created. Welcome to PocketCart.',
  updateProfile: 'Profile updated.',
  addAddress: 'Delivery address saved.',
  updateAddress: 'Delivery address updated.',
  deleteAddress: 'Address removed.',
  addToCart: 'Added to your cart.',
  moveWishlistToCart: 'Moved to your cart.',
  moveCartToWishlist: 'Saved to your wishlist.',
  applyCoupon: 'Coupon applied.',
  removeCoupon: 'Coupon removed.',
  createReview: 'Thanks for sharing your review.',
  checkout: 'Order placed. Live tracking is ready.',
  cancelOrder: 'Order cancelled and stock released.',
  createProduct: 'Product published to the catalog.',
  updateProduct: 'Product updated.',
  deleteProduct: 'Product removed.',
  updateOrderStatus: 'Order tracking timeline updated.',
  createSeller: 'Seller added.',
  deleteSeller: 'Seller removed.',
  createCategory: 'Category created.',
  deleteCategory: 'Category removed.',
  importDummyProducts: 'Dummy catalog imported.',
};

export const SILENT_ERROR_ENDPOINTS: ReadonlySet<string> = new Set([
  'getMe',
  'getCart',
  'getWishlist',
  'refreshSession',
]);
