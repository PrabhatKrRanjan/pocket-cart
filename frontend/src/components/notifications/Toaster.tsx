import { useEffect } from 'react';
import { CheckCircleIcon, InfoIcon, WarningCircleIcon, XIcon } from '@phosphor-icons/react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { TOAST_DURATION_MS } from '@/config/notifications';
import { dismiss, type Toast } from '@/features/notifications/notificationsSlice';
import { cn } from '@/utils/cn';
import { cssVars } from '@/utils/cssVars';

const TONE_STYLE = {
  success: 'border-emerald-200 bg-surface text-ink',
  error: 'border-rose-200 bg-surface text-ink',
  info: 'border-brand-200 bg-surface text-ink',
} as const;

const BAR_STYLE = {
  success: 'bg-emerald-600',
  error: 'bg-rose-600',
  info: 'bg-brand-600',
} as const;

function ToastItem({ toast }: { readonly toast: Toast }) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const timer = window.setTimeout(() => dispatch(dismiss(toast.id)), TOAST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [dispatch, toast.id]);

  const Icon =
    toast.type === 'success'
      ? CheckCircleIcon
      : toast.type === 'error'
        ? WarningCircleIcon
        : InfoIcon;

  return (
    <div
      role="status"
      className={cn(
        'pointer-events-auto relative overflow-hidden rounded-xl border p-3.5 shadow-lg transition-all',
        TONE_STYLE[toast.type],
      )}
    >
      <div className="flex items-start gap-2.5">
        <Icon
          className={cn(
            'mt-0.5 h-5 w-5 shrink-0',
            toast.type === 'success'
              ? 'text-emerald-600'
              : toast.type === 'error'
                ? 'text-rose-600'
                : 'text-brand-600',
          )}
          weight="fill"
        />
        <p className="flex-1 text-sm font-medium text-ink">{toast.message}</p>
        <button
          type="button"
          onClick={() => dispatch(dismiss(toast.id))}
          aria-label="Dismiss notification"
          className="cursor-pointer rounded p-0.5 text-ink-muted hover:text-ink"
        >
          <XIcon className="h-3.5 w-3.5" weight="bold" />
        </button>
      </div>
      <div
        style={cssVars({ '--duration': `${TOAST_DURATION_MS}ms` })}
        className={cn('toast-progress absolute inset-x-0 bottom-0 h-0.5', BAR_STYLE[toast.type])}
      />
    </div>
  );
}

export function Toaster() {
  const items = useAppSelector((state) => state.notifications.items);
  if (items.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-20 z-[60] flex w-full max-w-sm flex-col gap-2 md:bottom-6"
    >
      {items.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
