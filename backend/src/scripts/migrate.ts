import type { Types } from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { logger } from '../config/logger.js';
import { RefreshTokenModel } from '../modules/auth/refreshToken.model.js';
import { CartModel } from '../modules/cart/cart.model.js';
import { CategoryModel } from '../modules/category/category.model.js';
import { ChatMessageModel } from '../modules/chat/chat.model.js';
import { OrderModel } from '../modules/order/order.model.js';
import { ProductModel } from '../modules/product/product.model.js';
import { ReviewModel } from '../modules/review/review.model.js';
import { SellerModel } from '../modules/seller/seller.model.js';
import { UserModel } from '../modules/user/user.model.js';
import { WishlistModel } from '../modules/wishlist/wishlist.model.js';
import { calcDiscountPercent, toCents } from '../utils/commerce.js';
import { createProductFromExternal, fetchExternalProducts } from '../utils/dummyImport.js';
import { hashPassword } from '../utils/password.js';
import { OFFLINE_FALLBACK_PRODUCTS, SEED_SELLERS } from './seedData.js';

const ALL_MODELS = [
  UserModel,
  RefreshTokenModel,
  CategoryModel,
  SellerModel,
  ProductModel,
  ReviewModel,
  ChatMessageModel,
  WishlistModel,
  CartModel,
  OrderModel,
] as const;

const TARGET_CATEGORIES: ReadonlyArray<{
  slug: string;
  name: string;
  parentGroup: string;
  tag: string;
  desc: string;
}> = [
  { slug: 'smartphones', name: 'Smartphones', parentGroup: 'Electronics', tag: 'Flagship', desc: '5G smartphones, crisp OLED panels, and pro camera arrays.' },
  { slug: 'laptops', name: 'Laptops & Tech', parentGroup: 'Electronics', tag: 'Pro Gear', desc: 'Ultrabooks and creator workstations across top brands.' },
  { slug: 'tablets', name: 'Tablets', parentGroup: 'Electronics', tag: 'New Drops', desc: 'Portable slate displays for work, sketching, and streaming.' },
  { slug: 'mobile-accessories', name: 'Tech Accessories', parentGroup: 'Electronics', tag: 'Daily Gear', desc: 'Chargers, wireless gear, audio buds, and device add-ons.' },
  { slug: 'mens-shirts', name: 'Menswear', parentGroup: 'Fashion', tag: 'Season Edit', desc: 'Tailored everyday shirts, layers, and crisp cotton staples.' },
  { slug: 'womens-dresses', name: "Women's Dresses", parentGroup: 'Fashion', tag: 'Trending', desc: 'Structured silhouettes, evening wear, and effortless prints.' },
  { slug: 'tops', name: 'Tops & Tees', parentGroup: 'Fashion', tag: 'Everyday', desc: 'Breathable casual tops and modern layering essentials.' },
  { slug: 'sunglasses', name: 'Eyewear', parentGroup: 'Fashion', tag: 'New Drops', desc: 'Polarized aviators, acetate frames, and UV400 shields.' },
  { slug: 'mens-shoes', name: "Men's Shoes", parentGroup: 'Footwear & Bags', tag: 'Bestsellers', desc: 'Sport runners, leather loafers, and daily sneakers.' },
  { slug: 'womens-shoes', name: "Women's Shoes", parentGroup: 'Footwear & Bags', tag: 'Curated', desc: 'Minimal heels, court sneakers, and comfort flats.' },
  { slug: 'womens-bags', name: 'Bags & Carry', parentGroup: 'Footwear & Bags', tag: 'Essentials', desc: 'Structured totes, satchels, and everyday carry bags.' },
  { slug: 'mens-watches', name: "Men's Watches", parentGroup: 'Footwear & Bags', tag: 'Curated', desc: 'Chronographs, steel dress watches, and leather timepieces.' },
  { slug: 'womens-watches', name: "Women's Watches", parentGroup: 'Footwear & Bags', tag: 'Refined', desc: 'Slim metallic dials, ceramic straps, and classic timepieces.' },
  { slug: 'womens-jewellery', name: 'Jewellery', parentGroup: 'Footwear & Bags', tag: 'Gift Edit', desc: 'Minimal hoops, layered necklaces, and polished accents.' },
  { slug: 'fragrances', name: 'Fragrances', parentGroup: 'Beauty & Care', tag: 'Signature', desc: 'Small-batch eau de parfum and crisp daily colognes.' },
  { slug: 'beauty', name: 'Beauty', parentGroup: 'Beauty & Care', tag: 'Top Rated', desc: 'Everyday makeup staples, palettes, and lip finishes.' },
  { slug: 'skin-care', name: 'Skincare', parentGroup: 'Beauty & Care', tag: 'Daily Ritual', desc: 'Hydrating cleansers, serums, and barrier-first care.' },
  { slug: 'home-decoration', name: 'Home & Decor', parentGroup: 'Home & Living', tag: 'Living', desc: 'Architectural accents, sculptures, and desk styling.' },
  { slug: 'furniture', name: 'Furniture', parentGroup: 'Home & Living', tag: 'Studio', desc: 'Minimal seating, wooden storage, and living essentials.' },
  { slug: 'kitchen-accessories', name: 'Kitchen Essentials', parentGroup: 'Home & Living', tag: 'Chef Picks', desc: 'Cookware, smart tools, and everyday dining pieces.' },
  { slug: 'sports-accessories', name: 'Sports & Fitness', parentGroup: 'Sports & Daily', tag: 'Active', desc: 'Training gear, match equipment, and outdoor essentials.' },
  { slug: 'groceries', name: 'Pantry & Daily', parentGroup: 'Sports & Daily', tag: 'Fresh', desc: 'Everyday kitchen staples, beverages, and pantry picks.' },
];

const FEATURED_SLUGS = new Set([
  'smartphones',
  'mens-watches',
  'mens-shoes',
  'laptops',
  'womens-bags',
  'sunglasses',
  'tablets',
  'sports-accessories',
]);

async function syncAllIndexes(): Promise<void> {
  await Promise.all(ALL_MODELS.map((model) => model.syncIndexes()));
}

async function backfillDefaults(): Promise<number> {
  const res = await UserModel.updateMany(
    { country: { $exists: false } },
    { $set: { country: 'IN', currency: 'INR' } },
  );
  return res.modifiedCount;
}

async function seedUsersAndSellers(): Promise<{
  userMap: Map<string, Types.ObjectId>;
  sellerIds: Types.ObjectId[];
}> {
  const demoPasswordHash = await hashPassword('PocketDemo@123');
  const demoUsers = [
    {
      name: 'Ananya Sharma',
      email: 'ananya@pocketcart.demo',
      role: 'CUSTOMER' as const,
      country: 'IN' as const,
      currency: 'INR' as const,
      phone: '+91 98765 43210',
      addresses: [
        {
          label: 'Home',
          fullName: 'Ananya Sharma',
          phone: '+91 98765 43210',
          line1: '42 Indiranagar 12th Main Road',
          line2: 'Indiranagar (Bangalore)',
          city: 'Bangalore',
          district: 'Bangalore',
          state: 'Karnataka',
          postalCode: '560038',
          country: 'India',
          isDefault: true,
        },
      ],
    },
    {
      name: 'Rohan Kulkarni',
      email: 'seller@pocketcart.demo',
      role: 'SELLER' as const,
      country: 'IN' as const,
      currency: 'INR' as const,
      phone: '+91 98111 22334',
      addresses: [],
    },
    {
      name: 'Prabhat Admin',
      email: 'admin@pocketcart.demo',
      role: 'ADMIN' as const,
      country: 'IN' as const,
      currency: 'INR' as const,
      phone: '+91 99000 11223',
      addresses: [],
    },
  ];

  const userMap = new Map<string, Types.ObjectId>();
  for (const u of demoUsers) {
    const doc = await UserModel.findOneAndUpdate(
      { email: u.email },
      { $setOnInsert: { ...u, passwordHash: demoPasswordHash } },
      { upsert: true, new: true },
    ).lean();
    if (doc) userMap.set(u.email, doc._id);
  }

  const sellerIds: Types.ObjectId[] = [];
  for (const seller of SEED_SELLERS) {
    const doc = await SellerModel.findOneAndUpdate(
      { slug: seller.slug },
      {
        $set: {
          ...seller,
          ownerUserId: seller.slug === 'northstar-direct' ? userMap.get('seller@pocketcart.demo') : null,
        },
      },
      { upsert: true, new: true },
    ).lean();
    if (doc) sellerIds.push(doc._id);
  }

  return { userMap, sellerIds };
}

async function seedLiveCatalog(sellerIds: Types.ObjectId[]): Promise<number> {
  let imported = 0;
  for (let cIdx = 0; cIdx < TARGET_CATEGORIES.length; cIdx += 1) {
    const cfg = TARGET_CATEGORIES[cIdx]!;
    const items = await fetchExternalProducts('dummyjson', 10, cfg.slug, 6_000).catch(() => []);
    if (items.length === 0) continue;

    const catDoc = await CategoryModel.findOneAndUpdate(
      { slug: cfg.slug },
      {
        $setOnInsert: {
          name: cfg.name,
          slug: cfg.slug,
          parentGroup: cfg.parentGroup,
          description: cfg.desc,
          imageUrl: items[0]!.thumbnail,
          bannerTag: cfg.tag,
          displayOrder: cIdx + 1,
          isFeatured: true,
        },
      },
      { upsert: true, new: true },
    ).lean();
    if (!catDoc) continue;

    for (let i = 0; i < items.length; i += 1) {
      const item = items[i]!;
      if (await ProductModel.exists({ externalSource: 'dummyjson', externalId: item.externalId })) continue;
      const rotatedSellerIds = sellerIds.map((_, k) => sellerIds[(i + k) % sellerIds.length]!);
      await createProductFromExternal({
        item,
        source: 'dummyjson',
        categoryId: catDoc._id,
        categorySlug: cfg.slug,
        categoryName: cfg.name,
        sellerIds: rotatedSellerIds,
        offerCount: 2 + (i % 3),
        isFeatured: i === 0 && FEATURED_SLUGS.has(cfg.slug),
        isSuggested: i === 0 || (i === 1 && cIdx % 2 === 0),
      });
      imported += 1;
    }
  }
  return imported;
}

async function seedOfflineFallback(sellerIds: Types.ObjectId[]): Promise<number> {
  let created = 0;
  for (const p of OFFLINE_FALLBACK_PRODUCTS) {
    const catDoc = await CategoryModel.findOneAndUpdate(
      { slug: p.categorySlug },
      {
        $setOnInsert: {
          name: p.categoryName,
          slug: p.categorySlug,
          parentGroup: p.parentGroup,
          description: `Curated ${p.categoryName.toLowerCase()} picks.`,
          imageUrl: p.images[0],
          bannerTag: 'Featured',
          displayOrder: 1,
          isFeatured: true,
        },
      },
      { upsert: true, new: true },
    ).lean();
    if (!catDoc) continue;

    const basePriceCents = toCents(p.price);
    const mrpCents = toCents(p.mrp);
    await ProductModel.findOneAndUpdate(
      { sku: p.sku },
      {
        $setOnInsert: {
          title: p.title,
          slug: p.slug,
          sku: p.sku,
          brand: p.brand,
          categoryId: catDoc._id,
          categorySlug: catDoc.slug,
          categoryName: catDoc.name,
          summary: p.description,
          description: p.description,
          highlights: ['Official brand warranty', '7-day easy replacement'],
          specs: [{ group: 'Overview', label: 'Brand', value: p.brand }],
          tags: [p.categorySlug],
          images: [...p.images],
          thumbnail: p.images[0],
          basePriceCents,
          mrpCents,
          discountPercent: calcDiscountPercent(basePriceCents, mrpCents),
          rating: 4.7,
          reviewCount: 0,
          totalStock: p.stock,
          isFeatured: true,
          isSuggested: true,
          externalSource: 'offline-seed',
          externalId: p.sku,
          sellerOffers: sellerIds.slice(0, 2).map((sellerId, idx) => ({
            sellerId,
            priceCents: basePriceCents + idx * 200,
            mrpCents,
            stock: Math.max(5, p.stock - idx * 4),
            deliveryDays: 2 + idx,
            shippingLabel: idx === 0 ? 'Free Express Delivery' : 'Standard Air',
            codAvailable: true,
            warranty: '1 year warranty',
            returnPolicy: '7-day replacement',
            active: true,
          })),
        },
      },
      { upsert: true },
    );
    created += 1;
  }
  return created;
}

async function migrate(): Promise<void> {
  const args = new Set(process.argv.slice(2));
  const indexesOnly = args.has('--indexes-only');
  const offline = args.has('--offline');

  await connectDatabase();
  await syncAllIndexes();
  const backfilledUsers = await backfillDefaults();

  let newlyImported = 0;
  if (!indexesOnly) {
    const { sellerIds } = await seedUsersAndSellers();
    if (!offline) {
      newlyImported = await seedLiveCatalog(sellerIds);
    }
    if ((await ProductModel.countDocuments()) === 0) {
      newlyImported += await seedOfflineFallback(sellerIds);
    }
  }

  const [users, sellers, categories, products, orders] = await Promise.all([
    UserModel.countDocuments(),
    SellerModel.countDocuments(),
    CategoryModel.countDocuments(),
    ProductModel.countDocuments(),
    OrderModel.countDocuments(),
  ]);

  logger.info(
    {
      mode: indexesOnly ? 'indexes-only' : offline ? 'offline-seed' : 'full-migrate',
      modelsIndexed: ALL_MODELS.length,
      backfilledUsers,
      newlyImported,
      counts: { users, sellers, categories, products, orders },
    },
    'PocketCart database migration completed',
  );

  await disconnectDatabase();
}

migrate().catch((err) => {
  logger.error({ err }, 'Database migration failed');
  process.exit(1);
});
