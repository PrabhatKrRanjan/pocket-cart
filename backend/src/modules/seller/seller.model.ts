import { Schema, model, type Types } from 'mongoose';

export interface SellerEntity {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  ownerUserId?: Types.ObjectId | null;
  tagline: string;
  rating: number;
  reviewCount: number;
  totalOrders: number;
  verified: boolean;
  dispatchCity: string;
  responseTime: string;
  returnPolicy: string;
  warrantySummary: string;
  createdAt: Date;
  updatedAt: Date;
}

const sellerSchema = new Schema<SellerEntity>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    ownerUserId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    tagline: { type: String, default: '', maxlength: 180 },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    totalOrders: { type: Number, default: 0, min: 0 },
    verified: { type: Boolean, default: true },
    dispatchCity: { type: String, default: 'Bengaluru', maxlength: 80 },
    responseTime: { type: String, default: 'Replies within 15 mins', maxlength: 80 },
    returnPolicy: { type: String, default: '7-day easy replacement & return', maxlength: 140 },
    warrantySummary: { type: String, default: '1-year seller protection', maxlength: 140 },
  },
  { timestamps: true, versionKey: false },
);

sellerSchema.index({ verified: 1, rating: -1 });

export const SellerModel = model<SellerEntity>('Seller', sellerSchema);
