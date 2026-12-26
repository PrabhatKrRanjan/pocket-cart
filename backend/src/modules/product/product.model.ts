import { Schema, model, type Types } from 'mongoose';

export interface ProductSpec {
  group: string;
  label: string;
  value: string;
}

export interface SellerOfferSubdoc {
  sellerId: Types.ObjectId;
  priceCents: number;
  mrpCents: number;
  stock: number;
  deliveryDays: number;
  shippingLabel: string;
  codAvailable: boolean;
  warranty: string;
  returnPolicy: string;
  active: boolean;
}

export interface ProductEntity {
  _id: Types.ObjectId;
  title: string;
  slug: string;
  sku: string;
  brand: string;
  categoryId: Types.ObjectId;
  categorySlug: string;
  categoryName: string;
  summary: string;
  description: string;
  highlights: string[];
  specs: ProductSpec[];
  tags: string[];
  images: string[];
  thumbnail: string;
  basePriceCents: number;
  mrpCents: number;
  discountPercent: number;
  rating: number;
  reviewCount: number;
  totalStock: number;
  isFeatured: boolean;
  isSuggested: boolean;
  externalSource?: string | null;
  externalId?: string | null;
  sellerOffers: SellerOfferSubdoc[];
  createdByUserId?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const specSchema = new Schema<ProductSpec>(
  {
    group: { type: String, required: true, trim: true, maxlength: 60 },
    label: { type: String, required: true, trim: true, maxlength: 80 },
    value: { type: String, required: true, trim: true, maxlength: 180 },
  },
  { _id: false },
);

const sellerOfferSchema = new Schema<SellerOfferSubdoc>(
  {
    sellerId: { type: Schema.Types.ObjectId, ref: 'Seller', required: true },
    priceCents: { type: Number, required: true, min: 100 },
    mrpCents: { type: Number, required: true, min: 100 },
    stock: { type: Number, required: true, min: 0 },
    deliveryDays: { type: Number, required: true, min: 1, max: 30, default: 3 },
    shippingLabel: { type: String, default: 'Free Express Delivery', maxlength: 80 },
    codAvailable: { type: Boolean, default: true },
    warranty: { type: String, default: '1 year brand warranty', maxlength: 120 },
    returnPolicy: { type: String, default: '7-day easy replacement', maxlength: 120 },
    active: { type: Boolean, default: true },
  },
  { _id: false },
);

const productSchema = new Schema<ProductEntity>(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    brand: { type: String, required: true, trim: true, maxlength: 80 },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    categorySlug: { type: String, required: true, lowercase: true, trim: true },
    categoryName: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true, maxlength: 260 },
    description: { type: String, required: true, trim: true, maxlength: 2400 },
    highlights: { type: [String], default: [] },
    specs: { type: [specSchema], default: [] },
    tags: { type: [String], default: [] },
    images: { type: [String], required: true, validate: [(v: string[]) => v.length >= 1, 'At least one image is required'] },
    thumbnail: { type: String, required: true, trim: true },
    basePriceCents: { type: Number, required: true, min: 100 },
    mrpCents: { type: Number, required: true, min: 100 },
    discountPercent: { type: Number, default: 0, min: 0, max: 95 },
    rating: { type: Number, default: 4.3, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    totalStock: { type: Number, default: 0, min: 0 },
    isFeatured: { type: Boolean, default: false },
    isSuggested: { type: Boolean, default: false },
    externalSource: { type: String, default: null },
    externalId: { type: String, default: null },
    sellerOffers: { type: [sellerOfferSchema], default: [] },
    createdByUserId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true, versionKey: false },
);

productSchema.index({ categorySlug: 1, basePriceCents: 1 });
productSchema.index({ isFeatured: 1, rating: -1 });
productSchema.index({ isSuggested: 1, createdAt: -1 });
productSchema.index({ discountPercent: -1 });
productSchema.index({ brand: 1 });
productSchema.index({ title: 'text', brand: 'text', description: 'text', tags: 'text' });

export const ProductModel = model<ProductEntity>('Product', productSchema);
