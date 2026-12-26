import { MinusIcon, PlusIcon } from '@phosphor-icons/react';
import { cn } from '@/utils/cn';

export interface QuantityStepperProps {
  readonly value: number;
  readonly min?: number;
  readonly max?: number;
  readonly onChange: (next: number) => void;
  readonly disabled?: boolean;
  readonly className?: string;
}

export function QuantityStepper({
  value,
  min = 1,
  max = 20,
  onChange,
  disabled = false,
  className,
}: QuantityStepperProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center overflow-hidden rounded-lg border border-border-strong bg-surface',
        disabled && 'opacity-50',
        className,
      )}
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={disabled || value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="flex h-9 w-9 cursor-pointer items-center justify-center text-ink transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40"
      >
        <MinusIcon className="h-3.5 w-3.5" weight="bold" />
      </button>
      <span className="min-w-[2.25rem] text-center font-mono text-sm font-semibold text-ink tabular-nums">
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={disabled || value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="flex h-9 w-9 cursor-pointer items-center justify-center text-ink transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40"
      >
        <PlusIcon className="h-3.5 w-3.5" weight="bold" />
      </button>
    </div>
  );
}
