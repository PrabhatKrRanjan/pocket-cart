import type { Types } from 'mongoose';
import { ProductModel } from '../modules/product/product.model.js';
import { ReviewModel } from '../modules/review/review.model.js';
import { calcDiscountPercent, slugify, toCents } from './commerce.js';
import { fetchJsonWithTimeout } from './http.js';

export interface DummyJsonProduct {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage?: number;
  rating?: number;
  stock?: number;
  tags?: string[];
  brand?: string;
  sku?: string;
  warrantyInformation?: string;
  shippingInformation?: string;
  returnPolicy?: string;
  weight?: number;
  dimensions?: { width: number; height: number; depth: number };
  images?: string[];
  thumbnail?: string;
  reviews?: Array<{ rating: number; comment: string; reviewerName: string }>;
}

interface PlatziProduct {
  id: number;
  title: string;
  price: number;
  description: string;
  category?: { name?: string; slug?: string; image?: string };
  images?: string[];
}

export interface NormalizedExternalProduct {
  externalId: string;
  title: string;
  brand: string;
  categoryName: string;
  categorySlug: string;
  categoryImage: string;
  description: string;
  price: number;
  discountPercentage: number;
  stock: number;
  sku: string;
  images: string[];
  thumbnail: string;
  tags: string[];
  warranty: string;
  shippingInfo: string;
  returnPolicy: string;
  rating: number;
  weight?: number;
  dimensions?: { width: number; height: number; depth: number };
  reviews: Array<{ rating: number; comment: string; reviewerName: string }>;
}

export function cleanImageUrls(urls: string[]): string[] {
  return Array.from(
    new Set(
      urls
        .map((u) => u.replace(/^["[\]]+|["[\]]+$/g, '').trim())
        .filter((u) => u.startsWith('http://') || u.startsWith('https://')),
    ),
  );
}

export function formatSlugTitle(slug: string): string {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function normalizeDummyJsonProduct(p: DummyJsonProduct): NormalizedExternalProduct {
  const images = cleanImageUrls([...(p.images ?? []), ...(p.thumbnail ? [p.thumbnail] : [])]);
  const categorySlug = slugify(p.category || 'general');
  return {
    externalId: `dj-${p.id}`,
    title: p.title,
    brand: p.brand ?? 'PocketCart Select',
    categoryName: formatSlugTitle(p.category || 'general'),
    categorySlug,
    categoryImage: images[0] ?? 'https://picsum.photos/seed/cat/800/600',
    description: p.description,
    price: p.price,
    discountPercentage: p.discountPercentage ?? 12,
    stock: p.stock ?? 20,
    sku: (p.sku ?? `DJ-${p.id}`).toUpperCase(),
    images: images.length > 0 ? images : ['https://picsum.photos/seed/product/800/800'],
    thumbnail: p.thumbnail ?? images[0] ?? 'https://picsum.photos/seed/product/800/800',
    tags: p.tags ?? [categorySlug],
    warranty: p.warrantyInformation ?? '1 year brand warranty',
    shippingInfo: p.shippingInformation ?? 'Ships within 24 hours',
    returnPolicy: p.returnPolicy ?? '7-day easy replacement',
    rating: Number((p.rating ?? 4.4).toFixed(1)),
    weight: p.weight,
    dimensions: p.dimensions,
    reviews: p.reviews ?? [],
  };
}

export function normalizePlatziProduct(p: PlatziProduct): NormalizedExternalProduct {
  const images = cleanImageUrls(p.images ?? []);
  const categoryName = p.category?.name ?? 'Lifestyle';
  const categorySlug = slugify(p.category?.slug ?? categoryName);
  return {
    externalId: `pz-${p.id}`,
    title: p.title,
    brand: 'Studio Edition',
    categoryName,
    categorySlug,
    categoryImage:
      cleanImageUrls([p.category?.image ?? ''])[0] ??
      images[0] ??
      'https://picsum.photos/seed/platzi/800/600',
    description: p.description,
    price: Math.max(9, p.price),
    discountPercentage: 15,
    stock: 25,
    sku: `PZ-${p.id}`,
    images: images.length > 0 ? images : ['https://picsum.photos/seed/platzi-p/800/800'],
    thumbnail: images[0] ?? 'https://picsum.photos/seed/platzi-p/800/800',
    tags: [categorySlug, 'imported'],
    warranty: '1 year seller warranty',
    shippingInfo: 'Ships within 24 hours',
    returnPolicy: '7-day easy return',
    rating: 4.5,
    reviews: [],
  };
}

export async function fetchExternalProducts(
  source: 'dummyjson' | 'platzi',
  limit: number,
  category?: string,
  timeoutMs = 8_000,
): Promise<NormalizedExternalProduct[]> {
  if (source === 'dummyjson') {
    const url = category
      ? `https://dummyjson.com/products/category/${encodeURIComponent(category)}?limit=${limit}`
      : `https://dummyjson.com/products?limit=${limit}`;
    const res = await fetchJsonWithTimeout<{ products?: DummyJsonProduct[] }>(url, timeoutMs);
    if (!res.ok || !res.data) throw new Error(`DummyJSON returned HTTP ${res.status}.`);
    return (res.data.products ?? []).map(normalizeDummyJsonProduct);
  }

  const url = `https://api.escuelajs.co/api/v1/products?limit=${limit}&offset=0`;
  const res = await fetchJsonWithTimeout<PlatziProduct[]>(url, timeoutMs);
  if (!res.ok || !res.data) throw new Error(`Platzi API returned HTTP ${res.status}.`);
  return (res.data ?? []).map(normalizePlatziProduct);
}

export async function createProductFromExternal(params: {
  item: NormalizedExternalProduct;
  source: 'dummyjson' | 'platzi';
  categoryId: Types.ObjectId;
  categorySlug: string;
  categoryName: string;
  sellerIds: Types.ObjectId[];
  offerCount?: number;
  isFeatured?: boolean;
  isSuggested?: boolean;
  createdByUserId?: Types.ObjectId | null;
}) {
  const { item, source, categoryId, categorySlug, categoryName, sellerIds } = params;
  const basePriceCents = toCents(item.price);
  const mrpCents = Math.max(
    basePriceCents + 200,
    Math.round(basePriceCents / Math.max(0.25, 1 - item.discountPercentage / 100)),
  );
  const picked = sellerIds.slice(0, Math.min(params.offerCount ?? 3, sellerIds.length));
  const sellerOffers = picked.map((sellerId, idx) => {
    const priceCents = basePriceCents + idx * (idx === 0 ? 0 : 150);
    return {
      sellerId,
      priceCents,
      mrpCents: Math.max(mrpCents, priceCents + 200),
      stock: Math.max(6, item.stock + idx * 3),
      deliveryDays: 2 + idx,
      shippingLabel: idx === 0 ? 'Free Express Delivery' : 'Standard Tracked Air',
      codAvailable: true,
      warranty: item.warranty,
      returnPolicy: item.returnPolicy,
      active: true,
    };
  });

  const specs = [
    { group: 'Overview', label: 'Brand', value: item.brand },
    { group: 'Overview', label: 'Category', value: categoryName },
    { group: 'Protection', label: 'Warranty', value: item.warranty },
    { group: 'Protection', label: 'Returns', value: item.returnPolicy },
    { group: 'Delivery', label: 'Dispatch', value: item.shippingInfo },
    ...(item.weight ? [{ group: 'Build', label: 'Weight', value: `${item.weight}00 g` }] : []),
    ...(item.dimensions
      ? [
          {
            group: 'Build',
            label: 'Dimensions',
            value: `${item.dimensions.width} × ${item.dimensions.height} × ${item.dimensions.depth} cm`,
          },
        ]
      : []),
  ];

  const created = await ProductModel.create({
    title: item.title,
    slug: `${slugify(item.title)}-${item.externalId}`,
    sku: item.sku,
    brand: item.brand,
    categoryId,
    categorySlug,
    categoryName,
    summary: item.description.slice(0, 180),
    description: item.description,
    highlights: [
      item.warranty,
      item.returnPolicy,
      `Available from ${sellerOffers.length} verified sellers`,
      item.shippingInfo,
    ],
    specs,
    tags: item.tags,
    images: item.images,
    thumbnail: item.thumbnail,
    basePriceCents,
    mrpCents,
    discountPercent: calcDiscountPercent(basePriceCents, mrpCents),
    rating: item.rating,
    reviewCount: item.reviews.length,
    totalStock: sellerOffers.reduce((sum, o) => sum + o.stock, 0),
    isFeatured: params.isFeatured ?? false,
    isSuggested: params.isSuggested ?? false,
    externalSource: source,
    externalId: item.externalId,
    sellerOffers,
    createdByUserId: params.createdByUserId ?? null,
  });

  if (item.reviews.length > 0) {
    await ReviewModel.insertMany(
      item.reviews.map((rev) => ({
        productId: created._id,
        userId: null,
        reviewerName: rev.reviewerName,
        rating: Math.min(5, Math.max(1, Math.round(rev.rating))),
        title: rev.rating >= 4 ? 'Great build & finish' : 'Honest feedback',
        comment: rev.comment,
        verifiedPurchase: true,
        helpfulCount: 2 + Math.floor(Math.random() * 14),
        helpfulBy: [],
      })),
    );
  }

  return created;
}
