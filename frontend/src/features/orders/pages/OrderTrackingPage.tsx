import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import {
  CheckCircleIcon,
  CopyIcon,
  MapPinIcon,
  TruckIcon,
  XCircleIcon,
} from '@phosphor-icons/react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { env } from '@/config/env';
import { ROUTES } from '@/config/routes';
import { ORDER_STATUS_BADGE, TRACKING_STEPS } from '@/constants/domain';
import { useCurrency } from '@/hooks/useCurrency';
import { cn } from '@/utils/cn';
import { getErrorMessage } from '@/utils/error';
import { formatDateTime, formatShortDate } from '@/utils/format';
import { useCancelOrderMutation, useGetOrderDetailQuery, type Order } from '../ordersApi';

export default function OrderTrackingPage() {
  const { formatMoney } = useCurrency();
  const { orderNumber = '' } = useParams();
  const { data, isLoading, error, refetch } = useGetOrderDetailQuery(orderNumber);
  const [cancelOrder, { isLoading: isCancelling }] = useCancelOrderMutation();
  const [liveOrder, setLiveOrder] = useState<Order | null>(null);
  const [copied, setCopied] = useState(false);

  const order = liveOrder ?? data?.data;

  useEffect(() => {
    if (data?.data) setLiveOrder(data.data);
  }, [data]);

  useEffect(() => {
    if (!orderNumber) return;
    const socket = io(env.socketUrl, { transports: ['websocket', 'polling'] });
    socket.emit('order:subscribe', orderNumber);
    socket.on('order:updated', (updated: Order) => {
      if (updated.orderNumber.toUpperCase() === orderNumber.toUpperCase()) {
        setLiveOrder(updated);
      }
    });
    return () => {
      socket.emit('order:unsubscribe', orderNumber);
      socket.disconnect();
    };
  }, [orderNumber]);

  if (isLoading) return <Skeleton className="h-[460px] w-full rounded-2xl" />;
  if (error || !order) {
    return (
      <ErrorState
        message={error ? getErrorMessage(error) : 'Order not found.'}
        onRetry={() => void refetch()}
      />
    );
  }

  const isCancelled = order.status === 'CANCELLED';
  const activeStepIdx = TRACKING_STEPS.findIndex((s) => s.status === order.status);
  const badge = ORDER_STATUS_BADGE[order.status];
  const canCancel = ['PLACED', 'CONFIRMED'].includes(order.status);

  const handleCopyCode = () => {
    void navigator.clipboard?.writeText(order.trackingCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Order ${order.orderNumber}`}
        description={`Placed on ${formatDateTime(order.createdAt)} • Est. delivery ${formatShortDate(order.estimatedDelivery)}`}
        backTo={ROUTES.orders}
        backLabel="All orders"
        actions={
          <div className="flex items-center gap-2">
            <Badge tone={badge.tone}>{badge.label}</Badge>
            {canCancel && (
              <Button
                variant="outline"
                size="sm"
                isLoading={isCancelling}
                onClick={() => void cancelOrder({ orderNumberOrId: order.orderNumber })}
              >
                Cancel order
              </Button>
            )}
          </div>
        }
      />

      {/* Visual Stepper Progress Card */}
      <Card className="space-y-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
              {isCancelled ? (
                <XCircleIcon className="h-5.5 w-5.5 text-rose-600" weight="fill" />
              ) : (
                <TruckIcon className="h-5.5 w-5.5" weight="duotone" />
              )}
            </span>
            <div>
              <p className="text-sm font-bold text-ink">{order.courierName}</p>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex cursor-pointer items-center gap-1 font-mono text-xs text-brand-700 hover:underline"
              >
                {order.trackingCode}
                <CopyIcon className="h-3.5 w-3.5" weight="bold" />
                {copied && <span className="text-emerald-700">Copied</span>}
              </button>
            </div>
          </div>

          <Badge tone="success">Live updates enabled</Badge>
        </div>

        {!isCancelled && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {TRACKING_STEPS.map((step, idx) => {
              const reached = idx <= activeStepIdx;
              const current = idx === activeStepIdx;
              return (
                <div
                  key={step.status}
                  className={cn(
                    'rounded-xl border p-3.5 transition-all',
                    current
                      ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-100'
                      : reached
                        ? 'border-emerald-200 bg-emerald-50/70'
                        : 'border-border bg-surface-subtle/50 opacity-70',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-ink-muted">0{idx + 1}</span>
                    <CheckCircleIcon
                      className={cn(
                        'h-4.5 w-4.5',
                        current
                          ? 'text-brand-600'
                          : reached
                            ? 'text-emerald-600'
                            : 'text-ink-muted/40',
                      )}
                      weight={reached ? 'fill' : 'regular'}
                    />
                  </div>
                  <p className="mt-2 text-xs font-bold text-ink">{step.label}</p>
                  <p className="text-[11px] text-ink-secondary">{step.hint}</p>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_360px]">
        {/* Detailed Tracking Timeline Log */}
        <Card className="p-6">
          <h2 className="mb-5 text-lg font-bold text-ink">Tracking Checkpoints</h2>
          <ol className="relative space-y-6 border-l-2 border-border pl-6">
            {[...order.trackingEvents].reverse().map((ev, idx) => (
              <li key={`${ev.timestamp}-${idx}`} className="relative">
                <span
                  className={cn(
                    'absolute top-1 -left-[31px] h-3.5 w-3.5 rounded-full border-2 border-surface',
                    ev.status === 'CANCELLED'
                      ? 'bg-rose-600'
                      : idx === 0
                        ? 'bg-brand-600 ring-4 ring-brand-100'
                        : 'bg-emerald-600',
                  )}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-ink">{ev.title}</p>
                  <span className="font-mono text-xs text-ink-muted">
                    {formatDateTime(ev.timestamp)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-ink-secondary">{ev.description}</p>
                <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-ink-muted">
                  <MapPinIcon className="h-3.5 w-3.5" weight="fill" />
                  {ev.location} • {ev.updatedBy}
                </p>
              </li>
            ))}
          </ol>
        </Card>

        {/* Order Items & Address Summary */}
        <div className="space-y-4">
          <Card className="space-y-4 p-5">
            <h3 className="text-sm font-bold text-ink">Items ({order.items.length})</h3>
            <div className="space-y-3">
              {order.items.map((item, idx) => (
                <div key={`${item.productId}-${idx}`} className="flex items-center gap-3">
                  <Link to={ROUTES.product(item.slug)} className="shrink-0">
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="h-12 w-12 rounded-lg object-cover"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      to={ROUTES.product(item.slug)}
                      className="block truncate text-xs font-bold text-ink hover:text-brand-700"
                    >
                      {item.title}
                    </Link>
                    <p className="text-[11px] text-ink-secondary">
                      {item.sellerName} × {item.quantity}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-bold text-ink">
                    {formatMoney(item.unitPriceCents * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-between border-t border-border pt-3 text-sm font-extrabold text-ink">
              <span>Total ({order.paymentMethod})</span>
              <span className="font-mono">{formatMoney(order.pricing.totalCents)}</span>
            </div>
          </Card>

          <Card className="space-y-1.5 p-5 text-sm">
            <h3 className="font-bold text-ink">Delivery Address</h3>
            <p className="font-medium text-ink">{order.shippingAddress.fullName}</p>
            <p className="text-ink-secondary">
              {order.shippingAddress.line1}
              {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
            </p>
            <p className="text-ink-secondary">
              {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
              {order.shippingAddress.postalCode}
            </p>
            <p className="font-mono text-xs text-ink-muted">{order.shippingAddress.phone}</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
