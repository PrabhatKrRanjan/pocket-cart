import { Types } from 'mongoose';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../../../utils/AppError.js';
import type { CartService } from '../../cart/cart.service.js';
import type { ProductRepository } from '../../product/product.repository.js';
import type { SellerService } from '../../seller/seller.service.js';
import type { OrderEntity } from '../order.model.js';
import type { OrderRepository } from '../order.repository.js';
import { OrderService } from '../order.service.js';

const uid = new Types.ObjectId();
const pid = new Types.ObjectId();
const sid = new Types.ObjectId();
const now = new Date('2026-12-25T00:00:00.000Z');

const sampleProduct = {
  _id: pid,
  slug: 'sample-shoe',
  title: 'Sample Runner',
  brand: 'Aero',
  thumbnail: 'https://example.com/shoe.png',
  sellerOffers: [
    {
      sellerId: sid,
      priceCents: 5000,
      mrpCents: 6000,
      stock: 5,
      deliveryDays: 2,
      shippingLabel: 'Express',
      codAvailable: true,
      warranty: '1 year',
      returnPolicy: '7 days',
      active: true,
    },
  ],
};

const sampleAddress = {
  label: 'Home',
  fullName: 'Ada',
  phone: '+91 90000 00000',
  line1: '10 Main St',
  line2: '',
  city: 'Bengaluru',
  district: 'Bangalore',
  state: 'Karnataka',
  postalCode: '560038',
  country: 'India',
};

const makeOrderDoc = (overrides: Partial<OrderEntity> = {}): OrderEntity => ({
  _id: new Types.ObjectId(),
  orderNumber: 'PKT-2026-11111',
  userId: uid,
  status: 'PLACED',
  items: [
    {
      productId: pid,
      slug: 'sample-shoe',
      title: 'Sample Runner',
      brand: 'Aero',
      thumbnail: 'https://example.com/shoe.png',
      sellerId: sid,
      sellerName: 'Apex Seller',
      quantity: 1,
      unitPriceCents: 5000,
      mrpCents: 6000,
    },
  ],
  shippingAddress: sampleAddress,
  paymentMethod: 'UPI',
  paymentStatus: 'PAID',
  pricing: {
    subtotalCents: 5000,
    mrpTotalCents: 6000,
    productDiscountCents: 1000,
    couponDiscountCents: 0,
    shippingCents: 0,
    taxCents: 400,
    totalCents: 5400,
    couponCode: null,
  },
  courierName: 'PocketExpress Air',
  trackingCode: 'TRK-123456',
  estimatedDelivery: now,
  trackingEvents: [
    {
      status: 'PLACED',
      title: 'Order Placed',
      description: 'Placed',
      location: 'Bengaluru',
      timestamp: now,
      updatedBy: 'Checkout',
    },
  ],
  cancelledReason: '',
  createdAt: now,
  updatedAt: now,
  ...overrides,
});

describe('OrderService', () => {
  let orderRepo: {
    create: ReturnType<typeof vi.fn>;
    findLeanByNumberOrId: ReturnType<typeof vi.fn>;
    findDocByNumberOrId: ReturnType<typeof vi.fn>;
    findPaginated: ReturnType<typeof vi.fn>;
    hasUserPurchasedProduct: ReturnType<typeof vi.fn>;
    getStatusSummary: ReturnType<typeof vi.fn>;
    findRecent: ReturnType<typeof vi.fn>;
  };
  let productRepo: {
    findByIds: ReturnType<typeof vi.fn>;
    decrementSellerStock: ReturnType<typeof vi.fn>;
    incrementSellerStock: ReturnType<typeof vi.fn>;
  };
  let sellerService: { getMapByIds: ReturnType<typeof vi.fn> };
  let cartService: { getHydrated: ReturnType<typeof vi.fn>; clear: ReturnType<typeof vi.fn> };
  let service: OrderService;

  beforeEach(() => {
    orderRepo = {
      create: vi.fn(),
      findLeanByNumberOrId: vi.fn(),
      findDocByNumberOrId: vi.fn(),
      findPaginated: vi.fn(),
      hasUserPurchasedProduct: vi.fn(),
      getStatusSummary: vi.fn(),
      findRecent: vi.fn(),
    };
    productRepo = {
      findByIds: vi.fn().mockResolvedValue([sampleProduct]),
      decrementSellerStock: vi.fn().mockResolvedValue(true),
      incrementSellerStock: vi.fn().mockResolvedValue(undefined),
    };
    sellerService = {
      getMapByIds: vi
        .fn()
        .mockResolvedValue(new Map([[String(sid), { name: 'Apex Seller', dispatchCity: 'Bengaluru' }]])),
    };
    cartService = {
      getHydrated: vi.fn().mockResolvedValue({ items: [], pricing: { couponCode: null } }),
      clear: vi.fn().mockResolvedValue(undefined),
    };
    service = new OrderService(
      orderRepo as unknown as OrderRepository,
      productRepo as unknown as ProductRepository,
      sellerService as unknown as SellerService,
      cartService as unknown as CartService,
    );
  });

  it('rejects checkout on an empty cart', async () => {
    await expect(
      service.checkout(String(uid), {
        paymentMethod: 'UPI',
        shippingAddress: sampleAddress,
      }),
    ).rejects.toBeInstanceOf(BadRequestError);
  });

  it('throws ConflictError when stock decrement fails', async () => {
    productRepo.decrementSellerStock.mockResolvedValue(false);
    await expect(
      service.checkout(String(uid), {
        paymentMethod: 'UPI',
        shippingAddress: sampleAddress,
        buyNowItem: { productId: String(pid), sellerId: String(sid), quantity: 2 },
      }),
    ).rejects.toBeInstanceOf(ConflictError);
    expect(orderRepo.create).not.toHaveBeenCalled();
  });

  it('blocks customers from viewing another user order (IDOR)', async () => {
    orderRepo.findLeanByNumberOrId.mockResolvedValue(makeOrderDoc({ userId: new Types.ObjectId() }));
    await expect(
      service.getByNumberOrId('PKT-2026-11111', { id: String(uid), role: 'CUSTOMER' }),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('throws NotFoundError when order does not exist', async () => {
    orderRepo.findLeanByNumberOrId.mockResolvedValue(null);
    await expect(
      service.getByNumberOrId('PKT-2026-99999', { id: String(uid), role: 'CUSTOMER' }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('cancels a placed order, refunds payment, and restores seller stock', async () => {
    const base = makeOrderDoc();
    const save = vi.fn().mockResolvedValue(undefined);
    const mutable = {
      ...base,
      trackingEvents: [...base.trackingEvents],
      save,
      toObject: () => ({ ...mutable }),
    };
    orderRepo.findDocByNumberOrId.mockResolvedValue(mutable);

    const dto = await service.cancelOrder(base.orderNumber, String(uid), 'Changed mind');
    expect(dto.status).toBe('CANCELLED');
    expect(dto.paymentStatus).toBe('REFUNDED');
    expect(save).toHaveBeenCalledOnce();
    expect(productRepo.incrementSellerStock).toHaveBeenCalledWith(String(pid), String(sid), 1);
  });
});
