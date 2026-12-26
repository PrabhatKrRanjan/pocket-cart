import type { OrderStatus } from '../../config/constants.js';
import type { OrderEntity } from './order.model.js';

export interface OrderDTO {
  id: string;
  orderNumber: string;
  userId: string;
  status: OrderStatus;
  items: Array<{
    productId: string;
    slug: string;
    title: string;
    brand: string;
    thumbnail: string;
    sellerId: string;
    sellerName: string;
    quantity: number;
    unitPriceCents: number;
    mrpCents: number;
  }>;
  shippingAddress: OrderEntity['shippingAddress'];
  paymentMethod: OrderEntity['paymentMethod'];
  paymentStatus: OrderEntity['paymentStatus'];
  pricing: OrderEntity['pricing'];
  courierName: string;
  trackingCode: string;
  estimatedDelivery: string;
  trackingEvents: Array<{
    status: OrderStatus;
    title: string;
    description: string;
    location: string;
    timestamp: string;
    updatedBy: string;
  }>;
  cancelledReason: string;
  createdAt: string;
  updatedAt: string;
}

export function toOrderDTO(doc: OrderEntity): OrderDTO {
  return {
    id: String(doc._id),
    orderNumber: doc.orderNumber,
    userId: String(doc.userId),
    status: doc.status,
    items: doc.items.map((item) => ({
      productId: String(item.productId),
      slug: item.slug,
      title: item.title,
      brand: item.brand,
      thumbnail: item.thumbnail,
      sellerId: String(item.sellerId),
      sellerName: item.sellerName,
      quantity: item.quantity,
      unitPriceCents: item.unitPriceCents,
      mrpCents: item.mrpCents,
    })),
    shippingAddress: doc.shippingAddress,
    paymentMethod: doc.paymentMethod,
    paymentStatus: doc.paymentStatus,
    pricing: doc.pricing,
    courierName: doc.courierName,
    trackingCode: doc.trackingCode,
    estimatedDelivery: doc.estimatedDelivery.toISOString(),
    trackingEvents: doc.trackingEvents.map((ev) => ({
      status: ev.status,
      title: ev.title,
      description: ev.description,
      location: ev.location,
      timestamp: ev.timestamp.toISOString(),
      updatedBy: ev.updatedBy,
    })),
    cancelledReason: doc.cancelledReason ?? '',
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export const DEFAULT_STATUS_COPY: Record<OrderStatus, { title: string; description: string }> = {
  PLACED: {
    title: 'Order Placed',
    description: 'We received your order and reserved stock with the seller.',
  },
  CONFIRMED: {
    title: 'Confirmed by Seller',
    description: 'Seller verified inventory and queued your package for packing.',
  },
  PACKED: {
    title: 'Quality Checked & Packed',
    description: 'Your item cleared quality inspection and is sealed for pickup.',
  },
  SHIPPED: {
    title: 'In Transit',
    description: 'Package handed to PocketExpress Air and departed origin hub.',
  },
  OUT_FOR_DELIVERY: {
    title: 'Out for Delivery',
    description: 'Delivery executive is on the way to your shipping address.',
  },
  DELIVERED: {
    title: 'Delivered',
    description: 'Package delivered and verified at destination address.',
  },
  CANCELLED: {
    title: 'Order Cancelled',
    description: 'This order was cancelled and stock was restored.',
  },
};
