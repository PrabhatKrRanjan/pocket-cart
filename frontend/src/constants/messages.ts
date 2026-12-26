export const MESSAGES = {
  brandName: 'PocketCart',
  tagline: 'Curated goods. Transparent sellers. Tracked to your door.',
  errors: {
    generic: 'Something went wrong. Please try again.',
    network: 'Cannot reach the server. Check that the backend API is running.',
    timeout: 'The request timed out. Please retry.',
    unauthorized: 'Please sign in to continue.',
    unexpectedRender: 'This view ran into an unexpected error.',
  },
  empty: {
    products: 'No products matched your filters.',
    wishlist: 'Your wishlist is empty.',
    cart: 'Your cart is empty.',
    orders: 'No orders placed yet.',
    reviews: 'No reviews yet. Be the first to share feedback.',
    chat: 'No messages yet. Ask the seller about delivery, sizing, or warranty.',
  },
} as const;
