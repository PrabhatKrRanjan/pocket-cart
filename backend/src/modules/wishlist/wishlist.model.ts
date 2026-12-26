import { Schema, model, type Types } from 'mongoose';

export interface WishlistItemSubdoc {
  productId: Types.ObjectId;
  sellerId?: Types.ObjectId | null;
  addedAt: Date;
}

export interface WishlistEntity {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  items: WishlistItemSubdoc[];
  updatedAt: Date;
}

const wishlistItemSchema = new Schema<WishlistItemSubdoc>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    sellerId: { type: Schema.Types.ObjectId, ref: 'Seller', default: null },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const wishlistSchema = new Schema<WishlistEntity>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: { type: [wishlistItemSchema], default: [] },
  },
  { timestamps: true, versionKey: false },
);

export const WishlistModel = model<WishlistEntity>('Wishlist', wishlistSchema);
