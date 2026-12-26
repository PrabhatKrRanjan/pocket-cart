import type { ComponentProps } from 'react';
import { cn } from '@/utils/cn';
import { describedBy, errorId } from './field';

export interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type'> {
  readonly id: string;
  readonly label: string;
  readonly hint?: string;
  readonly error?: string;
}

export function Checkbox({ id, label, hint, error, className, ...rest }: CheckboxProps) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-ink">
        <input
          id={id}
          type="checkbox"
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy(id, error, hint)}
          className={cn(
            'h-4 w-4 rounded border-border-strong text-brand-600 accent-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
            className,
          )}
          {...rest}
        />
        <span className="font-medium">{label}</span>
      </label>
      {error ? (
        <p id={errorId(id)} role="alert" className="text-xs text-rose-700">
          {error}
        </p>
      ) : hint ? (
        <p className="pl-6 text-xs text-ink-secondary">{hint}</p>
      ) : null}
    </div>
  );
}
