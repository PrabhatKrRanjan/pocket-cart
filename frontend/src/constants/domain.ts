export const USER_ROLES = ['CUSTOMER', 'SELLER', 'ADMIN'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const ORDER_STATUSES = [
  'PLACED',
  'CONFIRMED',
  'PACKED',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const TRACKING_STEPS: readonly { status: OrderStatus; label: string; hint: string }[] = [
  { status: 'PLACED', label: 'Placed', hint: 'Order received' },
  { status: 'CONFIRMED', label: 'Confirmed', hint: 'Seller verified' },
  { status: 'PACKED', label: 'Packed', hint: 'Sealed for pickup' },
  { status: 'SHIPPED', label: 'Shipped', hint: 'In air transit' },
  { status: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', hint: 'Courier nearby' },
  { status: 'DELIVERED', label: 'Delivered', hint: 'At destination' },
];

export const ORDER_STATUS_BADGE: Readonly<
  Record<OrderStatus, { label: string; tone: 'neutral' | 'brand' | 'success' | 'warning' | 'danger' }>
> = {
  PLACED: { label: 'Placed', tone: 'brand' },
  CONFIRMED: { label: 'Confirmed', tone: 'brand' },
  PACKED: { label: 'Packed', tone: 'warning' },
  SHIPPED: { label: 'Shipped', tone: 'warning' },
  OUT_FOR_DELIVERY: { label: 'Out for Delivery', tone: 'brand' },
  DELIVERED: { label: 'Delivered', tone: 'success' },
  CANCELLED: { label: 'Cancelled', tone: 'danger' },
};

export const PAYMENT_METHOD_LABELS = {
  UPI: 'UPI Instant Pay',
  CARD: 'Credit / Debit Card',
  COD: 'Cash on Delivery',
} as const;

export type PaymentMethod = keyof typeof PAYMENT_METHOD_LABELS;

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'discount', label: 'Biggest Discount' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest Arrivals' },
] as const;
