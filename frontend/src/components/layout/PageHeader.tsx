import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftIcon } from '@phosphor-icons/react';

export interface PageHeaderProps {
  readonly title: string;
  readonly description?: string;
  readonly backTo?: string;
  readonly backLabel?: string;
  readonly actions?: ReactNode;
}

export function PageHeader({ title, description, backTo, backLabel, actions }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
      <div>
        {backTo && (
          <Link
            to={backTo}
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary hover:text-brand-700"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" weight="bold" />
            {backLabel ?? 'Back'}
          </Link>
        )}
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-ink-secondary">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}
