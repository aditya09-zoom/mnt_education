'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import type { CollegeListItem } from '@/lib/colleges/types';
import { ALLOWED_STATE, buildCollegesUrl } from '@/lib/colleges/filters';
import { CollegeCard } from './CollegeCard';

interface CityBucket {
  city: 'Greater Noida' | 'Noida';
  items: CollegeListItem[];
  total: number;
}

export function TopCitiesSection({ buckets }: { buckets: CityBucket[] }) {
  const [selectedCity, setSelectedCity] = useState<'Greater Noida' | 'Noida'>(
    buckets[0]?.city ?? 'Greater Noida'
  );

  return (
    <section
      aria-labelledby="top-cities-heading"
      className="border-t border-slate-200/80 bg-slate-50/60 py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand">
              Explore by City
            </p>
            <h2
              id="top-cities-heading"
              className="mt-1 text-balance text-2xl font-extrabold tracking-tight text-navy sm:text-3xl"
            >
              Top Colleges in Uttar Pradesh
            </h2>
          </div>

          {/* City Tabs */}
          <div
            role="tablist"
            aria-label="Top cities in Uttar Pradesh"
            className="flex gap-1 overflow-x-auto border-b border-slate-200 pb-0.5 sm:border-b-0"
          >
            {buckets.map((b) => {
              const selected = b.city === selectedCity;
              const tabId = `city-tab-${b.city.toLowerCase().replace(/\s+/g, '-')}`;
              return (
                <button
                  key={b.city}
                  id={tabId}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedCity(b.city)}
                  className={`relative inline-flex shrink-0 items-center gap-2 rounded-t-xl px-4 py-2.5 text-sm font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand ${
                    selected
                      ? 'border-b-[3px] border-brand bg-white text-brand shadow-sm'
                      : 'text-slate-600 hover:bg-white/70 hover:text-navy'
                  }`}
                >
                  <MapPin size={14} aria-hidden="true" />
                  <span>{b.city}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      selected
                        ? 'bg-tint text-brand'
                        : 'bg-slate-200/80 text-slate-700'
                    }`}
                  >
                    {b.total}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* City Panels */}
        <div className="mt-6">
          {buckets.map((b) => {
            const isSelected = b.city === selectedCity;
            const tabId = `city-tab-${b.city.toLowerCase().replace(/\s+/g, '-')}`;
            const viewAllHref = buildCollegesUrl({
              state: ALLOWED_STATE,
              city: b.city,
            });

            return (
              <div
                key={b.city}
                role="tabpanel"
                aria-labelledby={tabId}
                hidden={!isSelected}
                tabIndex={isSelected ? 0 : undefined}
              >
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-navy sm:text-xl">
                        Colleges in {b.city}
                      </h3>
                      <p className="text-xs text-slate-500 sm:text-sm">
                        {b.total} published {b.total === 1 ? 'college' : 'colleges'} in{' '}
                        {b.city}, Uttar Pradesh
                      </p>
                    </div>
                    <Link
                      href={viewAllHref}
                      className="inline-flex items-center gap-1.5 rounded-full bg-tint px-4 py-2 text-xs font-bold text-brand transition hover:bg-brand hover:text-white sm:text-sm"
                    >
                      View All Colleges
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>

                  {b.items.length === 0 ? (
                    <p className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                      No published colleges are currently listed for {b.city}.
                    </p>
                  ) : (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {b.items.map((college) => (
                        <CollegeCard key={college.id} college={college} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
