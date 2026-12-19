import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'blue',
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  tone?: 'blue' | 'navy' | 'amber' | 'green';
}) {
  const toneClasses = {
    blue: 'bg-brand-light-blue text-brand-blue',
    navy: 'bg-slate-100 text-brand-navy',
    amber: 'bg-amber-50 text-amber-600',
    green: 'bg-green-50 text-brand-success',
  };

  return (
    <div className="h-full rounded-xl border border-brand-border bg-white p-5 shadow-card hover:shadow-card-hover transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-brand-secondary">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold text-brand-navy">{value}</p>
          {subtitle && (
            <p className="mt-1 text-xs text-brand-secondary">{subtitle}</p>
          )}
        </div>
        <div className={cn('rounded-lg p-2.5 shrink-0', toneClasses[tone])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
