import { cn } from '@/utils/cn';

export interface BrandLogoProps {
  readonly iconOnly?: boolean;
  readonly className?: string;
}

/** Minimal geometric pocket-bag monogram with zero boxy background. */
export function BrandLogo({ iconOnly = false, className }: BrandLogoProps) {
  return (
    <span className={cn('inline-flex shrink-0 items-center gap-2', className)}>
      <svg
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="h-7 w-7 shrink-0"
      >
        <path
          d="M5.5 9.5C5.5 8.395 6.395 7.5 7.5 7.5H20.5C21.605 7.5 22.5 8.395 22.5 9.5V21C22.5 22.657 21.157 24 19.5 24H8.5C6.843 24 5.5 22.657 5.5 21V9.5Z"
          stroke="#141413"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M10 9V7.5C10 5.291 11.791 3.5 14 3.5C16.209 3.5 18 5.291 18 7.5V9"
          stroke="#141413"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M10 15.25H18"
          stroke="#c2410c"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="14" cy="18.75" r="1.45" fill="#c2410c" />
      </svg>
      {!iconOnly && (
        <span className="font-display text-[17px] font-bold tracking-[-0.025em] text-ink">
          Pocket<span className="font-semibold text-brand-600">Cart</span>
        </span>
      )}
    </span>
  );
}
