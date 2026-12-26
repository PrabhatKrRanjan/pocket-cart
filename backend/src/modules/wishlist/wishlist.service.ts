import { Types } from 'mongoose';
import { BadRequestError, NotFoundError } from '../../utils/AppError.js';
import type { ProductRepository } from '../product/product.repository.js';
import { toProductCardDTO } from '../product/product.types.js';
import type { SellerService } from '../seller/seller.service.js';
import type { WishlistRepository } from './wishlist.repository.js';
import type { WishlistItemDTO } from './wishlist.types.js';

export class WishlistService {
  constructor(
    private readonly repo: WishlistRepository,
    private readonly productRepo: ProductRepository,
    private readonly sellerService: SellerService,
  ) {}

  async getHydrated(userId: string): Promise<{ items: WishlistItemDTO[]; productIds: string[] }> {
    const doc = await this.repo.findLeanByUserId(userId);
    if (!doc || doc.items.length === 0) return { items: [], productIds: [] };

    const productIds = doc.items.map((item) => String(item.productId));
    const sellerIds = doc.items
      .map((item) => (item.sellerId ? String(item.sellerId) : null))
      .filter((v): v is string => Boolean(v));

    const [products, sellersMap] = await Promise.all([
      this.productRepo.findByIds(productIds),
      this.sellerService.getMapByIds(sellerIds),
    ]);

    const productMap = new Map(products.map((p) => [String(p._id), p]));
    const items: WishlistItemDTO[] = [];

    for (const entry of [...doc.items].reverse()) {
      const product = productMap.get(String(entry.productId));
      if (!product) continue;
      const sellerId = entry.sellerId ? String(entry.sellerId) : null;
      const seller = sellerId ? sellersMap.get(sellerId) : undefined;
      items.push({
        productId: String(entry.productId),
        sellerId: sellerId ?? toProductCardDTO(product).defaultSellerId,
        sellerName: seller?.name ?? null,
        addedAt: entry.addedAt.toISOString(),
        product: toProductCardDTO(product),
      });
    }

    return { items, productIds: items.map((i) => i.productId) };
  }

  async add(userId: string, productId: string, sellerId?: string): Promise<void> {
    if (!Types.ObjectId.isValid(productId)) throw new BadRequestError('Invalid product ID.');
    const product = await this.productRepo.findById(productId);
    if (!product) throw new NotFoundError('Product');

    const doc = await this.repo.findDocByUserId(userId);
    if (!doc) {
      await this.repo.createWithItem(userId, productId, sellerId);
      return;
    }

    if (!doc.items.some((i) => String(i.productId) === productId)) {
      doc.items.push({
        productId: new Types.ObjectId(productId),
        sellerId:
          sellerId && Types.ObjectId.isValid(sellerId) ? new Types.ObjectId(sellerId) : null,
        addedAt: new Date(),
      });
      await doc.save();
    }
  }

  async toggle(userId: string, productId: string, sellerId?: string) {
    if (!Types.ObjectId.isValid(productId)) throw new BadRequestError('Invalid product ID.');
    const product = await this.productRepo.findById(productId);
    if (!product) throw new NotFoundError('Product');

    const doc = await this.repo.findDocByUserId(userId);
    let wishlisted = true;

    if (!doc) {
      await this.repo.createWithItem(userId, productId, sellerId);
    } else {
      const idx = doc.items.findIndex((i) => String(i.productId) === productId);
      if (idx >= 0) {
        doc.items.splice(idx, 1);
        wishlisted = false;
      } else {
        doc.items.push({
          productId: new Types.ObjectId(productId),
          sellerId:
            sellerId && Types.ObjectId.isValid(sellerId) ? new Types.ObjectId(sellerId) : null,
          addedAt: new Date(),
        });
      }
      await doc.save();
    }

    const hydrated = await this.getHydrated(userId);
    return { wishlisted, ...hydrated };
  }

  async remove(userId: string, productId: string) {
    await this.repo.removeItem(userId, productId);
    return this.getHydrated(userId);
  }

  async resolveDefaultSellerId(productId: string, requestedSellerId?: string): Promise<string> {
    const product = await this.productRepo.findById(productId);
    if (!product) throw new NotFoundError('Product');
    const defaultOffer = [...product.sellerOffers]
      .filter((o) => o.active && o.stock > 0)
      .sort((a, b) => a.priceCents - b.priceCents)[0];
    const targetSellerId = requestedSellerId ?? (defaultOffer ? String(defaultOffer.sellerId) : '');
    if (!targetSellerId) throw new BadRequestError('This product is currently out of stock.');
    return targetSellerId;
  }
}
