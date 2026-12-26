import { Link, useRouteError } from 'react-router-dom';
import { CompassIcon } from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';

export function RouteErrorPage() {
  const err = useRouteError();
  const message =
    err instanceof Error ? err.message : 'The page you requested could not be loaded.';

  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center px-4 text-center">
      <CompassIcon className="mb-4 h-12 w-12 text-brand-600" weight="duotone" />
      <h1 className="text-2xl font-bold text-ink">Page unavailable</h1>
      <p className="mt-2 max-w-md text-sm text-ink-secondary">{message}</p>
      <Link to="/" className="mt-6">
        <Button>Return to PocketCart</Button>
      </Link>
    </div>
  );
}
