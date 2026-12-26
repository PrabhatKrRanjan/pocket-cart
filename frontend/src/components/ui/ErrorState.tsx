import { WarningCircleIcon } from '@phosphor-icons/react';
import { Button } from './Button';

export interface ErrorStateProps {
  readonly message: string;
  readonly onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-xl border border-rose-200 bg-rose-50/70 px-6 py-12 text-center"
    >
      <WarningCircleIcon className="mb-3 h-9 w-9 text-rose-600" weight="duotone" />
      <p className="max-w-md text-sm font-medium text-rose-800">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
