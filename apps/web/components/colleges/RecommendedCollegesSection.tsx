import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { CollegeListItem } from '@/lib/colleges/types';
import { ALLOWED_STATE, buildCollegesUrl } from '@/lib/colleges/filters';
import { CollegeCard } from './CollegeCard';

export function RecommendedCollegesSection({
  items,
  heading = 'Recommended Colleges in Uttar Pradesh',
  description = 'Explore published colleges across Noida and Greater Noida with verified course, fee, admission, and campus details.',
  className = 'py-14',
}: {
  items: CollegeListItem[];
  heading?: string;
  description?: string;
  className?: string;
}) {
  const viewAllHref = buildCollegesUrl({ state: ALLOWED_STATE });

  return (
    <section
      aria-labelledby="recommended-colleges-heading"
      className={className}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand">
              Uttar Pradesh Directory
            </p>
            <h2
              id="recommended-colleges-heading"
              className="mt-1 text-balance text-2xl font-extrabold tracking-tight text-navy sm:text-3xl"
            >
              {heading}
            </h2>
            <p className="mt-2 text-pretty text-sm leading-relaxed text-slate-600 sm:text-base">
              {description}
            </p>
          </div>

          <Link
            href={viewAllHref}
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-navy px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand sm:self-auto"
          >
            View All Colleges
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            No other published colleges in Uttar Pradesh are currently available.
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((college) => (
              <CollegeCard key={college.id} college={college} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
