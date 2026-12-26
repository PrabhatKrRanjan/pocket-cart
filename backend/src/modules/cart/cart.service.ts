import { Types } from 'mongoose';
import { COUPON_RULES } from '../../config/constants.js';
import { BadRequestError, ConflictError, NotFoundError } from '../../utils/AppError.js';
import { calcDiscountPercent } from '../../utils/commerce.js';
import type { ProductRepository } from '../product/product.repository.js';
import type { SellerService } from '../seller/seller.service.js';
import type { WishlistService } from '../wishlist/wishlist.service.js';
import type { CartRepository } from './cart.repository.js';
import { calculatePricing, type HydratedCartItem, type PricingSummary } from './cart.types.js';

export class CartService {
  constructor(
    private readonly repo: CartRepository,
    private readonly productRepo: ProductRepository,
    private readonly sellerService: SellerService,
    private readonly wishlistService: WishlistService,
  ) {}

  async getHydrated(userId: string): Promise<{
    items: HydratedCartItem[];
    pricing: PricingSummary;
    availableCoupons: Array<{ code: string; label: string }>;
  }> {
    const cart = await this.repo.findLeanByUserId(userId);
    const availableCoupons = Object.values(COUPON_RULES).map((r) => ({
      code: r.code,
      label: r.label,
    }));

    if (!cart || cart.items.length === 0) {
      return { items: [], pricing: calculatePricing([], null), availableCoupons };
    }

    const [products, sellersMap] = await Promise.all([
      this.productRepo.findByIds(cart.items.map((i) => String(i.productId))),
      this.sellerService.getMapByIds(cart.items.map((i) => String(i.sellerId))),
    ]);
    const productMap = new Map(products.map((p) => [String(p._id), p]));

    const items: HydratedCartItem[] = [];
    for (const entry of cart.items) {
      const product = productMap.get(String(entry.productId));
      if (!product) continue;
      const offer =
        product.sellerOffers.find((o) => String(o.sellerId) === String(entry.sellerId)) ??
        product.sellerOffers[0];
      if (!offer) continue;

      const seller = sellersMap.get(String(offer.sellerId));
      const unitPriceCents = offer.priceCents;
      const mrpCents = Math.max(offer.mrpCents, unitPriceCents);
      items.push({
        productId: String(product._id),
        slug: product.slug,
        title: product.title,
        brand: product.brand,
        thumbnail: product.thumbnail,
        sellerId: String(offer.sellerId),
        sellerName: seller?.name ?? 'Verified Seller',
        sellerRating: seller?.rating ?? 4.5,
        deliveryDays: offer.deliveryDays,
        warranty: offer.warranty,
        returnPolicy: offer.returnPolicy,
        quantity: Math.min(entry.quantity, Math.max(1, offer.stock)),
        availableStock: offer.stock,
        unitPriceCents,
        mrpCents,
        lineTotalCents: unitPriceCents * entry.quantity,
        discountPercent: calcDiscountPercent(unitPriceCents, mrpCents),
      });
    }

    return { items, pricing: calculatePricing(items, cart.couponCode), availableCoupons };
  }

  async addItem(userId: string, productId: string, sellerId: string, quantity: number) {
    if (!Types.ObjectId.isValid(productId) || !Types.ObjectId.isValid(sellerId)) {
      throw new BadRequestError('Invalid product or seller ID.');
    }
    const product = await this.productRepo.findById(productId);
    if (!product) throw new NotFoundError('Product');
    const offer = product.sellerOffers.find((o) => String(o.sellerId) === sellerId && o.active);
    if (!offer) throw new NotFoundError('Seller offer');
    if (offer.stock < quantity) {
      throw new ConflictError(`Only ${offer.stock} unit(s) available from this seller.`);
    }

    const cart = await this.repo.findDocByUserId(userId);
    if (!cart) {
      await this.repo.createWithItem(userId, productId, sellerId, quantity);
    } else {
      const existing = cart.items.find(
        (i) => String(i.productId) === productId && String(i.sellerId) === sellerId,
      );
      if (existing) {
        const nextQty = existing.quantity + quantity;
        if (nextQty > Math.min(20, offer.stock)) {
          throw new ConflictError(`Maximum available quantity is ${Math.min(20, offer.stock)}.`);
        }
        existing.quantity = nextQty;
      } else {
        cart.items.push({
          productId: new Types.ObjectId(productId),
          sellerId: new Types.ObjectId(sellerId),
          quantity,
          addedAt: new Date(),
        });
      }
      await cart.save();
    }

    return this.getHydrated(userId);
  }

  async updateItemQty(userId: string, productId: string, sellerId: string, quantity: number) {
    const product = await this.productRepo.findById(productId);
    if (!product) throw new NotFoundError('Product');
    const offer = product.sellerOffers.find((o) => String(o.sellerId) === sellerId);
    if (!offer) throw new NotFoundError('Seller offer');
    if (quantity > offer.stock) {
      throw new ConflictError(`Only ${offer.stock} unit(s) available in stock.`);
    }

    const cart = await this.repo.findDocByUserId(userId);
    if (!cart) throw new NotFoundError('Cart');
    const item = cart.items.find(
      (i) => String(i.productId) === productId && String(i.sellerId) === sellerId,
    );
    if (!item) throw new NotFoundError('Cart item');
    item.quantity = quantity;
    await cart.save();
    return this.getHydrated(userId);
  }

  async removeItem(userId: string, productId: string, sellerId?: string) {
    await this.repo.removeItem(userId, productId, sellerId);
    return this.getHydrated(userId);
  }

  async moveToWishlist(userId: string, productId: string, sellerId?: string) {
    await this.wishlistService.add(userId, productId, sellerId);
    const cart = await this.removeItem(userId, productId, sellerId);
    const wishlist = await this.wishlistService.getHydrated(userId);
    return { cart, wishlist };
  }

  async applyCoupon(userId: string, rawCode: string) {
    const code = rawCode.trim().toUpperCase();
    const rule = COUPON_RULES[code];
    if (!rule) throw new BadRequestError(`Coupon "${code}" is invalid or expired.`);

    const current = await this.getHydrated(userId);
    if (current.pricing.subtotalCents < rule.minSubtotalCents) {
      throw new BadRequestError(
        `Add $${((rule.minSubtotalCents - current.pricing.subtotalCents) / 100).toFixed(2)} more to unlock ${code}.`,
      );
    }

    await this.repo.setCoupon(userId, code);
    return this.getHydrated(userId);
  }

  async removeCoupon(userId: string) {
    await this.repo.setCoupon(userId, null);
    return this.getHydrated(userId);
  }

  async clear(userId: string) {
    await this.repo.clear(userId);
    return this.getHydrated(userId);
  }
}
