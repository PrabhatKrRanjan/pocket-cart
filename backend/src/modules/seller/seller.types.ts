import type { SellerEntity } from './seller.model.js';

export interface SellerDTO {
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

export function toSellerDTO(doc: SellerEntity): SellerDTO {
  return {
    id: String(doc._id),
    name: doc.name,
    slug: doc.slug,
    tagline: doc.tagline,
    rating: doc.rating,
    reviewCount: doc.reviewCount,
    totalOrders: doc.totalOrders,
    verified: doc.verified,
    dispatchCity: doc.dispatchCity,
    responseTime: doc.responseTime,
    returnPolicy: doc.returnPolicy,
    warrantySummary: doc.warrantySummary,
  };
}
