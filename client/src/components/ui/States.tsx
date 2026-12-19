import type { ReactNode } from 'react';
import { AlertTriangle, Inbox, LoaderCircle, RotateCw } from 'lucide-react';
import { cn } from '../../lib/format';
import { Button } from './Button';

export function Spinner({ className, label = 'Loading' }: { className?: string; label?: string }) {
  return (
    <span role="status" aria-live="polite" className={cn('inline-flex items-center gap-2 text-ink-500', className)}>
      <LoaderCircle className="size-5 animate-spin text-clay-600" aria-hidden="true" />
      <span className="text-sm">{label}</span>
    </span>
  );
}

export function ErrorBlock({
  title = 'Something went wrong',
  message,
  onRetry,
  className,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center rounded-3xl border border-clay-200 bg-clay-50/60 px-6 py-12 text-center',
        className,
      )}
    >
      <span className="mb-4 inline-flex size-12 items-center justify-center rounded-full bg-clay-100 text-clay-700">
        <AlertTriangle className="size-5" aria-hidden="true" />
      </span>
      <h3 className="font-display text-xl text-espresso-900">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-600">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-5" onClick={onRetry} leftIcon={<RotateCw className="size-3.5" />}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function EmptyBlock({
  icon,
  title,
  message,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  message?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-3xl border border-dashed border-cream-300 bg-cream-100/50 px-6 py-12 text-center',
        className,
      )}
    >
      <span className="mb-4 inline-flex size-12 items-center justify-center rounded-full bg-cream-200 text-ink-500">
        {icon ?? <Inbox className="size-5" aria-hidden="true" />}
      </span>
      <h3 className="font-display text-xl text-espresso-900">{title}</h3>
      {message && <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-600">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-2xl bg-cream-200/80', className)} aria-hidden="true" />;
}
