import { useCurrency } from '@/hooks/useCurrency';
import { cn } from '@/utils/cn';

export interface PriceTagProps {
  readonly priceCents: number;
  readonly mrpCents?: number;
  readonly discountPercent?: number;
  readonly size?: 'sm' | 'md' | 'lg';
  readonly className?: string;
}

export function PriceTag({
  priceCents,
  mrpCents,
  discountPercent,
  size = 'md',
  className,
}: PriceTagProps) {
  const { formatMoney } = useCurrency();
  const mainClass =
    size === 'lg'
      ? 'text-2xl font-extrabold tracking-tight'
      : size === 'sm'
        ? 'text-sm font-bold'
        : 'text-base font-bold';
  const showMrp = mrpCents !== undefined && mrpCents > priceCents;

  return (
    <div className={cn('flex flex-wrap items-baseline gap-2', className)}>
      <span className={cn('font-mono text-ink tabular-nums', mainClass)}>
        {formatMoney(priceCents)}
      </span>
      {showMrp && (
        <span className="font-mono text-xs text-ink-muted line-through tabular-nums">
          {formatMoney(mrpCents)}
        </span>
      )}
      {discountPercent !== undefined && discountPercent > 0 && (
        <span className="text-xs font-semibold text-amber-700">
          {discountPercent}% off
        </span>
      )}
    </div>
  );
}
