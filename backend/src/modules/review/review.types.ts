import type { ReviewEntity } from './review.model.js';

export interface ReviewDTO {
  id: string;
  productId: string;
  userId: string | null;
  reviewerName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  helpfulCount: number;
  isHelpfulByMe: boolean;
  createdAt: string;
}

export interface RatingDistribution {
  average: number;
  total: number;
  buckets: Array<{ star: number; count: number; percent: number }>;
}

export function toReviewDTO(doc: ReviewEntity, currentUserId?: string): ReviewDTO {
  return {
    id: String(doc._id),
    productId: String(doc.productId),
    userId: doc.userId ? String(doc.userId) : null,
    reviewerName: doc.reviewerName,
    rating: doc.rating,
    title: doc.title,
    comment: doc.comment,
    verifiedPurchase: doc.verifiedPurchase,
    helpfulCount: doc.helpfulCount,
    isHelpfulByMe: currentUserId ? (doc.helpfulBy ?? []).includes(currentUserId) : false,
    createdAt: doc.createdAt.toISOString(),
  };
}
