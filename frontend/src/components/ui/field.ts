export const CONTROL_CORE =
  'block w-full rounded-xl border bg-surface text-ink shadow-[0_1px_2px_rgba(16,24,40,0.025)] transition-all ' +
  'placeholder:text-ink-muted/80 focus:outline-2 focus:outline-offset-0 disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-ink-muted';

export const CONTROL_BASE = `${CONTROL_CORE} py-2.5 pl-3.5 pr-3.5 text-sm`;

export const CONTROL_OK = 'border-border-strong focus:outline-brand-600 focus:border-brand-600';
export const CONTROL_ERROR = 'border-rose-600 focus:outline-rose-600';

export const errorId = (id: string): string => `${id}-error`;
export const hintId = (id: string): string => `${id}-hint`;

export function describedBy(id: string, error?: string, hint?: string): string | undefined {
  if (error) return errorId(id);
  if (hint) return hintId(id);
  return undefined;
}
