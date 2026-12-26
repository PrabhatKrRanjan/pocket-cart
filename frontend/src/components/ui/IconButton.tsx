import type { ComponentProps } from 'react';
import { cn } from '@/utils/cn';
import { Spinner } from './Spinner';

export type IconButtonTone = 'neutral' | 'danger' | 'brand' | 'solid' | 'ghost' | 'ghostDanger';

const TONE_MAP: Record<IconButtonTone, string> = {
  neutral: 'border border-border bg-surface text-ink-secondary hover:border-brand-600 hover:text-brand-600',
  danger: 'border border-border bg-surface text-ink-secondary hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600',
  brand: 'border border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100',
  solid: 'border border-border bg-surface text-ink shadow-xs hover:border-brand-600 hover:bg-brand-600 hover:text-white',
  ghost: 'text-ink-secondary hover:bg-surface-subtle hover:text-ink',
  ghostDanger: 'text-ink-secondary hover:bg-rose-50 hover:text-rose-600',
};

const SIZE_MAP = {
  sm: 'h-8 w-8',
  md: 'h-9 w-9',
  lg: 'h-10 w-10',
} as const;

export interface IconButtonProps extends ComponentProps<'button'> {
  readonly 'aria-label': string;
  readonly tone?: IconButtonTone;
  readonly size?: 'sm' | 'md' | 'lg';
  readonly round?: boolean;
  readonly isLoading?: boolean;
}

export function IconButton({
  tone = 'neutral',
  size = 'sm',
  round = false,
  isLoading = false,
  type = 'button',
  disabled,
  className,
  children,
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center justify-center transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-45',
        round ? 'rounded-full' : 'rounded-xl',
        SIZE_MAP[size],
        TONE_MAP[tone],
        className,
      )}
      {...rest}
    >
      {isLoading ? <Spinner size="sm" label="" /> : children}
    </button>
  );
}
