import { Types, type FilterQuery, type SortOrder } from 'mongoose';
import { toSkipLimit } from '../../utils/pagination.js';
import { ProductModel, type ProductEntity } from './product.model.js';
import type { ListProductsQuery } from './product.validation.js';

const SORT_MAP: Record<ListProductsQuery['sort'], Record<string, SortOrder>> = {
  featured: { isFeatured: -1, rating: -1, createdAt: -1 },
  price_asc: { basePriceCents: 1, rating: -1 },
  price_desc: { basePriceCents: -1, rating: -1 },
  rating: { rating: -1, reviewCount: -1 },
  newest: { createdAt: -1 },
  discount: { discountPercent: -1, rating: -1 },
};

export class ProductRepository {
  async list(query: ListProductsQuery): Promise<{ items: ProductEntity[]; total: number }> {
    const filter: FilterQuery<ProductEntity> = {};

    if (query.q) {
      const escaped = query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ title: regex }, { brand: regex }, { categoryName: regex }, { tags: regex }];
    }
    if (query.category) filter.categorySlug = query.category;
    if (query.brand) {
      filter.brand = new RegExp(`^${query.brand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    }
    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      filter.basePriceCents = {};
      if (query.minPrice !== undefined) {
        (filter.basePriceCents as Record<string, number>).$gte = Math.round(query.minPrice * 100);
      }
      if (query.maxPrice !== undefined) {
        (filter.basePriceCents as Record<string, number>).$lte = Math.round(query.maxPrice * 100);
      }
    }
    if (query.minRating !== undefined) filter.rating = { $gte: query.minRating };
    if (query.inStock) filter.totalStock = { $gt: 0 };
    if (query.featured !== undefined) filter.isFeatured = query.featured;
    if (query.suggested !== undefined) filter.isSuggested = query.suggested;

    const { skip, limit } = toSkipLimit({ page: query.page, limit: query.limit });
    const sort = SORT_MAP[query.sort] ?? SORT_MAP.featured;

    const [items, total] = await Promise.all([
      ProductModel.find(filter).sort(sort).skip(skip).limit(limit).lean<ProductEntity[]>(),
      ProductModel.countDocuments(filter),
    ]);
    return { items, total };
  }

  async findBySlugOrId(slugOrId: string): Promise<ProductEntity | null> {
    if (Types.ObjectId.isValid(slugOrId)) {
      const byId = await ProductModel.findById(slugOrId).lean<ProductEntity | null>();
      if (byId) return byId;
    }
    return ProductModel.findOne({ slug: slugOrId.toLowerCase() }).lean<ProductEntity | null>();
  }

  async findById(id: string): Promise<ProductEntity | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    return ProductModel.findById(id).lean<ProductEntity | null>();
  }

  async findByIds(ids: string[]): Promise<ProductEntity[]> {
    const valid = ids.filter((id) => Types.ObjectId.isValid(id));
    if (valid.length === 0) return [];
    return ProductModel.find({ _id: { $in: valid } }).lean<ProductEntity[]>();
  }

  async findByCategorySlug(slug: string, limit = 10): Promise<ProductEntity[]> {
    return ProductModel.find({ categorySlug: slug })
      .sort({ isFeatured: -1, rating: -1 })
      .limit(limit)
      .lean<ProductEntity[]>();
  }

  async findFeatured(limit = 12): Promise<ProductEntity[]> {
    return ProductModel.find({ isFeatured: true })
      .sort({ rating: -1, discountPercent: -1 })
      .limit(limit)
      .lean<ProductEntity[]>();
  }

  async findSuggested(limit = 12): Promise<ProductEntity[]> {
    return ProductModel.find({ isSuggested: true })
      .sort({ discountPercent: -1, rating: -1 })
      .limit(limit)
      .lean<ProductEntity[]>();
  }

  async findTrendingDeals(limit = 14): Promise<ProductEntity[]> {
    return ProductModel.find({ totalStock: { $gt: 0 } })
      .sort({ discountPercent: -1, rating: -1 })
      .limit(limit)
      .lean<ProductEntity[]>();
  }

  async findRecommendations(product: ProductEntity): Promise<{
    similar: ProductEntity[];
    boughtTogether: ProductEntity[];
  }> {
    const [similar, boughtTogether] = await Promise.all([
      ProductModel.find({
        _id: { $ne: product._id },
        $or: [{ categorySlug: product.categorySlug }, { brand: product.brand }, { tags: { $in: product.tags } }],
      })
        .sort({ rating: -1 })
        .limit(10)
        .lean<ProductEntity[]>(),
      ProductModel.find({
        _id: { $ne: product._id },
        categorySlug: { $ne: product.categorySlug },
        totalStock: { $gt: 0 },
      })
        .sort({ isSuggested: -1, rating: -1 })
        .limit(4)
        .lean<ProductEntity[]>(),
    ]);
    return { similar, boughtTogether };
  }

  async listBrands(): Promise<string[]> {
    const brands = await ProductModel.distinct('brand');
    return (brands as string[]).sort((a, b) => a.localeCompare(b));
  }

  async searchSuggestions(q: string, limit = 6): Promise<{
    products: ProductEntity[];
    categories: Array<{ slug: string; name: string; count: number }>;
    brands: string[];
  }> {
    const trimmed = q.trim();
    if (!trimmed) {
      const top = await ProductModel.find({ totalStock: { $gt: 0 } })
        .sort({ isFeatured: -1, rating: -1 })
        .limit(limit)
        .lean<ProductEntity[]>();
      return { products: top, categories: [], brands: [] };
    }

    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    const [products, catAgg, brandDocs] = await Promise.all([
      ProductModel.find({
        $or: [{ title: regex }, { brand: regex }, { categoryName: regex }, { tags: regex }],
      })
        .sort({ isFeatured: -1, rating: -1 })
        .limit(limit)
        .lean<ProductEntity[]>(),
      ProductModel.aggregate<{ _id: { slug: string; name: string }; count: number }>([
        { $match: { $or: [{ categoryName: regex }, { categorySlug: regex }, { title: regex }] } },
        { $group: { _id: { slug: '$categorySlug', name: '$categoryName' }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 4 },
      ]),
      ProductModel.distinct('brand', { brand: regex }),
    ]);

    return {
      products,
      categories: catAgg.map((c) => ({ slug: c._id.slug, name: c._id.name, count: c.count })),
      brands: (brandDocs as string[]).slice(0, 4),
    };
  }

  async create(
    data: Omit<ProductEntity, '_id' | 'createdAt' | 'updatedAt'>,
  ): Promise<ProductEntity> {
    const doc = await ProductModel.create(data);
    return doc.toObject() as ProductEntity;
  }

  async update(
    id: string,
    patch: Partial<Omit<ProductEntity, '_id' | 'createdAt' | 'updatedAt'>>,
  ): Promise<ProductEntity | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    return ProductModel.findByIdAndUpdate(id, { $set: patch }, { new: true }).lean<ProductEntity | null>();
  }

  async delete(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) return false;
    const res = await ProductModel.findByIdAndDelete(id);
    return Boolean(res);
  }

  async decrementSellerStock(productId: string, sellerId: string, quantity: number): Promise<boolean> {
    const res = await ProductModel.updateOne(
      {
        _id: productId,
        sellerOffers: {
          $elemMatch: { sellerId: new Types.ObjectId(sellerId), stock: { $gte: quantity }, active: true },
        },
      },
      {
        $inc: { 'sellerOffers.$.stock': -quantity, totalStock: -quantity },
      },
    );
    return res.modifiedCount === 1;
  }

  async incrementSellerStock(productId: string, sellerId: string, quantity: number): Promise<void> {
    await ProductModel.updateOne(
      { _id: productId, 'sellerOffers.sellerId': new Types.ObjectId(sellerId) },
      { $inc: { 'sellerOffers.$.stock': quantity, totalStock: quantity } },
    );
  }

  async updateRatingStats(productId: string, rating: number, reviewCount: number): Promise<void> {
    await ProductModel.updateOne({ _id: productId }, { $set: { rating, reviewCount } });
  }

  async countAll(): Promise<number> {
    return ProductModel.countDocuments();
  }

  async countLowStock(threshold = 8): Promise<number> {
    return ProductModel.countDocuments({ totalStock: { $lte: threshold } });
  }

  async countByCategorySlug(): Promise<Map<string, number>> {
    const rows = await ProductModel.aggregate<{ _id: string; count: number }>([
      { $group: { _id: '$categorySlug', count: { $sum: 1 } } },
    ]);
    return new Map(rows.map((r) => [r._id, r.count]));
  }

  async existsByExternal(source: string, externalId: string): Promise<boolean> {
    const found = await ProductModel.exists({ externalSource: source, externalId });
    return Boolean(found);
  }
}
