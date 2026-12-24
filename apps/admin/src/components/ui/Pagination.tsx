'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;

function buildPageNumbers(current: number, totalPages: number): Array<number | 'ellipsis'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(totalPages - 1, current + 1);

  if (left > 2) pages.push('ellipsis');
  for (let p = left; p <= right; p++) pages.push(p);
  if (right < totalPages - 1) pages.push('ellipsis');
  pages.push(totalPages);
  return pages;
}

export function Pagination({
  page,
  totalPages,
  total,
  limit = 20,
  onPageChange,
  onLimitChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  limit?: number;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
}) {
  if (total <= 0) return null;

  const safeTotalPages = Math.max(1, totalPages);
  const startRecord = (page - 1) * limit + 1;
  const endRecord = Math.min(total, page * limit);
  const pageNumbers = buildPageNumbers(page, safeTotalPages);

  return (
    <div className="flex flex-col lg:flex-row items-center justify-between gap-3 border-t border-brand-border bg-white px-4 py-3 text-xs text-brand-secondary rounded-b-xl">
      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
        <span>
          Showing{' '}
          <strong className="text-brand-navy">
            {startRecord}–{endRecord}
          </strong>{' '}
          of <strong className="text-brand-navy">{total}</strong> records
        </span>

        {onLimitChange && (
          <label className="inline-flex items-center gap-1.5">
            <span>Rows:</span>
            <select
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              aria-label="Rows per page"
              className="rounded-lg border border-brand-border bg-white px-2 py-1 text-xs font-semibold text-brand-navy focus:border-brand-blue focus:outline-none"
            >
              {PAGE_SIZE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-brand-border bg-white px-2.5 py-1.5 font-medium text-brand-navy hover:bg-brand-bg disabled:opacity-40 disabled:pointer-events-none"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Prev
        </button>

        {pageNumbers.map((p, idx) =>
          p === 'ellipsis' ? (
            <span key={`e-${idx}`} className="px-1.5 text-slate-400">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              aria-current={p === page ? 'page' : undefined}
              onClick={() => onPageChange(p)}
              className={cn(
                'min-w-[30px] rounded-lg px-2 py-1.5 font-semibold transition-colors',
                p === page
                  ? 'bg-brand-blue text-white'
                  : 'border border-brand-border bg-white text-brand-navy hover:bg-brand-light-blue hover:text-brand-blue'
              )}
            >
              {p}
            </button>
          )
        )}

        <button
          type="button"
          disabled={page >= safeTotalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-brand-border bg-white px-2.5 py-1.5 font-medium text-brand-navy hover:bg-brand-bg disabled:opacity-40 disabled:pointer-events-none"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
