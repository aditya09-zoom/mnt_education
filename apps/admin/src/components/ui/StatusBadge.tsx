import React from 'react';
import { cn } from '@/utils/cn';

const STATUS_STYLES: Record<string, string> = {
  PUBLISHED: 'bg-green-50 text-green-700 border-green-200',
  APPROVED: 'bg-green-50 text-green-700 border-green-200',
  ACTIVE: 'bg-green-50 text-green-700 border-green-200',
  VERIFIED: 'bg-green-50 text-green-700 border-green-200',
  CONVERTED: 'bg-green-50 text-green-700 border-green-200',
  DRAFT: 'bg-slate-100 text-slate-700 border-slate-200',
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  NEW: 'bg-blue-50 text-blue-700 border-blue-200',
  CONTACTED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  INTERESTED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  FOLLOW_UP_REQUIRED: 'bg-amber-50 text-amber-700 border-amber-200',
  SCHEDULED: 'bg-purple-50 text-purple-700 border-purple-200',
  NEEDS_REVIEW: 'bg-amber-50 text-amber-700 border-amber-200',
  INACTIVE: 'bg-slate-100 text-slate-600 border-slate-200',
  ARCHIVED: 'bg-slate-100 text-slate-600 border-slate-200',
  CLOSED: 'bg-slate-100 text-slate-600 border-slate-200',
  NOT_INTERESTED: 'bg-red-50 text-red-700 border-red-200',
  REJECTED: 'bg-red-50 text-red-700 border-red-200',
  SUSPENDED: 'bg-red-50 text-red-700 border-red-200',
};

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const normalized = status?.toUpperCase() ?? 'DRAFT';
  const style =
    STATUS_STYLES[normalized] ?? 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize whitespace-nowrap',
        style,
        className
      )}
    >
      {normalized.replace(/_/g, ' ').toLowerCase()}
    </span>
  );
}
