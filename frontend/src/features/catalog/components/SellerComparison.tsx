import {
  CheckCircleIcon,
  ClockIcon,
  LightningIcon,
  SealCheckIcon,
  ShieldCheckIcon,
  StarIcon,
  TruckIcon,
} from '@phosphor-icons/react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PriceTag } from '@/components/ui/PriceTag';
import { useCurrency } from '@/hooks/useCurrency';
import { cn } from '@/utils/cn';
import { cssVars } from '@/utils/cssVars';
import { etaDateLabel } from '@/utils/format';
import type { SellerOffer } from '../catalogApi';

export interface SellerComparisonProps {
  readonly offers: readonly SellerOffer[];
  readonly selectedSellerId: string | null;
  readonly onSelectSeller: (sellerId: string) => void;
  readonly onBuyFromSeller: (sellerId: string) => void;
}

export function SellerComparison({
  offers,
  selectedSellerId,
  onSelectSeller,
  onBuyFromSeller,
}: SellerComparisonProps) {
  const { formatMoney } = useCurrency();
  if (offers.length === 0) return null;

  const lowestPrice = Math.min(...offers.map((o) => o.priceCents));
  const fastestDays = Math.min(...offers.map((o) => o.deliveryDays));

  return (
    <div className="space-y-3">
      {/* Desktop Structured Seller Comparison Table */}
      <div className="hidden overflow-x-auto rounded-xl border border-border md:block">
        <table className="w-full min-w-[740px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-subtle/80 text-left text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              <th className="px-4 py-3">Seller & Trust</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Delivery ETA</th>
              <th className="px-4 py-3">Stock & Policies</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-surface">
            {offers.map((offer) => {
              const isSelected = offer.sellerId === selectedSellerId;
              const isLowest = offer.priceCents === lowestPrice;
              const isFastest = offer.deliveryDays === fastestDays;
              const priceDelta = offer.priceCents - lowestPrice;
              const stockPct = Math.min(100, Math.round((offer.stock / 30) * 100));

              return (
                <tr
                  key={offer.sellerId}
                  className={cn(
                    'transition-colors hover:bg-surface-subtle/40',
                    isSelected && 'bg-brand-50/45 hover:bg-brand-50/60',
                  )}
                >
                  <td className="px-4 py-4 align-top">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-bold text-ink">
                        {offer.seller?.name ?? 'Verified Seller'}
                      </span>
                      {offer.seller?.verified && (
                        <SealCheckIcon className="h-4 w-4 text-emerald-600" weight="fill" />
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 font-mono font-bold text-amber-700">
                        <StarIcon className="h-3 w-3" weight="fill" />
                        {(offer.seller?.rating ?? 4.6).toFixed(1)}
                      </span>
                      <span className="text-ink-muted">
                        {offer.seller?.reviewCount ?? 0} ratings
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-ink-secondary">
                      Ships from {offer.seller?.dispatchCity ?? 'Hub'}
                    </p>
                  </td>

                  <td className="px-4 py-4 align-top">
                    <PriceTag
                      priceCents={offer.priceCents}
                      mrpCents={offer.mrpCents}
                      discountPercent={offer.discountPercent}
                      size="md"
                    />
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {isLowest ? (
                        <Badge tone="success">Lowest Price</Badge>
                      ) : (
                        <span className="font-mono text-[11px] text-ink-muted">
                          +{formatMoney(priceDelta)} vs lowest
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-4 align-top">
                    <p className="inline-flex items-center gap-1.5 text-sm font-bold text-ink">
                      <TruckIcon className="h-4 w-4 text-brand-600" weight="duotone" />
                      {etaDateLabel(offer.deliveryDays)}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-secondary">{offer.shippingLabel}</p>
                    {isFastest && (
                      <div className="mt-1.5">
                        <Badge tone="brand">
                          <ClockIcon className="h-3 w-3" weight="bold" />
                          Fastest Delivery
                        </Badge>
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-4 align-top">
                    <div className="mb-2 flex items-center gap-2">
                      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-surface-subtle">
                        <div
                          style={cssVars({ '--stk': `${stockPct}%` })}
                          className={cn(
                            'h-full w-[var(--stk)] rounded-full',
                            offer.stock <= 8 ? 'bg-amber-500' : 'bg-emerald-600',
                          )}
                        />
                      </div>
                      <span className="text-xs font-semibold text-ink">
                        {offer.stock > 0 ? `${offer.stock} in stock` : 'Sold out'}
                      </span>
                    </div>
                    <p className="flex items-start gap-1.5 text-xs text-ink-secondary">
                      <ShieldCheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" weight="duotone" />
                      <span>{offer.warranty} • {offer.returnPolicy}</span>
                    </p>
                    {offer.codAvailable && (
                      <p className="mt-1 text-[11px] font-medium text-ink-muted">
                        Cash on Delivery eligible
                      </p>
                    )}
                  </td>

                  <td className="px-4 py-4 text-right align-top">
                    <div className="inline-flex flex-col gap-2">
                      <Button
                        variant={isSelected ? 'secondary' : 'outline'}
                        size="sm"
                        onClick={() => onSelectSeller(offer.sellerId)}
                      >
                        {isSelected ? (
                          <>
                            <CheckCircleIcon className="h-3.5 w-3.5 text-brand-600" weight="fill" />
                            Selected
                          </>
                        ) : (
                          'Select offer'
                        )}
                      </Button>
                      <Button
                        variant="brand"
                        size="sm"
                        disabled={offer.stock <= 0}
                        onClick={() => onBuyFromSeller(offer.sellerId)}
                      >
                        <LightningIcon className="h-3.5 w-3.5" weight="fill" />
                        Buy now
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Responsive Seller Cards */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {offers.map((offer) => {
          const isSelected = offer.sellerId === selectedSellerId;
          const isLowest = offer.priceCents === lowestPrice;
          return (
            <div
              key={offer.sellerId}
              className={cn(
                'space-y-3 rounded-xl border bg-surface p-4',
                isSelected ? 'border-brand-600 ring-2 ring-brand-100' : 'border-border',
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-ink">
                      {offer.seller?.name ?? 'Verified Seller'}
                    </span>
                    {offer.seller?.verified && (
                      <SealCheckIcon className="h-4 w-4 text-emerald-600" weight="fill" />
                    )}
                  </div>
                  <p className="text-[11px] text-ink-secondary">
                    {(offer.seller?.rating ?? 4.6).toFixed(1)} ★ • {offer.seller?.dispatchCity ?? 'Hub'}
                  </p>
                </div>
                {isLowest && <Badge tone="success">Lowest</Badge>}
              </div>

              <PriceTag
                priceCents={offer.priceCents}
                mrpCents={offer.mrpCents}
                discountPercent={offer.discountPercent}
              />

              <p className="text-xs text-ink-secondary">
                Arrives <strong className="text-ink">{etaDateLabel(offer.deliveryDays)}</strong> • {offer.stock} left • {offer.returnPolicy}
              </p>

              <div className="flex gap-2">
                <Button
                  variant={isSelected ? 'secondary' : 'outline'}
                  size="sm"
                  className="flex-1"
                  onClick={() => onSelectSeller(offer.sellerId)}
                >
                  {isSelected ? 'Selected' : 'Select'}
                </Button>
                <Button
                  variant="brand"
                  size="sm"
                  className="flex-1"
                  disabled={offer.stock <= 0}
                  onClick={() => onBuyFromSeller(offer.sellerId)}
                >
                  Buy now
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
