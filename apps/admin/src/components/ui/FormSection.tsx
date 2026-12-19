import React from 'react';
import { cn } from '@/utils/cn';

export function FormSection({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        'rounded-xl border border-brand-border bg-white p-5 sm:p-6 shadow-card',
        className
      )}
    >
      <div className="border-b border-brand-border pb-3.5 mb-5">
        <h2 className="text-base font-semibold text-brand-navy">{title}</h2>
        {description && (
          <p className="mt-0.5 text-xs text-brand-secondary">{description}</p>
        )}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function FormField({
  label,
  required,
  error,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-brand-navy">
        {label}
        {required && <span className="text-brand-danger ml-0.5">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-brand-secondary">{hint}</p>}
      {error && <p className="text-xs text-brand-danger">{error}</p>}
    </div>
  );
}
