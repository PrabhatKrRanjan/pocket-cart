import { calcDiscountPercent } from '../../utils/commerce.js';
import type { SellerDTO } from '../seller/seller.types.js';
import type { ProductEntity, ProductSpec } from './product.model.js';

export interface SellerOfferDTO {
  sellerId: string;
  seller: SellerDTO | null;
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

export interface ProductCardDTO {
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

export interface ProductDetailDTO extends ProductCardDTO {
  description: string;
  highlights: string[];
  specs: ProductSpec[];
  sellerOffers: SellerOfferDTO[];
  externalSource: string | null;
  createdAt: string;
  updatedAt: string;
}

export function toProductCardDTO(doc: ProductEntity): ProductCardDTO {
  const activeOffers = (doc.sellerOffers ?? []).filter((o) => o.active);
  const cheapest = [...activeOffers].sort((a, b) => a.priceCents - b.priceCents)[0];
  return {
    id: String(doc._id),
    title: doc.title,
    slug: doc.slug,
    sku: doc.sku,
    brand: doc.brand,
    categoryId: String(doc.categoryId),
    categorySlug: doc.categorySlug,
    categoryName: doc.categoryName,
    summary: doc.summary,
    thumbnail: doc.thumbnail,
    images: doc.images,
    basePriceCents: doc.basePriceCents,
    mrpCents: doc.mrpCents,
    discountPercent: doc.discountPercent,
    rating: Number(doc.rating.toFixed(1)),
    reviewCount: doc.reviewCount,
    totalStock: doc.totalStock,
    sellerCount: activeOffers.length,
    defaultSellerId: cheapest ? String(cheapest.sellerId) : null,
    isFeatured: doc.isFeatured,
    isSuggested: doc.isSuggested,
    tags: doc.tags ?? [],
  };
}

export function toProductDetailDTO(
  doc: ProductEntity,
  sellersMap: Map<string, SellerDTO>,
): ProductDetailDTO {
  const card = toProductCardDTO(doc);
  const sellerOffers: SellerOfferDTO[] = (doc.sellerOffers ?? [])
    .filter((o) => o.active)
    .map((o) => ({
      sellerId: String(o.sellerId),
      seller: sellersMap.get(String(o.sellerId)) ?? null,
      priceCents: o.priceCents,
      mrpCents: o.mrpCents,
      discountPercent: calcDiscountPercent(o.priceCents, o.mrpCents),
      stock: o.stock,
      deliveryDays: o.deliveryDays,
      shippingLabel: o.shippingLabel,
      codAvailable: o.codAvailable,
      warranty: o.warranty,
      returnPolicy: o.returnPolicy,
      active: o.active,
    }))
    .sort((a, b) => a.priceCents - b.priceCents);

  return {
    ...card,
    description: doc.description,
    highlights: doc.highlights ?? [],
    specs: doc.specs ?? [],
    sellerOffers,
    externalSource: doc.externalSource ?? null,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}
