import type { ReactNode } from 'react';
import { errorId, hintId } from './field';

interface FormFieldProps {
  readonly id: string;
  readonly label: string;
  readonly srOnlyLabel?: boolean;
  readonly error?: string;
  readonly hint?: string;
  readonly children: ReactNode;
}

export function FormField({
  id,
  label,
  srOnlyLabel = false,
  error,
  hint,
  children,
}: FormFieldProps) {
  return (
    <div className={srOnlyLabel ? '' : 'space-y-1.5'}>
      <label
        htmlFor={id}
        className={srOnlyLabel ? 'sr-only' : 'block text-sm font-medium text-ink'}
      >
        {label}
      </label>
      {children}
      {error ? (
        <p id={errorId(id)} role="alert" className="text-xs font-medium text-rose-700">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId(id)} className="text-xs text-ink-secondary">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
