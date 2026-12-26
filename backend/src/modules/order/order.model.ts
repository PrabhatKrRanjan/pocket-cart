import { Schema, model, type Types } from 'mongoose';
import {
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  type OrderStatus,
  type PaymentMethod,
  type PaymentStatus,
} from '../../config/constants.js';

export interface OrderItemSubdoc {
  productId: Types.ObjectId;
  slug: string;
  title: string;
  brand: string;
  thumbnail: string;
  sellerId: Types.ObjectId;
  sellerName: string;
  quantity: number;
  unitPriceCents: number;
  mrpCents: number;
}

export interface TrackingEventSubdoc {
  status: OrderStatus;
  title: string;
  description: string;
  location: string;
  timestamp: Date;
  updatedBy: string;
}

export interface OrderEntity {
  _id: Types.ObjectId;
  orderNumber: string;
  userId: Types.ObjectId;
  status: OrderStatus;
  items: OrderItemSubdoc[];
  shippingAddress: {
    label: string;
    fullName: string;
    phone: string;
    line1: string;
    line2: string;
    city: string;
    district?: string;
    state: string;
    postalCode: string;
    country: string;
  };
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  pricing: {
    subtotalCents: number;
    mrpTotalCents: number;
    productDiscountCents: number;
    couponDiscountCents: number;
    shippingCents: number;
    taxCents: number;
    totalCents: number;
    couponCode: string | null;
  };
  courierName: string;
  trackingCode: string;
  estimatedDelivery: Date;
  trackingEvents: TrackingEventSubdoc[];
  cancelledReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<OrderItemSubdoc>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    slug: { type: String, required: true },
    title: { type: String, required: true },
    brand: { type: String, required: true },
    thumbnail: { type: String, required: true },
    sellerId: { type: Schema.Types.ObjectId, ref: 'Seller', required: true },
    sellerName: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPriceCents: { type: Number, required: true, min: 0 },
    mrpCents: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const trackingEventSchema = new Schema<TrackingEventSubdoc>(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    title: { type: String, required: true, maxlength: 120 },
    description: { type: String, required: true, maxlength: 320 },
    location: { type: String, required: true, maxlength: 120 },
    timestamp: { type: Date, default: Date.now },
    updatedBy: { type: String, default: 'PocketCart Logistics' },
  },
  { _id: false },
);

const orderSchema = new Schema<OrderEntity>(
  {
    orderNumber: { type: String, required: true, unique: true, uppercase: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ORDER_STATUSES, default: 'PLACED' },
    items: { type: [orderItemSchema], required: true },
    shippingAddress: {
      label: { type: String, required: true },
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      line1: { type: String, required: true },
      line2: { type: String, default: '' },
      city: { type: String, required: true },
      district: { type: String, default: '' },
      state: { type: String, required: true },
      postalCode: { type: String, required: true },
      country: { type: String, required: true, default: 'India' },
    },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: 'PAID' },
    pricing: {
      subtotalCents: { type: Number, required: true },
      mrpTotalCents: { type: Number, required: true },
      productDiscountCents: { type: Number, required: true },
      couponDiscountCents: { type: Number, required: true },
      shippingCents: { type: Number, required: true },
      taxCents: { type: Number, required: true },
      totalCents: { type: Number, required: true },
      couponCode: { type: String, default: null },
    },
    courierName: { type: String, default: 'PocketExpress Air' },
    trackingCode: { type: String, required: true },
    estimatedDelivery: { type: Date, required: true },
    trackingEvents: { type: [trackingEventSchema], default: [] },
    cancelledReason: { type: String, default: '' },
  },
  { timestamps: true, versionKey: false },
);

orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

export const OrderModel = model<OrderEntity>('Order', orderSchema);
