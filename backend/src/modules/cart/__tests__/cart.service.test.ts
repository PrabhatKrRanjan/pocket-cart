import { Types } from 'mongoose';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BadRequestError, ConflictError } from '../../../utils/AppError.js';
import type { ProductRepository } from '../../product/product.repository.js';
import type { SellerService } from '../../seller/seller.service.js';
import type { WishlistService } from '../../wishlist/wishlist.service.js';
import type { CartRepository } from '../cart.repository.js';
import { CartService } from '../cart.service.js';

const uid = new Types.ObjectId();
const pid = new Types.ObjectId();
const sid = new Types.ObjectId();

const mockProduct = {
  _id: pid,
  slug: 'desk-lamp',
  title: 'Desk Lamp',
  brand: 'Lume',
  thumbnail: 'https://example.com/lamp.png',
  sellerOffers: [
    {
      sellerId: sid,
      priceCents: 3000,
      mrpCents: 4000,
      stock: 2,
      deliveryDays: 2,
      warranty: '1y',
      returnPolicy: '7d',
      active: true,
    },
  ],
};

describe('CartService', () => {
  let cartRepo: {
    findLeanByUserId: ReturnType<typeof vi.fn>;
    findDocByUserId: ReturnType<typeof vi.fn>;
    createWithItem: ReturnType<typeof vi.fn>;
    removeItem: ReturnType<typeof vi.fn>;
    setCoupon: ReturnType<typeof vi.fn>;
    clear: ReturnType<typeof vi.fn>;
  };
  let productRepo: { findById: ReturnType<typeof vi.fn>; findByIds: ReturnType<typeof vi.fn> };
  let sellerService: { getMapByIds: ReturnType<typeof vi.fn> };
  let wishlistService: { add: ReturnType<typeof vi.fn>; getHydrated: ReturnType<typeof vi.fn> };
  let service: CartService;

  beforeEach(() => {
    cartRepo = {
      findLeanByUserId: vi.fn().mockResolvedValue(null),
      findDocByUserId: vi.fn().mockResolvedValue(null),
      createWithItem: vi.fn().mockResolvedValue(undefined),
      removeItem: vi.fn().mockResolvedValue(undefined),
      setCoupon: vi.fn().mockResolvedValue(undefined),
      clear: vi.fn().mockResolvedValue(undefined),
    };
    productRepo = {
      findById: vi.fn().mockResolvedValue(mockProduct),
      findByIds: vi.fn().mockResolvedValue([mockProduct]),
    };
    sellerService = {
      getMapByIds: vi.fn().mockResolvedValue(new Map([[String(sid), { name: 'Lume Direct', rating: 4.8 }]])),
    };
    wishlistService = {
      add: vi.fn().mockResolvedValue(undefined),
      getHydrated: vi.fn().mockResolvedValue({ items: [], productIds: [] }),
    };
    service = new CartService(
      cartRepo as unknown as CartRepository,
      productRepo as unknown as ProductRepository,
      sellerService as unknown as SellerService,
      wishlistService as unknown as WishlistService,
    );
  });

  it('rejects invalid ObjectIds on addItem', async () => {
    await expect(service.addItem(String(uid), 'bad-id', String(sid), 1)).rejects.toBeInstanceOf(
      BadRequestError,
    );
  });

  it('rejects addItem exceeding available seller stock', async () => {
    await expect(service.addItem(String(uid), String(pid), String(sid), 5)).rejects.toBeInstanceOf(
      ConflictError,
    );
  });

  it('delegates moveToWishlist to wishlistService then removes from cart', async () => {
    await service.moveToWishlist(String(uid), String(pid), String(sid));
    expect(wishlistService.add).toHaveBeenCalledWith(String(uid), String(pid), String(sid));
    expect(cartRepo.removeItem).toHaveBeenCalledWith(String(uid), String(pid), String(sid));
  });

  it('rejects invalid coupon codes', async () => {
    await expect(service.applyCoupon(String(uid), 'NOPE99')).rejects.toBeInstanceOf(BadRequestError);
  });
});
