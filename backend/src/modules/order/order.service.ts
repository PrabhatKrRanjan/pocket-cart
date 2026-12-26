import { Types } from 'mongoose';
import { ORDER_STATUSES, type OrderStatus } from '../../config/constants.js';
import { emitOrderUpdate } from '../../realtime/socket.js';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../utils/AppError.js';
import { generateOrderNumber, generateTrackingCode } from '../../utils/commerce.js';
import { buildMeta, toSkipLimit } from '../../utils/pagination.js';
import type { CartService } from '../cart/cart.service.js';
import { calculatePricing } from '../cart/cart.types.js';
import type { ProductRepository } from '../product/product.repository.js';
import type { SellerService } from '../seller/seller.service.js';
import type { OrderEntity } from './order.model.js';
import type { OrderRepository } from './order.repository.js';
import { DEFAULT_STATUS_COPY, toOrderDTO, type OrderDTO } from './order.types.js';
import type { CheckoutInput, UpdateOrderStatusInput } from './order.validation.js';

export class OrderService {
  constructor(
    private readonly repo: OrderRepository,
    private readonly productRepo: ProductRepository,
    private readonly sellerService: SellerService,
    private readonly cartService: CartService,
  ) {}

  async checkout(userId: string, input: CheckoutInput): Promise<OrderDTO> {
    const lineRequests: Array<{ productId: string; sellerId: string; quantity: number }> = [];
    let activeCoupon: string | null = input.couponCode ?? null;
    const isBuyNow = Boolean(input.buyNowItem);

    if (input.buyNowItem) {
      lineRequests.push(input.buyNowItem);
    } else {
      const cart = await this.cartService.getHydrated(userId);
      if (cart.items.length === 0) {
        throw new BadRequestError('Your cart is empty. Add items before checking out.');
      }
      activeCoupon = activeCoupon ?? cart.pricing.couponCode;
      for (const item of cart.items) {
        lineRequests.push({
          productId: item.productId,
          sellerId: item.sellerId,
          quantity: item.quantity,
        });
      }
    }

    const [products, sellersMap] = await Promise.all([
      this.productRepo.findByIds(lineRequests.map((l) => l.productId)),
      this.sellerService.getMapByIds(lineRequests.map((l) => l.sellerId)),
    ]);
    const productMap = new Map(products.map((p) => [String(p._id), p]));

    const orderItems: OrderEntity['items'] = [];
    const decremented: Array<{ productId: string; sellerId: string; quantity: number }> = [];
    let maxDeliveryDays = 2;

    try {
      for (const reqLine of lineRequests) {
        const product = productMap.get(reqLine.productId);
        if (!product) throw new NotFoundError('Product');
        const offer = product.sellerOffers.find(
          (o) => String(o.sellerId) === reqLine.sellerId && o.active,
        );
        if (!offer) throw new NotFoundError(`Seller offer for ${product.title}`);

        const ok = await this.productRepo.decrementSellerStock(
          reqLine.productId,
          reqLine.sellerId,
          reqLine.quantity,
        );
        if (!ok) {
          throw new ConflictError(`Insufficient stock for "${product.title}".`);
        }
        decremented.push(reqLine);
        maxDeliveryDays = Math.max(maxDeliveryDays, offer.deliveryDays);

        const seller = sellersMap.get(reqLine.sellerId);
        orderItems.push({
          productId: product._id,
          slug: product.slug,
          title: product.title,
          brand: product.brand,
          thumbnail: product.thumbnail,
          sellerId: offer.sellerId,
          sellerName: seller?.name ?? 'Verified Seller',
          quantity: reqLine.quantity,
          unitPriceCents: offer.priceCents,
          mrpCents: Math.max(offer.mrpCents, offer.priceCents),
        });
      }
    } catch (err) {
      for (const item of decremented) {
        await this.productRepo.incrementSellerStock(item.productId, item.sellerId, item.quantity);
      }
      throw err;
    }

    const pricing = calculatePricing(orderItems, activeCoupon);
    const estimatedDelivery = new Date(Date.now() + maxDeliveryDays * 24 * 60 * 60 * 1000);
    const firstSeller = sellersMap.get(String(orderItems[0]?.sellerId));

    const dto = toOrderDTO(
      await this.repo.create({
        orderNumber: generateOrderNumber(),
        userId: new Types.ObjectId(userId),
        status: 'PLACED',
        items: orderItems,
        shippingAddress: input.shippingAddress,
        paymentMethod: input.paymentMethod,
        paymentStatus: input.paymentMethod === 'COD' ? 'PENDING' : 'PAID',
        pricing: {
          subtotalCents: pricing.subtotalCents,
          mrpTotalCents: pricing.mrpTotalCents,
          productDiscountCents: pricing.productDiscountCents,
          couponDiscountCents: pricing.couponDiscountCents,
          shippingCents: pricing.shippingCents,
          taxCents: pricing.taxCents,
          totalCents: pricing.totalCents,
          couponCode: pricing.couponCode,
        },
        courierName: 'PocketExpress Air',
        trackingCode: generateTrackingCode(),
        estimatedDelivery,
        trackingEvents: [
          {
            status: 'PLACED',
            title: DEFAULT_STATUS_COPY.PLACED.title,
            description: DEFAULT_STATUS_COPY.PLACED.description,
            location: firstSeller?.dispatchCity ?? 'Origin Fulfillment Hub',
            timestamp: new Date(),
            updatedBy: 'PocketCart Checkout',
          },
        ],
      }),
    );

    if (!isBuyNow) {
      await this.cartService.clear(userId);
    }

    return dto;
  }

  async listForUser(userId: string, page = 1, limit = 20) {
    const { skip, limit: lim } = toSkipLimit({ page, limit });
    const { docs, total } = await this.repo.findPaginated(
      { userId: new Types.ObjectId(userId) },
      skip,
      lim,
    );
    return { items: docs.map(toOrderDTO), meta: buildMeta({ page, limit: lim }, total) };
  }

  async listAllForPortal(status?: string, q?: string, page = 1, limit = 20) {
    const filter: Record<string, unknown> = {};
    if (status && ORDER_STATUSES.includes(status as OrderStatus)) {
      filter.status = status;
    }
    if (q) {
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { orderNumber: regex },
        { trackingCode: regex },
        { 'shippingAddress.fullName': regex },
      ];
    }
    const { skip, limit: lim } = toSkipLimit({ page, limit });
    const { docs, total } = await this.repo.findPaginated(filter, skip, lim);
    return { items: docs.map(toOrderDTO), meta: buildMeta({ page, limit: lim }, total) };
  }

  async getByNumberOrId(
    orderNumberOrId: string,
    requester: { id: string; role: string },
  ): Promise<OrderDTO> {
    const doc = await this.repo.findLeanByNumberOrId(orderNumberOrId);
    if (!doc) throw new NotFoundError('Order');
    if (requester.role === 'CUSTOMER' && String(doc.userId) !== requester.id) {
      throw new ForbiddenError('You can only view your own orders.');
    }
    return toOrderDTO(doc);
  }

  async cancelOrder(orderNumberOrId: string, userId: string, reason: string): Promise<OrderDTO> {
    const order = await this.repo.findDocByNumberOrId(orderNumberOrId);
    if (!order) throw new NotFoundError('Order');
    if (String(order.userId) !== userId) {
      throw new ForbiddenError('You can only cancel your own orders.');
    }
    if (!['PLACED', 'CONFIRMED'].includes(order.status)) {
      throw new BadRequestError('Orders already packed or shipped cannot be cancelled.');
    }

    order.status = 'CANCELLED';
    order.cancelledReason = reason;
    if (order.paymentStatus === 'PAID') order.paymentStatus = 'REFUNDED';
    order.trackingEvents.push({
      status: 'CANCELLED',
      title: DEFAULT_STATUS_COPY.CANCELLED.title,
      description: reason || DEFAULT_STATUS_COPY.CANCELLED.description,
      location: order.shippingAddress.city,
      timestamp: new Date(),
      updatedBy: 'Customer',
    });
    await order.save();

    for (const item of order.items) {
      await this.productRepo.incrementSellerStock(
        String(item.productId),
        String(item.sellerId),
        item.quantity,
      );
    }

    const dto = toOrderDTO(order.toObject() as OrderEntity);
    emitOrderUpdate(dto);
    return dto;
  }

  async updateStatus(
    orderIdOrNumber: string,
    actorName: string,
    patch: UpdateOrderStatusInput,
  ): Promise<OrderDTO> {
    const order = await this.repo.findDocByNumberOrId(orderIdOrNumber);
    if (!order) throw new NotFoundError('Order');

    const copy = DEFAULT_STATUS_COPY[patch.status];
    order.status = patch.status;
    if (patch.status === 'DELIVERED') order.paymentStatus = 'PAID';
    if (patch.courierName) order.courierName = patch.courierName;
    if (patch.estimatedDeliveryDays !== undefined) {
      order.estimatedDelivery = new Date(
        Date.now() + patch.estimatedDeliveryDays * 24 * 60 * 60 * 1000,
      );
    }
    order.trackingEvents.push({
      status: patch.status,
      title: patch.title ?? copy.title,
      description: patch.description ?? copy.description,
      location:
        patch.location ??
        (patch.status === 'DELIVERED' || patch.status === 'OUT_FOR_DELIVERY'
          ? `${order.shippingAddress.city} Delivery Hub`
          : 'Bengaluru Fulfillment Center'),
      timestamp: new Date(),
      updatedBy: actorName,
    });
    await order.save();

    const dto = toOrderDTO(order.toObject() as OrderEntity);
    emitOrderUpdate(dto);
    return dto;
  }

  async hasUserPurchasedProduct(userId: string, productId: Types.ObjectId): Promise<boolean> {
    return this.repo.hasUserPurchasedProduct(userId, productId);
  }

  async getPortalOverview(recentLimit = 6) {
    const [summary, recent] = await Promise.all([
      this.repo.getStatusSummary(),
      this.repo.findRecent(recentLimit),
    ]);
    let totalOrders = 0;
    let revenueCents = 0;
    const statusBreakdown: Record<string, number> = {};
    for (const row of summary) {
      statusBreakdown[row._id] = row.count;
      totalOrders += row.count;
      revenueCents += row.revenueCents;
    }
    return {
      totalOrders,
      revenueCents,
      statusBreakdown,
      recentOrders: recent.map((o) => ({
        id: String(o._id),
        orderNumber: o.orderNumber,
        customerName: o.shippingAddress.fullName,
        itemCount: o.items.reduce((s, i) => s + i.quantity, 0),
        totalCents: o.pricing.totalCents,
        status: o.status,
        createdAt: o.createdAt.toISOString(),
      })),
    };
  }
}
