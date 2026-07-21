import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface FullPageStateProps {
  icon?: LucideIcon;
  title: string;
  message?: string;
  action?: ReactNode;
  className?: string;
}

/** Centered full-viewport state used for loading, empty, error and not-found screens. */
export function FullPageState({ icon: Icon, title, message, action, className }: FullPageStateProps) {
  return (
    <div
      className={cn(
        'flex min-h-dvh flex-col items-center justify-center gap-3 px-8 text-center',
        className,
      )}
    >
      {Icon && (
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface shadow-soft">
          <Icon className="h-6 w-6 text-ink" aria-hidden />
        </span>
      )}
      <h1 className="font-display text-xl font-bold text-ink">{title}</h1>
      {message && <p className="max-w-xs text-sm text-muted">{message}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
