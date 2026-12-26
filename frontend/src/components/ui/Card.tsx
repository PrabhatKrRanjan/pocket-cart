import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface CardProps {
  readonly className?: string;
  readonly children: ReactNode;
}

export function Card({ className, children }: CardProps) {
  return <div className={cn('surface-card', className)}>{children}</div>;
}
