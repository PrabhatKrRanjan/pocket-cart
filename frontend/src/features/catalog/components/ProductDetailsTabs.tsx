import { useMemo } from 'react';
import { CheckCircleIcon, ShieldCheckIcon, TruckIcon } from '@phosphor-icons/react';
import { Card } from '@/components/ui/Card';
import type { ProductDetail, SellerOffer } from '@/features/catalog/catalogApi';
import { cn } from '@/utils/cn';
import { etaDateLabel } from '@/utils/format';
import { SellerComparison } from './SellerComparison';

export type DetailTab = 'details' | 'sellers' | 'policies';

export interface ProductDetailsTabsProps {
  readonly product: ProductDetail;
  readonly activeOffer?: SellerOffer;
  readonly activeTab: DetailTab;
  readonly onTabChange: (tab: DetailTab) => void;
  readonly onSelectSeller: (sellerId: string) => void;
  readonly onBuyFromSeller: (sellerId: string) => void;
}

export function ProductDetailsTabs({
  product,
  activeOffer,
  activeTab,
  onTabChange,
  onSelectSeller,
  onBuyFromSeller,
}: ProductDetailsTabsProps) {
  const specGroups = useMemo(() => {
    const groups = new Map<string, Array<{ label: string; value: string }>>();
    for (const s of product.specs) {
      const list = groups.get(s.group) ?? [];
      list.push({ label: s.label, value: s.value });
      groups.set(s.group, list);
    }
    return Array.from(groups.entries());
  }, [product.specs]);

  const tabs: ReadonlyArray<{ key: DetailTab; label: string }> = [
    { key: 'details', label: 'Product Details & Specs' },
    { key: 'sellers', label: `Compare Sellers (${product.sellerOffers.length})` },
    { key: 'policies', label: 'Warranty & Delivery' },
  ];

  return (
    <section id="product-details" className="scroll-mt-24">
      <Card className="overflow-hidden">
        <div
          role="tablist"
          aria-label="Product information sections"
          className="flex gap-1 overflow-x-auto border-b border-border bg-surface-subtle/60 px-3 pt-3 sm:px-6"
        >
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.key}
              onClick={() => onTabChange(tab.key)}
              className={cn(
                'whitespace-nowrap cursor-pointer rounded-t-xl px-4 py-3 text-sm font-bold transition-colors',
                activeTab === tab.key
                  ? 'border border-b-0 border-border bg-surface text-brand-700'
                  : 'text-ink-secondary hover:text-ink',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div role="tabpanel" className="p-5 sm:p-7">
          {activeTab === 'details' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-5">
                <h2 className="text-lg font-bold text-ink">About {product.title}</h2>
                <p className="text-sm leading-relaxed text-ink-secondary">{product.description}</p>
                <div className="space-y-2 border-t border-border pt-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    Key Highlights
                  </h3>
                  <ul className="space-y-2">
                    {product.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-ink">
                        <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" weight="fill" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-4 lg:col-span-7">
                <h2 className="text-lg font-bold text-ink">Specifications</h2>
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {specGroups.map(([group, entries]) => (
                    <div key={group} className="rounded-xl border border-border bg-surface-subtle/40 p-4">
                      <h3 className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-brand-700">
                        {group}
                      </h3>
                      <dl className="space-y-2">
                        {entries.map((entry) => (
                          <div key={entry.label} className="flex justify-between gap-3 text-xs">
                            <dt className="text-ink-muted">{entry.label}</dt>
                            <dd className="text-right font-semibold text-ink">{entry.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'sellers' && (
            <SellerComparison
              offers={product.sellerOffers}
              selectedSellerId={activeOffer?.sellerId ?? null}
              onSelectSeller={onSelectSeller}
              onBuyFromSeller={onBuyFromSeller}
            />
          )}

          {activeTab === 'policies' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-border bg-surface-subtle/40 p-5">
                <TruckIcon className="h-6 w-6 text-brand-600" weight="duotone" />
                <h3 className="mt-2.5 text-sm font-bold text-ink">Tracked Express Shipping</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  Dispatched by {activeOffer?.seller?.name ?? 'verified seller'} from{' '}
                  {activeOffer?.seller?.dispatchCity ?? 'fulfillment hub'}. Estimated delivery by{' '}
                  {etaDateLabel(activeOffer?.deliveryDays ?? 3)}.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface-subtle/40 p-5">
                <ShieldCheckIcon className="h-6 w-6 text-emerald-600" weight="duotone" />
                <h3 className="mt-2.5 text-sm font-bold text-ink">Warranty Coverage</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  {activeOffer?.warranty ?? '1 year official brand warranty'} included with digital tax invoice inside your order history.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface-subtle/40 p-5">
                <CheckCircleIcon className="h-6 w-6 text-amber-500" weight="duotone" />
                <h3 className="mt-2.5 text-sm font-bold text-ink">Easy Returns & Replacement</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  {activeOffer?.returnPolicy ?? '7-day easy replacement'} with doorstep pickup and instant order cancellation prior to packing.
                </p>
              </div>
            </div>
          )}
        </div>
      </Card>
    </section>
  );
}
