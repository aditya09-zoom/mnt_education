'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, MapPin, BookOpen } from 'lucide-react';
import type { CollegeFilterOptions, CollegeFilterParams } from '@/lib/colleges/types';
import { ALLOWED_CITIES, ALLOWED_STATE, buildCollegesUrl } from '@/lib/colleges/filters';

export function CollegesHero({
  initialParams,
  filterOptions,
}: {
  initialParams: CollegeFilterParams;
  filterOptions: CollegeFilterOptions;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initialParams.q ?? '');
  const [state, setState] = useState(initialParams.state ?? ALLOWED_STATE);
  const [city, setCity] = useState(initialParams.city ?? '');
  const [stream, setStream] = useState(initialParams.stream ?? '');

  const availableCities =
    filterOptions.cities.length > 0
      ? filterOptions.cities.map((c) => c.value)
      : [...ALLOWED_CITIES];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextUrl = buildCollegesUrl({
      q: q.trim() || undefined,
      state: state || ALLOWED_STATE,
      city: city || undefined,
      stream: stream || undefined,
      page: 1,
    });
    router.push(nextUrl);
  };

  return (
    <section
      aria-labelledby="colleges-hero-heading"
      className="border-b border-slate-200/80 bg-tint/45"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand shadow-sm ring-1 ring-slate-200/70">
            <MapPin size={13} aria-hidden="true" />
            Uttar Pradesh College Discovery
          </p>
          <h1
            id="colleges-hero-heading"
            className="mt-4 text-balance text-3xl font-extrabold tracking-tight text-navy sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]"
          >
            Find the Best Colleges in Uttar Pradesh
          </h1>
          <p className="mt-3 text-pretty text-base leading-relaxed text-slate-600 sm:text-lg">
            Explore top colleges in Noida and Greater Noida. Compare courses, fees,
            admissions, placements and other important college information.
          </p>
        </div>

        {/* Search & Quick Filter Bar */}
        <form
          onSubmit={handleSubmit}
          role="search"
          aria-label="Search colleges in Uttar Pradesh"
          className="mt-7 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4"
        >
          <div className="grid gap-3 md:grid-cols-12">
            {/* Search Input */}
            <div className="relative md:col-span-5">
              <label htmlFor="hero-college-search" className="sr-only">
                Search colleges
              </label>
              <Search
                size={18}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand"
                aria-hidden="true"
              />
              <input
                id="hero-college-search"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search college name, course, or city..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-3 text-sm text-navy placeholder:text-slate-400 focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/15"
              />
            </div>

            {/* State Select */}
            <div className="md:col-span-2">
              <label htmlFor="hero-state-select" className="sr-only">
                State
              </label>
              <select
                id="hero-state-select"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm font-medium text-navy focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/15"
              >
                <option value={ALLOWED_STATE}>{ALLOWED_STATE}</option>
              </select>
            </div>

            {/* City Select */}
            <div className="md:col-span-2">
              <label htmlFor="hero-city-select" className="sr-only">
                City
              </label>
              <select
                id="hero-city-select"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm font-medium text-navy focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/15"
              >
                <option value="">All Cities</option>
                {availableCities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Course / Stream Select (only if streams exist in DB) */}
            {filterOptions.streams.length > 0 && (
              <div className="relative md:col-span-2">
                <label htmlFor="hero-stream-select" className="sr-only">
                  Course or stream
                </label>
                <BookOpen
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <select
                  id="hero-stream-select"
                  value={stream}
                  onChange={(e) => setStream(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-medium text-navy focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/15"
                >
                  <option value="">All Streams</option>
                  {filterOptions.streams.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Search Button */}
            <div
              className={
                filterOptions.streams.length > 0 ? 'md:col-span-1' : 'md:col-span-3'
              }
            >
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
              >
                Search
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
