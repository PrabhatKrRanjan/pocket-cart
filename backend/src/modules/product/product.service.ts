import { Types } from 'mongoose';
import { BadRequestError, NotFoundError } from '../../utils/AppError.js';
import { calcDiscountPercent, slugify, toCents } from '../../utils/commerce.js';
import type { PageMeta } from '../../utils/ApiResponse.js';
import { buildMeta } from '../../utils/pagination.js';
import type { CategoryService } from '../category/category.service.js';
import type { CategoryRepository } from '../category/category.repository.js';
import type { SellerService } from '../seller/seller.service.js';
import type { ProductEntity, SellerOfferSubdoc } from './product.model.js';
import type { ProductRepository } from './product.repository.js';
import {
  toProductCardDTO,
  toProductDetailDTO,
  type ProductCardDTO,
  type ProductDetailDTO,
} from './product.types.js';
import type { CreateProductInput, ListProductsQuery } from './product.validation.js';

function computePricingAndStock(offers: SellerOfferSubdoc[]) {
  const active = offers.filter((o) => o.active);
  const cheapest = [...active].sort((a, b) => a.priceCents - b.priceCents)[0] ?? offers[0];
  const basePriceCents = cheapest?.priceCents ?? 0;
  const mrpCents = Math.max(cheapest?.mrpCents ?? basePriceCents, basePriceCents);
  const discountPercent = calcDiscountPercent(basePriceCents, mrpCents);
  const totalStock = active.reduce((sum, o) => sum + Math.max(0, o.stock), 0);
  return { basePriceCents, mrpCents, discountPercent, totalStock };
}

export class ProductService {
  constructor(
    private readonly repo: ProductRepository,
    private readonly categoryRepo: CategoryRepository,
    private readonly categoryService: CategoryService,
    private readonly sellerService: SellerService,
  ) {}

  async list(
    query: ListProductsQuery,
  ): Promise<{ items: ProductCardDTO[]; meta: PageMeta; brands: string[] }> {
    const [{ items, total }, brands] = await Promise.all([
      this.repo.list(query),
      this.repo.listBrands(),
    ]);
    return {
      items: items.map(toProductCardDTO),
      meta: buildMeta({ page: query.page, limit: query.limit }, total),
      brands,
    };
  }

  async getHomeFeed() {
    const [categories, featured, trendingDeals, suggested, sellers] = await Promise.all([
      this.categoryService.list(),
      this.repo.findFeatured(12),
      this.repo.findTrendingDeals(16),
      this.repo.findSuggested(12),
      this.sellerService.list(),
    ]);

    const categoryShelves = await Promise.all(
      categories.slice(0, 8).map(async (cat) => {
        const products = await this.repo.findByCategorySlug(cat.slug, 10);
        return { category: cat, products: products.map(toProductCardDTO) };
      }),
    );

    return {
      categories,
      featured: featured.map(toProductCardDTO),
      trendingDeals: trendingDeals.map(toProductCardDTO),
      suggested: suggested.map(toProductCardDTO),
      categoryShelves: categoryShelves.filter((shelf) => shelf.products.length > 0),
      sellers,
    };
  }

  async suggest(q: string, limit = 6) {
    const { products, categories, brands } = await this.repo.searchSuggestions(q, limit);
    return {
      query: q,
      products: products.map(toProductCardDTO),
      categories,
      brands,
    };
  }

  async getDetail(slugOrId: string): Promise<ProductDetailDTO> {
    const product = await this.repo.findBySlugOrId(slugOrId);
    if (!product) throw new NotFoundError('Product');
    const sellerIds = product.sellerOffers.map((o) => String(o.sellerId));
    const sellersMap = await this.sellerService.getMapByIds(sellerIds);
    return toProductDetailDTO(product, sellersMap);
  }

  async getEntity(id: string): Promise<ProductEntity> {
    const product = await this.repo.findById(id);
    if (!product) throw new NotFoundError('Product');
    return product;
  }

  async getRecommendations(idOrSlug: string) {
    const product = await this.repo.findBySlugOrId(idOrSlug);
    if (!product) throw new NotFoundError('Product');
    const { similar, boughtTogether } = await this.repo.findRecommendations(product);
    return {
      similar: similar.map(toProductCardDTO),
      boughtTogether: boughtTogether.map(toProductCardDTO),
    };
  }

  async create(input: CreateProductInput, createdByUserId?: string): Promise<ProductDetailDTO> {
    const category = await this.categoryRepo.findBySlug(input.categorySlug);
    if (!category) throw new BadRequestError(`Category "${input.categorySlug}" does not exist.`);

    const sellerOffers: SellerOfferSubdoc[] = input.sellerOffers.map((o) => {
      if (!Types.ObjectId.isValid(o.sellerId)) {
        throw new BadRequestError(`Invalid seller ID: ${o.sellerId}`);
      }
      const priceCents = toCents(o.price);
      const mrpCents = Math.max(toCents(o.mrp), priceCents);
      return {
        sellerId: new Types.ObjectId(o.sellerId),
        priceCents,
        mrpCents,
        stock: o.stock,
        deliveryDays: o.deliveryDays,
        shippingLabel: o.shippingLabel,
        codAvailable: o.codAvailable,
        warranty: o.warranty,
        returnPolicy: o.returnPolicy,
        active: o.active,
      };
    });

    const stats = computePricingAndStock(sellerOffers);
    const baseSlug = input.slug ? slugify(input.slug) : slugify(`${input.brand}-${input.title}`);
    const uniqueSlug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;

    const created = await this.repo.create({
      title: input.title,
      slug: uniqueSlug,
      sku: input.sku.toUpperCase(),
      brand: input.brand,
      categoryId: category._id,
      categorySlug: category.slug,
      categoryName: category.name,
      summary: input.summary,
      description: input.description,
      highlights: input.highlights,
      specs: input.specs,
      tags: input.tags.map((t) => t.toLowerCase()),
      images: input.images,
      thumbnail: input.thumbnail ?? input.images[0] ?? '',
      ...stats,
      rating: 4.5,
      reviewCount: 0,
      isFeatured: input.isFeatured,
      isSuggested: input.isSuggested,
      externalSource: null,
      externalId: null,
      sellerOffers,
      createdByUserId: createdByUserId ? new Types.ObjectId(createdByUserId) : null,
    });

    const sellersMap = await this.sellerService.getMapByIds(
      created.sellerOffers.map((o) => String(o.sellerId)),
    );
    return toProductDetailDTO(created, sellersMap);
  }

  async update(id: string, input: Partial<CreateProductInput>): Promise<ProductDetailDTO> {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundError('Product');

    const patch: Partial<Omit<ProductEntity, '_id' | 'createdAt' | 'updatedAt'>> = {};

    if (input.title !== undefined) patch.title = input.title;
    if (input.sku !== undefined) patch.sku = input.sku.toUpperCase();
    if (input.brand !== undefined) patch.brand = input.brand;
    if (input.summary !== undefined) patch.summary = input.summary;
    if (input.description !== undefined) patch.description = input.description;
    if (input.highlights !== undefined) patch.highlights = input.highlights;
    if (input.specs !== undefined) patch.specs = input.specs;
    if (input.tags !== undefined) patch.tags = input.tags.map((t) => t.toLowerCase());
    if (input.images !== undefined) {
      patch.images = input.images;
      patch.thumbnail = input.thumbnail ?? input.images[0] ?? existing.thumbnail;
    } else if (input.thumbnail !== undefined) {
      patch.thumbnail = input.thumbnail;
    }
    if (input.isFeatured !== undefined) patch.isFeatured = input.isFeatured;
    if (input.isSuggested !== undefined) patch.isSuggested = input.isSuggested;

    if (input.categorySlug !== undefined) {
      const category = await this.categoryRepo.findBySlug(input.categorySlug);
      if (!category) throw new BadRequestError(`Category "${input.categorySlug}" does not exist.`);
      patch.categoryId = category._id;
      patch.categorySlug = category.slug;
      patch.categoryName = category.name;
    }

    if (input.sellerOffers !== undefined) {
      const sellerOffers: SellerOfferSubdoc[] = input.sellerOffers.map((o) => {
        if (!Types.ObjectId.isValid(o.sellerId)) {
          throw new BadRequestError(`Invalid seller ID: ${o.sellerId}`);
        }
        const priceCents = toCents(o.price);
        const mrpCents = Math.max(toCents(o.mrp), priceCents);
        return {
          sellerId: new Types.ObjectId(o.sellerId),
          priceCents,
          mrpCents,
          stock: o.stock,
          deliveryDays: o.deliveryDays,
          shippingLabel: o.shippingLabel,
          codAvailable: o.codAvailable,
          warranty: o.warranty,
          returnPolicy: o.returnPolicy,
          active: o.active,
        };
      });
      patch.sellerOffers = sellerOffers;
      Object.assign(patch, computePricingAndStock(sellerOffers));
    }

    const updated = await this.repo.update(id, patch);
    if (!updated) throw new NotFoundError('Product');
    const sellersMap = await this.sellerService.getMapByIds(
      updated.sellerOffers.map((o) => String(o.sellerId)),
    );
    return toProductDetailDTO(updated, sellersMap);
  }

  async delete(id: string): Promise<void> {
    const deleted = await this.repo.delete(id);
    if (!deleted) throw new NotFoundError('Product');
  }

  async countAll(): Promise<number> {
    return this.repo.countAll();
  }

  async countLowStock(threshold = 8): Promise<number> {
    return this.repo.countLowStock(threshold);
  }

  async existsByExternal(source: string, externalId: string): Promise<boolean> {
    return this.repo.existsByExternal(source, externalId);
  }
}
