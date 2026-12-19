import React from 'react';
import { AlertTriangle, Inbox } from 'lucide-react';
import { cn } from '@/utils/cn';

export function EmptyState({
  title = 'No records found',
  description = 'Try adjusting your search or filters, or create a new record.',
  action,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-brand-border bg-white py-12 px-6 text-center">
      <div className="rounded-full bg-brand-light-blue p-3 text-brand-blue mb-3">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="text-sm font-semibold text-brand-navy">{title}</h3>
      <p className="mt-1 text-xs text-brand-secondary max-w-sm">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50/40 py-10 px-6 text-center">
      <div className="rounded-full bg-red-100 p-3 text-brand-danger mb-3">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="text-sm font-semibold text-brand-navy">{title}</h3>
      <p className="mt-1 text-xs text-brand-secondary max-w-md">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-lg bg-brand-navy px-4 py-2 text-xs font-medium text-white hover:bg-brand-navy/90 transition-colors"
        >
          Try Again
        </button>
      )}
    </div>
  );
}

export function LoadingSkeleton({
  rows = 5,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div className={cn('space-y-3', className)}>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-12 w-full animate-pulse rounded-lg bg-slate-200/70"
        />
      ))}
    </div>
  );
}
