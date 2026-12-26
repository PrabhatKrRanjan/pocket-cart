import { Schema, model, type Types } from 'mongoose';

export interface CategoryEntity {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  parentGroup?: string;
  description: string;
  imageUrl: string;
  bannerTag: string;
  displayOrder: number;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<CategoryEntity>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    parentGroup: { type: String, default: 'Lifestyle', maxlength: 60 },
    description: { type: String, default: '', maxlength: 300 },
    imageUrl: { type: String, required: true, trim: true },
    bannerTag: { type: String, default: '', maxlength: 40 },
    displayOrder: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false },
);

categorySchema.index({ displayOrder: 1 });

export const CategoryModel = model<CategoryEntity>('Category', categorySchema);
