import type { ComponentProps } from 'react';
import { cn } from '@/utils/cn';
import { CONTROL_BASE, CONTROL_ERROR, CONTROL_OK, describedBy } from './field';
import { FormField } from './FormField';

export interface TextareaProps extends ComponentProps<'textarea'> {
  readonly id: string;
  readonly label: string;
  readonly error?: string;
  readonly hint?: string;
}

export function Textarea({ id, label, error, hint, className, rows = 4, ...rest }: TextareaProps) {
  return (
    <FormField id={id} label={label} error={error} hint={hint}>
      <textarea
        id={id}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(CONTROL_BASE, 'resize-y', error ? CONTROL_ERROR : CONTROL_OK, className)}
        {...rest}
      />
    </FormField>
  );
}
