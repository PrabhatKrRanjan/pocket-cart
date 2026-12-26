import { z } from 'zod';
import { defineForm } from '@/components/form/types';

export const trackingUpdateSchema = z.object({
  status: z.enum([
    'PLACED',
    'CONFIRMED',
    'PACKED',
    'SHIPPED',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CANCELLED',
  ]),
  title: z.string().trim().optional().default(''),
  location: z.string().trim().min(2, 'Location is required.'),
  courierName: z.string().trim().optional().default(''),
  description: z.string().trim().optional().default(''),
});

export const trackingUpdateForm = defineForm({
  id: 'tracking-update-form',
  schema: trackingUpdateSchema,
  defaultValues: {
    status: 'PACKED',
    title: '',
    location: 'Bengaluru Fulfillment Hub',
    courierName: 'PocketExpress Air',
    description: '',
  },
  submitLabel: 'Update tracking',
  cancelLabel: 'Cancel',
  fields: [
    {
      name: 'status',
      type: 'select',
      label: 'Next tracking stage',
      options: [
        { value: 'CONFIRMED', label: 'Confirmed by Seller' },
        { value: 'PACKED', label: 'Packed & Sealed' },
        { value: 'SHIPPED', label: 'Shipped / In Transit' },
        { value: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
        { value: 'DELIVERED', label: 'Delivered' },
        { value: 'CANCELLED', label: 'Cancelled' },
      ],
    },
    { name: 'location', type: 'text', label: 'Checkpoint location', placeholder: 'Bengaluru Sort Hub' },
    { name: 'title', type: 'text', label: 'Custom headline (optional)', placeholder: 'Auto-filled if blank' },
    { name: 'courierName', type: 'text', label: 'Courier name', placeholder: 'PocketExpress Air' },
    {
      name: 'description',
      type: 'textarea',
      label: 'Customer-visible note (optional)',
      placeholder: 'Leave blank for default status description.',
      rows: 2,
    },
  ],
});

export const sellerSchema = z.object({
  name: z.string().trim().min(2, 'Seller name is required.'),
  tagline: z.string().trim().min(4, 'Add a short seller tagline.'),
  dispatchCity: z.string().trim().min(2, 'Dispatch city is required.'),
  returnPolicy: z.string().trim().min(3, 'Return policy is required.'),
  warrantySummary: z.string().trim().min(3, 'Warranty summary is required.'),
  verified: z.boolean().optional().default(true),
});

export const sellerForm = defineForm({
  id: 'seller-form',
  schema: sellerSchema,
  columns: 2,
  defaultValues: {
    name: '',
    tagline: 'Authorized brand merchant with same-day packing',
    dispatchCity: 'Bengaluru',
    returnPolicy: '7-day easy replacement & return',
    warrantySummary: '1-year seller protection',
    verified: true,
  },
  submitLabel: 'Add seller',
  cancelLabel: 'Cancel',
  fields: [
    { name: 'name', type: 'text', label: 'Seller name', placeholder: 'Apex Retail Hub' },
    { name: 'dispatchCity', type: 'text', label: 'Dispatch city', placeholder: 'Mumbai' },
    { name: 'tagline', type: 'text', label: 'Tagline', placeholder: 'Short trust statement', colSpan: 2 },
    { name: 'returnPolicy', type: 'text', label: 'Return policy' },
    { name: 'warrantySummary', type: 'text', label: 'Warranty summary' },
    { name: 'verified', type: 'checkbox', label: 'Mark as verified marketplace seller', colSpan: 2 },
  ],
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required.'),
  imageUrl: z.string().trim().url('Enter a valid image URL.'),
  bannerTag: z.string().trim().optional().default('New'),
  description: z.string().trim().max(260).optional().default(''),
  displayOrder: z.coerce.number().int().min(0).optional().default(10),
});

export const categoryForm = defineForm({
  id: 'category-form',
  schema: categorySchema,
  columns: 2,
  defaultValues: {
    name: '',
    imageUrl: 'https://picsum.photos/seed/new-category/800/600',
    bannerTag: 'New Season',
    description: '',
    displayOrder: 10,
  },
  submitLabel: 'Create category',
  cancelLabel: 'Cancel',
  fields: [
    { name: 'name', type: 'text', label: 'Category name', placeholder: 'Outdoor Gear' },
    { name: 'bannerTag', type: 'text', label: 'Ribbon tag', placeholder: 'Trending' },
    { name: 'imageUrl', type: 'text', label: 'Cover image URL', colSpan: 2 },
    { name: 'description', type: 'textarea', label: 'Description', rows: 2, colSpan: 2 },
    { name: 'displayOrder', type: 'number', label: 'Display order' },
  ],
});

export const importDummySchema = z.object({
  source: z.enum(['dummyjson', 'platzi']),
  limit: z.coerce.number().int().min(1).max(30),
  category: z.string().trim().optional().default(''),
});

export const importDummyForm = defineForm({
  id: 'import-dummy-form',
  schema: importDummySchema,
  columns: 2,
  defaultValues: {
    source: 'dummyjson',
    limit: 8,
    category: '',
  },
  submitLabel: 'Import products',
  fields: [
    {
      name: 'source',
      type: 'select',
      label: 'Dummy API source',
      options: [
        { value: 'dummyjson', label: 'DummyJSON (multi-image + reviews + specs)' },
        { value: 'platzi', label: 'Platzi Fake Store API (multi-image)' },
      ],
    },
    {
      name: 'limit',
      type: 'number',
      label: 'Number of products',
      hint: 'Between 1 and 30 items per batch',
    },
    {
      name: 'category',
      type: 'text',
      label: 'Category slug filter (DummyJSON only, optional)',
      placeholder: 'e.g. smartphones, fragrances, mens-shirts',
      colSpan: 2,
    },
  ],
});
