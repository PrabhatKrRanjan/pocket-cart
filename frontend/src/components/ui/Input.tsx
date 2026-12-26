import type { ComponentProps } from 'react';
import { cn } from '@/utils/cn';
import { CONTROL_BASE, CONTROL_ERROR, CONTROL_OK, describedBy } from './field';
import { FormField } from './FormField';

export interface InputProps extends ComponentProps<'input'> {
  readonly id: string;
  readonly label: string;
  readonly srOnlyLabel?: boolean;
  readonly compact?: boolean;
  readonly error?: string;
  readonly hint?: string;
}

export function Input({
  id,
  label,
  srOnlyLabel = false,
  compact = false,
  error,
  hint,
  className,
  ...rest
}: InputProps) {
  return (
    <FormField id={id} label={label} srOnlyLabel={srOnlyLabel} error={error} hint={hint}>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(
          CONTROL_BASE,
          compact && 'h-10 py-1.5 text-xs',
          error ? CONTROL_ERROR : CONTROL_OK,
          className,
        )}
        {...rest}
      />
    </FormField>
  );
}
