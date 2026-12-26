import { StarIcon } from '@phosphor-icons/react';
import { cn } from '@/utils/cn';

export interface RatingStarsProps {
  readonly rating: number;
  readonly count?: number;
  readonly size?: 'sm' | 'md';
  readonly className?: string;
}

export function RatingStars({ rating, count, size = 'sm', className }: RatingStarsProps) {
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  return (
    <span className={cn('inline-flex items-center gap-1', className)}>
      <span className="inline-flex items-center gap-0.5 text-amber-500" aria-label={`${rating} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <StarIcon
            key={star}
            className={iconSize}
            weight={rating >= star - 0.25 ? 'fill' : 'regular'}
          />
        ))}
      </span>
      <span className="font-mono text-xs font-semibold text-ink tabular-nums">{rating.toFixed(1)}</span>
      {count !== undefined && (
        <span className="text-xs text-ink-secondary tabular-nums">({count})</span>
      )}
    </span>
  );
}
