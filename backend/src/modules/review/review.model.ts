import { Schema, model, type Types } from 'mongoose';

export interface ReviewEntity {
  _id: Types.ObjectId;
  productId: Types.ObjectId;
  userId?: Types.ObjectId | null;
  reviewerName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  helpfulCount: number;
  helpfulBy: string[];
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<ReviewEntity>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    reviewerName: { type: String, required: true, trim: true, maxlength: 100 },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, trim: true, maxlength: 140, default: 'Verified feedback' },
    comment: { type: String, required: true, trim: true, maxlength: 1200 },
    verifiedPurchase: { type: Boolean, default: false },
    helpfulCount: { type: Number, default: 0, min: 0 },
    helpfulBy: { type: [String], default: [] },
  },
  { timestamps: true, versionKey: false },
);

reviewSchema.index({ productId: 1, createdAt: -1 });
reviewSchema.index({ productId: 1, rating: -1 });

export const ReviewModel = model<ReviewEntity>('Review', reviewSchema);
