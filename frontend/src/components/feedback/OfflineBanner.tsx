import { WifiSlashIcon } from '@phosphor-icons/react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="alert"
      className="fixed inset-x-0 top-0 z-[70] flex items-center justify-center gap-2 bg-rose-600 px-4 py-2 text-xs font-semibold text-white"
    >
      <WifiSlashIcon className="h-4 w-4" weight="bold" />
      You are offline. Reconnect to load live prices, chat, and checkout.
    </div>
  );
}
