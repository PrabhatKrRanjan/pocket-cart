import { Schema, model, type Types } from 'mongoose';

export interface CartItemSubdoc {
  productId: Types.ObjectId;
  sellerId: Types.ObjectId;
  quantity: number;
  addedAt: Date;
}

export interface CartEntity {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  items: CartItemSubdoc[];
  couponCode?: string | null;
  updatedAt: Date;
}

const cartItemSchema = new Schema<CartItemSubdoc>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    sellerId: { type: Schema.Types.ObjectId, ref: 'Seller', required: true },
    quantity: { type: Number, required: true, min: 1, max: 20 },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const cartSchema = new Schema<CartEntity>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: { type: [cartItemSchema], default: [] },
    couponCode: { type: String, uppercase: true, trim: true, default: null },
  },
  { timestamps: true, versionKey: false },
);

export const CartModel = model<CartEntity>('Cart', cartSchema);
