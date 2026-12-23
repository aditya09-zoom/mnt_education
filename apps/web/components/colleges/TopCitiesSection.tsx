'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { CollegeListItem } from '@/lib/colleges/types';
import { ALLOWED_STATE, buildCollegesUrl } from '@/lib/colleges/filters';
import { CollegeCard } from './CollegeCard';
import { SplitHeading } from '../animations/SplitHeading';
import { Label } from '../ui';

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
      className="border-t border-slate-200/80 bg-white py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-end sm:justify-between sm:text-left">
          <div>
            <Label>Explore by City</Label>
            <SplitHeading
              as="h2"
              id="top-cities-heading"
              greenText="Top Colleges"
              blackText="in Uttar Pradesh"
              align="left"
              mobileCenter="sm"
              className="mt-2.5 text-2xl sm:text-3xl"
            />
          </div>

          {/* City Tabs */}
          <div
            role="tablist"
            aria-label="Top cities in Uttar Pradesh"
            className="flex justify-center gap-1 overflow-x-auto border-b border-slate-200 pb-0.5 sm:justify-start sm:border-b-0"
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
                  className={`relative inline-flex shrink-0 items-center gap-2 rounded-t-xl px-4 py-2.5 text-sm font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green ${
                    selected
                      ? 'border-b-[3px] border-mmt-green bg-mmt-neutral text-mmt-green shadow-sm'
                      : 'text-slate-600 hover:bg-mmt-neutral/60 hover:text-mmt-black'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${selected ? 'bg-mmt-gold' : 'bg-slate-400'}`} aria-hidden="true" />
                  <span>{b.city}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      selected
                        ? 'bg-mmt-tint text-mmt-green'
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
                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-mmt-green sm:text-xl">
                        Colleges in {b.city}
                      </h3>
                      <p className="text-xs text-slate-600 sm:text-sm">
                        {b.total} published {b.total === 1 ? 'college' : 'colleges'} in{' '}
                        {b.city}, Uttar Pradesh
                      </p>
                    </div>
                    <Link
                      href={viewAllHref}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-mmt-green/35 bg-white px-4 py-2 text-xs font-bold text-mmt-green transition hover:border-mmt-gold hover:bg-mmt-green hover:text-white sm:text-sm"
                    >
                      <span>View All Colleges</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>

                  {b.items.length === 0 ? (
                    <p className="rounded-xl bg-mmt-neutral px-4 py-8 text-center text-sm text-slate-500">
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
