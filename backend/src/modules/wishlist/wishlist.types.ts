import type { ProductCardDTO } from '../product/product.types.js';

export interface WishlistItemDTO {
  productId: string;
  sellerId: string | null;
  sellerName: string | null;
  addedAt: string;
  product: ProductCardDTO;
}
