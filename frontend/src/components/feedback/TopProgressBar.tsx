import { useAppSelector } from '@/app/hooks';
import { selectIsApiBusy } from '@/app/selectors';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { cn } from '@/utils/cn';

export function TopProgressBar() {
  const isBusy = useAppSelector(selectIsApiBusy);
  const isOnline = useOnlineStatus();

  if (!isBusy && isOnline) return null;

  return (
    <div
      role="progressbar"
      aria-label={isOnline ? 'Loading' : 'Offline'}
      className={cn(
        'pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 transition-colors',
        !isOnline ? 'bg-rose-600' : 'animate-pulse bg-brand-600',
      )}
    />
  );
}
