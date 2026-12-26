import type { CategoryEntity } from './category.model.js';

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  parentGroup: string;
  productCount?: number;
  description: string;
  imageUrl: string;
  bannerTag: string;
  displayOrder: number;
  isFeatured: boolean;
}

export function toCategoryDTO(doc: CategoryEntity, productCount?: number): CategoryDTO {
  return {
    id: String(doc._id),
    name: doc.name,
    slug: doc.slug,
    parentGroup: doc.parentGroup ?? 'Lifestyle',
    ...(productCount !== undefined ? { productCount } : {}),
    description: doc.description,
    imageUrl: doc.imageUrl,
    bannerTag: doc.bannerTag,
    displayOrder: doc.displayOrder,
    isFeatured: doc.isFeatured,
  };
}
