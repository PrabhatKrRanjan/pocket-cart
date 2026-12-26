import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CreditCardIcon, MapPinIcon, MoneyIcon, QrCodeIcon, ShieldCheckIcon } from '@phosphor-icons/react';
import { OrderPricingSummary } from '@/components/commerce/OrderPricingSummary';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button, buttonClasses } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { ROUTES } from '@/config/routes';
import { PAYMENT_METHOD_LABELS, type PaymentMethod } from '@/constants/domain';
import { useAddAddressMutation, useGetMeQuery } from '@/features/auth/authApi';
import { AddressFormWithPincode } from '@/features/auth/components/AddressFormWithPincode';
import { useGetCartQuery } from '@/features/cart/cartApi';
import { useGetProductDetailQuery } from '@/features/catalog/catalogApi';
import { useCurrency } from '@/hooks/useCurrency';
import { cn } from '@/utils/cn';
import { useCheckoutMutation } from '../ordersApi';

const PAYMENT_OPTIONS: Array<{ value: PaymentMethod; subtitle: string; icon: typeof QrCodeIcon }> = [
  { value: 'UPI', subtitle: 'GPay, PhonePe, Paytm instant mock', icon: QrCodeIcon },
  { value: 'CARD', subtitle: 'Visa, Mastercard, RuPay demo checkout', icon: CreditCardIcon },
  { value: 'COD', subtitle: 'Pay when the courier arrives', icon: MoneyIcon },
];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { formatMoney } = useCurrency();
  const [params] = useSearchParams();
  const isBuyNow = params.get('mode') === 'buyNow';
  const buyNowProductId = params.get('productId') ?? '';
  const buyNowSellerId = params.get('sellerId') ?? '';
  const buyNowQty = Math.max(1, Number(params.get('quantity') ?? 1) || 1);

  const { data: meRes } = useGetMeQuery();
  const { data: cartRes, isLoading: isCartLoading } = useGetCartQuery(undefined, { skip: isBuyNow });
  const { data: buyNowRes, isLoading: isProductLoading } = useGetProductDetailQuery(
    buyNowProductId,
    { skip: !isBuyNow || !buyNowProductId },
  );

  const [addAddress, { isLoading: isSavingAddr }] = useAddAddressMutation();
  const [checkout, { isLoading: isPlacing }] = useCheckoutMutation();

  const addresses = useMemo(() => meRes?.data.addresses ?? [], [meRes]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');

  useEffect(() => {
    if (!selectedAddressId && addresses.length > 0) {
      const def = addresses.find((a) => a.isDefault) ?? addresses[0];
      if (def) setSelectedAddressId(def.id);
    }
  }, [addresses, selectedAddressId]);

  if (isCartLoading || isProductLoading) {
    return <Skeleton className="h-96 w-full rounded-xl" />;
  }

  const buyNowProduct = buyNowRes?.data;
  const buyNowOffer = buyNowProduct?.sellerOffers.find((o) => o.sellerId === buyNowSellerId) ?? buyNowProduct?.sellerOffers[0];

  const items = isBuyNow && buyNowProduct && buyNowOffer
    ? [
        {
          key: buyNowProduct.id,
          title: buyNowProduct.title,
          thumbnail: buyNowProduct.thumbnail,
          sellerName: buyNowOffer.seller?.name ?? 'Verified Seller',
          quantity: buyNowQty,
          lineTotalCents: buyNowOffer.priceCents * buyNowQty,
        },
      ]
    : (cartRes?.data.items ?? []).map((item) => ({
        key: `${item.productId}-${item.sellerId}`,
        title: item.title,
        thumbnail: item.thumbnail,
        sellerName: item.sellerName,
        quantity: item.quantity,
        lineTotalCents: item.lineTotalCents,
      }));

  const estimatedSubtotal = isBuyNow && buyNowOffer
    ? buyNowOffer.priceCents * buyNowQty
    : (cartRes?.data.pricing.subtotalCents ?? 0);
  const estimatedShipping = isBuyNow
    ? estimatedSubtotal >= 4900
      ? 0
      : 499
    : (cartRes?.data.pricing.shippingCents ?? 0);
  const estimatedCoupon = isBuyNow ? 0 : (cartRes?.data.pricing.couponDiscountCents ?? 0);
  const estimatedTax = Math.round(Math.max(0, estimatedSubtotal - estimatedCoupon) * 0.08);
  const estimatedTotal = Math.max(0, estimatedSubtotal - estimatedCoupon) + estimatedShipping + estimatedTax;

  if (items.length === 0) {
    return (
      <EmptyState
        title="Nothing to check out"
        description="Add a product to your cart or choose Buy Now from any product page."
        action={<Link to={ROUTES.products} className={buttonClasses()}>Browse catalog</Link>}
      />
    );
  }

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) ?? addresses[0];

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      setShowAddressForm(true);
      return;
    }

    const res = await checkout({
      shippingAddress: {
        label: selectedAddress.label,
        fullName: selectedAddress.fullName,
        phone: selectedAddress.phone,
        line1: selectedAddress.line1,
        line2: selectedAddress.line2 ?? '',
        city: selectedAddress.city,
        district: selectedAddress.district ?? '',
        state: selectedAddress.state,
        postalCode: selectedAddress.postalCode,
        country: selectedAddress.country,
      },
      paymentMethod,
      couponCode: isBuyNow ? undefined : (cartRes?.data.pricing.couponCode ?? undefined),
      ...(isBuyNow && buyNowProduct && buyNowOffer
        ? {
            buyNowItem: {
              productId: buyNowProduct.id,
              sellerId: buyNowOffer.sellerId,
              quantity: buyNowQty,
            },
          }
        : {}),
    });

    if ('data' in res && res.data?.data.orderNumber) {
      navigate(ROUTES.orderTracking(res.data.data.orderNumber), { replace: true });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={isBuyNow ? 'Express Buy Now Checkout' : 'Checkout'}
        description="Confirm delivery address and payment method to start live order tracking."
        backTo={isBuyNow && buyNowProduct ? ROUTES.product(buyNowProduct.slug) : ROUTES.cart}
        backLabel={isBuyNow ? 'Back to product' : 'Back to cart'}
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {/* Step 1: Delivery Address */}
          <Card className="space-y-4 p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
                <MapPinIcon className="h-5 w-5 text-brand-600" weight="duotone" />
                1. Delivery Address
              </h2>
              <Button variant="outline" size="sm" onClick={() => setShowAddressForm((p) => !p)}>
                {showAddressForm ? 'Hide form' : '+ Add new'}
              </Button>
            </div>

            {addresses.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => setSelectedAddressId(addr.id)}
                    className={cn(
                      'cursor-pointer rounded-xl border p-4 text-left transition-all',
                      selectedAddress?.id === addr.id
                        ? 'border-brand-600 bg-brand-50/40 ring-2 ring-brand-100'
                        : 'border-border hover:border-border-strong',
                    )}
                  >
                    <p className="text-sm font-bold text-ink">{addr.label} — {addr.fullName}</p>
                    <p className="mt-1 text-xs text-ink-secondary">
                      {addr.line1}, {addr.city}, {addr.state} {addr.postalCode}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-ink-muted">{addr.phone}</p>
                  </button>
                ))}
              </div>
            )}

            {(showAddressForm || addresses.length === 0) && (
              <div className="rounded-xl border border-dashed border-border-strong bg-canvas/50 p-4">
                <AddressFormWithPincode
                  defaultFullName={meRes?.data.name ?? ''}
                  defaultPhone={meRes?.data.phone ?? ''}
                  isSubmitting={isSavingAddr}
                  onCancel={addresses.length > 0 ? () => setShowAddressForm(false) : undefined}
                  onSubmit={async (values) => {
                    const res = await addAddress(values);
                    if ('data' in res) {
                      const newest = res.data?.data.addresses.at(-1);
                      if (newest) setSelectedAddressId(newest.id);
                      setShowAddressForm(false);
                    }
                  }}
                />
              </div>
            )}
          </Card>

          {/* Step 2: Payment Method */}
          <Card className="space-y-4 p-6">
            <h2 className="text-lg font-bold text-ink">2. Payment Method</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {PAYMENT_OPTIONS.map(({ value, subtitle, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setPaymentMethod(value)}
                  className={cn(
                    'flex cursor-pointer flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all',
                    paymentMethod === value
                      ? 'border-brand-600 bg-brand-50/40 ring-2 ring-brand-100'
                      : 'border-border hover:border-border-strong',
                  )}
                >
                  <Icon className="h-5 w-5 text-brand-600" weight="duotone" />
                  <div>
                    <p className="text-sm font-bold text-ink">{PAYMENT_METHOD_LABELS[value]}</p>
                    <p className="mt-0.5 text-xs text-ink-secondary">{subtitle}</p>
                  </div>
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Summary Card */}
        <Card className="sticky top-24 space-y-5 p-6">
          <h2 className="text-lg font-bold text-ink">Items ({items.length})</h2>
          <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.key} className="flex items-center gap-3">
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className="h-12 w-12 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-ink">{item.title}</p>
                  <p className="text-[11px] text-ink-secondary">
                    {item.sellerName} × {item.quantity}
                  </p>
                </div>
                <span className="font-mono text-xs font-bold text-ink">
                  {formatMoney(item.lineTotalCents)}
                </span>
              </div>
            ))}
          </div>

          <OrderPricingSummary
            subtotalCents={estimatedSubtotal}
            couponDiscountCents={estimatedCoupon}
            couponCode={isBuyNow ? undefined : cartRes?.data.pricing.couponCode}
            shippingCents={estimatedShipping}
            taxCents={estimatedTax}
            totalCents={estimatedTotal}
          />

          <Button
            variant="brand"
            size="lg"
            fullWidth
            isLoading={isPlacing}
            disabled={!selectedAddress}
            onClick={() => void handlePlaceOrder()}
          >
            Place order — {formatMoney(estimatedTotal)}
          </Button>
          <p className="flex items-center justify-center gap-1.5 text-[11px] text-ink-secondary">
            <ShieldCheckIcon className="h-4 w-4 text-emerald-600" weight="fill" />
            Stock reserved atomically with instant tracking ID
          </p>
        </Card>
      </div>
    </div>
  );
}
