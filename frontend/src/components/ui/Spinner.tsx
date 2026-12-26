import { CircleNotchIcon } from '@phosphor-icons/react';
import { cn } from '@/utils/cn';

export interface SpinnerProps {
  readonly size?: 'sm' | 'md' | 'lg';
  readonly label?: string;
  readonly className?: string;
}

const SIZE_MAP = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
} as const;

export function Spinner({ size = 'md', label = 'Loading', className }: SpinnerProps) {
  return (
    <span role={label ? 'status' : undefined} aria-label={label || undefined} className="inline-flex items-center">
      <CircleNotchIcon className={cn('animate-spin text-current', SIZE_MAP[size], className)} weight="bold" />
    </span>
  );
}
