import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface AuthSplitCardProps {
  readonly title: string;
  readonly subtitle: string;
  readonly variant?: 'shopper' | 'seller';
  readonly children: ReactNode;
  readonly className?: string;
}

/** Flipkart-inspired two-panel auth card: concise brand panel + crisp white form panel. */
export function AuthSplitCard({
  title,
  subtitle,
  variant = 'shopper',
  children,
  className,
}: AuthSplitCardProps) {
  const isSeller = variant === 'seller';

  return (
    <div className={cn('mx-auto w-full max-w-[840px] py-4 sm:py-10', className)}>
      <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_12px_36px_-24px_rgba(23,23,21,0.2)] md:grid-cols-[310px_1fr]">
        <div
          className={cn(
            'flex flex-col justify-between gap-6 px-6 py-6 text-white md:min-h-[440px] md:px-7 md:py-9',
            isSeller ? 'bg-[#292524]' : 'bg-brand-600',
          )}
        >
          <div className="space-y-2.5">
            <h1 className="font-display text-2xl font-bold leading-snug tracking-tight md:text-[26px]">
              {title}
            </h1>
            <p className="text-sm leading-relaxed text-white/85">{subtitle}</p>
          </div>

          <div className="hidden items-end justify-between pt-8 md:flex">
            <svg
              viewBox="0 0 64 56"
              fill="none"
              aria-hidden="true"
              className="h-14 w-16 opacity-90"
            >
              <rect
                x="6"
                y="14"
                width="52"
                height="36"
                rx="6"
                stroke="currentColor"
                strokeWidth="2"
                strokeOpacity="0.4"
              />
              <path
                d="M20 14V11C20 6.582 23.582 3 28 3H36C40.418 3 44 6.582 44 11V14"
                stroke="currentColor"
                strokeWidth="2"
                strokeOpacity="0.4"
                strokeLinecap="round"
              />
              <path
                d="M18 30H46"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeOpacity="0.7"
              />
              <circle cx="32" cy="39" r="3.2" fill="currentColor" fillOpacity="0.7" />
            </svg>
            <span className="font-display text-xs font-semibold tracking-wider uppercase text-white/60">
              {isSeller ? 'Seller Hub' : 'PocketCart'}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-8">{children}</div>
      </div>
    </div>
  );
}
