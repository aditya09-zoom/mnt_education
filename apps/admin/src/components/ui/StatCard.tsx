import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, TrendingDown, TrendingUp, type LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'blue',
  href,
  trend,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  tone?: 'blue' | 'navy' | 'amber' | 'gold' | 'green' | 'accent';
  href?: string;
  trend?: {
    delta: number;
    label?: string;
  } | null;
}) {
  const toneClasses: Record<string, string> = {
    blue: 'bg-brand-light-blue text-brand-blue',
    navy: 'bg-slate-100 text-brand-navy',
    amber: 'bg-amber-50 text-amber-600',
    gold: 'bg-amber-50 text-[#D99B1C]',
    green: 'bg-green-50 text-brand-success',
    accent: 'bg-orange-50 text-[#F97316]',
  };

  const inner = (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-brand-secondary">
            {title}
          </p>
          {href && (
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100" />
          )}
        </div>
        <p className="mt-2 text-2xl font-bold tracking-tight text-brand-navy">{value}</p>
        {trend && (
          <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold">
            {trend.delta > 0 ? (
              <span className="inline-flex items-center gap-0.5 text-green-600">
                <TrendingUp className="h-3 w-3" />+{trend.delta}
              </span>
            ) : trend.delta < 0 ? (
              <span className="inline-flex items-center gap-0.5 text-red-600">
                <TrendingDown className="h-3 w-3" />
                {trend.delta}
              </span>
            ) : (
              <span className="text-brand-secondary">No change</span>
            )}
            {trend.label && <span className="font-normal text-brand-secondary">{trend.label}</span>}
          </div>
        )}
        {subtitle && (
          <p className="mt-1 truncate text-xs text-brand-secondary">{subtitle}</p>
        )}
      </div>
      <div className={cn('rounded-xl p-2.5 shrink-0', toneClasses[tone] ?? toneClasses.blue)}>
        <Icon className="h-5 w-5" />
      </div>
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="group block h-full rounded-xl border border-brand-border bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-brand-blue/40 hover:shadow-card-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-blue"
      >
        {inner}
      </Link>
    );
  }

  return (
    <div className="h-full rounded-xl border border-brand-border bg-white p-5 shadow-card hover:shadow-card-hover transition-shadow">
      {inner}
    </div>
  );
}
