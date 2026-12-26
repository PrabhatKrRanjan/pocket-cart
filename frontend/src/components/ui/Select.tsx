import type { ComponentProps } from 'react';
import { CaretDownIcon } from '@phosphor-icons/react';
import { cn } from '@/utils/cn';
import { CONTROL_CORE, CONTROL_ERROR, CONTROL_OK, describedBy } from './field';
import { FormField } from './FormField';

export interface SelectOption {
  readonly value: string;
  readonly label: string;
}

export interface SelectProps extends ComponentProps<'select'> {
  readonly id: string;
  readonly label: string;
  readonly srOnlyLabel?: boolean;
  readonly compact?: boolean;
  readonly options: readonly SelectOption[];
  readonly placeholder?: string;
  readonly error?: string;
  readonly hint?: string;
}

export function Select({
  id,
  label,
  srOnlyLabel = false,
  compact = false,
  options,
  placeholder,
  error,
  hint,
  className,
  ...rest
}: SelectProps) {
  return (
    <FormField id={id} label={label} srOnlyLabel={srOnlyLabel} error={error} hint={hint}>
      <div className="relative">
        <select
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy(id, error, hint)}
          className={cn(
            CONTROL_CORE,
            compact
              ? 'pocket-select h-9 pl-3 pr-9 text-xs font-medium leading-normal'
              : 'pocket-select h-[42px] pl-3.5 pr-10 text-sm leading-normal',
            error ? CONTROL_ERROR : CONTROL_OK,
            className,
          )}
          {...rest}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <CaretDownIcon
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-ink-secondary"
          weight="bold"
        />
      </div>
    </FormField>
  );
}
