import { z } from 'zod';
import { defineForm, type FormConfig } from '@/components/form/types';
import type { SelectOption } from '@/components/ui/Select';

export const productSchema = z
  .object({
    title: z.string().trim().min(3, 'Title must be at least 3 characters.'),
    brand: z.string().trim().min(2, 'Brand is required.'),
    sku: z.string().trim().min(2, 'SKU code is required.'),
    categorySlug: z.string().trim().min(1, 'Select a category.'),
    summary: z.string().trim().min(3, 'Short summary is required.'),
    description: z.string().trim().min(3, 'Full description is required.'),
    imagesText: z.string().trim().refine(
      (val) =>
        val
          .split('\n')
          .map((l) => l.trim())
          .some((l) => l.startsWith('http://') || l.startsWith('https://')),
      'Add at least one valid image URL (http:// or https://).',
    ),
    highlightsText: z.string().optional().default(''),
    tagsText: z.string().optional().default(''),
    sellerId: z.string().trim().min(1, 'Select a primary seller.'),
    price: z.coerce.number().positive('Price must be greater than 0.'),
    mrp: z.coerce.number().positive('MRP must be greater than 0.'),
    stock: z.coerce.number().int().min(0, 'Stock cannot be negative.'),
    deliveryDays: z.coerce.number().int().min(1, 'At least 1 delivery day.'),
    isFeatured: z.boolean().optional().default(true),
    isSuggested: z.boolean().optional().default(true),
  })
  .refine((v) => v.mrp >= v.price, {
    message: 'MRP must be greater than or equal to the selling price.',
    path: ['mrp'],
  });

export type ProductFormValues = z.infer<typeof productSchema>;

export const PRODUCT_FORM_DEFAULTS: ProductFormValues = {
  title: '',
  brand: '',
  sku: '',
  categorySlug: '',
  summary: '',
  description: '',
  imagesText:
    'https://picsum.photos/seed/new-item-1/900/900\nhttps://picsum.photos/seed/new-item-2/900/900\nhttps://picsum.photos/seed/new-item-3/900/900',
  highlightsText:
    'Authentic sealed packaging\nFast tracked express delivery\n7-day easy replacement',
  tagsText: 'featured, new-arrival',
  sellerId: '',
  price: 79,
  mrp: 119,
  stock: 25,
  deliveryDays: 3,
  isFeatured: true,
  isSuggested: true,
};

export function buildProductForm({
  categories,
  sellers,
  isEdit,
}: {
  readonly categories: readonly SelectOption[];
  readonly sellers: readonly SelectOption[];
  readonly isEdit: boolean;
}): FormConfig<typeof productSchema> {
  return defineForm({
    id: 'portal-product-form',
    schema: productSchema,
    columns: 2,
    defaultValues: {
      ...PRODUCT_FORM_DEFAULTS,
      categorySlug: categories[0]?.value ?? '',
      sellerId: sellers[0]?.value ?? '',
    },
    submitLabel: isEdit ? 'Save changes' : 'Publish product',
    cancelLabel: 'Cancel',
    fields: [
      { name: 'title', type: 'text', label: 'Product title', placeholder: 'Aero Knit Running Jacket' },
      { name: 'brand', type: 'text', label: 'Brand', placeholder: 'Kora Studio' },
      { name: 'sku', type: 'text', label: 'SKU code', placeholder: 'APP-JK-901' },
      { name: 'categorySlug', type: 'select', label: 'Category', options: categories },
      {
        name: 'summary',
        type: 'text',
        label: 'Short summary',
        placeholder: 'One-line pitch shown in the buy box and bottom summary slider.',
        colSpan: 2,
      },
      {
        name: 'description',
        type: 'textarea',
        label: 'Full description',
        placeholder: 'Materials, features, sizing, and care guidance...',
        rows: 4,
        colSpan: 2,
      },
      {
        name: 'imagesText',
        type: 'textarea',
        label: 'Image URLs (one per line for multi-image gallery)',
        rows: 4,
        colSpan: 2,
      },
      { name: 'highlightsText', type: 'textarea', label: 'Key highlights (one per line)', rows: 3 },
      { name: 'tagsText', type: 'text', label: 'Search tags (comma separated)' },
      { name: 'sellerId', type: 'select', label: 'Primary Seller', options: sellers, colSpan: 2 },
      { name: 'price', type: 'number', label: 'Selling Price (USD base)', step: '0.01' },
      { name: 'mrp', type: 'number', label: 'MRP (USD base)', step: '0.01' },
      { name: 'stock', type: 'number', label: 'Stock qty', step: '1' },
      { name: 'deliveryDays', type: 'number', label: 'Delivery days', step: '1' },
      { name: 'isFeatured', type: 'checkbox', label: 'Feature on Home hero showcase' },
      { name: 'isSuggested', type: 'checkbox', label: 'Include in Suggested For You section' },
    ],
  });
}
