import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'dark';

const TONE_MAP: Record<BadgeTone, string> = {
  neutral: 'bg-surface-subtle text-ink-secondary ring-border',
  brand: 'bg-brand-50 text-brand-700 ring-brand-200/70',
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
  warning: 'bg-amber-50 text-amber-700 ring-amber-500/20',
  danger: 'bg-rose-50 text-rose-700 ring-rose-600/15',
  dark: 'bg-surface-subtle text-ink ring-border-strong',
};

export interface BadgeProps {
  readonly tone?: BadgeTone;
  readonly className?: string;
  readonly children: ReactNode;
}

export function Badge({ tone = 'neutral', className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ring-1 ring-inset',
        TONE_MAP[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
