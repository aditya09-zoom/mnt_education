'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, BookOpen, ArrowRight } from 'lucide-react';
import type { CollegeFilterOptions } from '@/lib/colleges/types';
import { ALLOWED_CITIES, ALLOWED_STATE, buildCollegesUrl } from '@/lib/colleges/filters';

export function CollegesLandingHero({
  filterOptions,
}: {
  filterOptions: CollegeFilterOptions;
}) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [state, setState] = useState<string>(ALLOWED_STATE);
  const [city, setCity] = useState('');
  const [stream, setStream] = useState('');

  const availableCities =
    filterOptions.cities.length > 0
      ? filterOptions.cities.map((c) => c.value)
      : [...ALLOWED_CITIES];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = buildCollegesUrl(
      {
        q: q.trim() || undefined,
        state: state || ALLOWED_STATE,
        city: city || undefined,
        stream: stream || undefined,
        page: 1,
      },
      '/colleges',
      { forceListing: true }
    );
    router.push(url);
  };

  return (
    <section
      aria-labelledby="landing-hero-heading"
      className="border-b border-slate-200/80 bg-white"
    >
      <h1 id="landing-hero-heading" className="sr-only">
        Find the Right College in Uttar Pradesh
      </h1>

      {/* Clear Full-Width College Campus Hero Image (no baked-in text or overlays) */}
      <div className="mx-auto w-full max-w-7xl overflow-hidden bg-white px-4 pt-4 sm:px-6 lg:px-8">
        <Image
          src="/images/colleges-hero-campus.jpg"
          alt="CampusGuide Uttar Pradesh college campus"
          width={1152}
          height={864}
          priority
          fetchPriority="high"
          sizes="(max-width: 1280px) 100vw, 1280px"
          className="mx-auto h-auto max-h-[460px] w-full object-contain"
        />
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Full-Width Search Bar & Popular Searches below Hero Image */}
        <div>
          <form
            onSubmit={handleSubmit}
            role="search"
            aria-label="Search colleges in Uttar Pradesh"
            className="rounded-2xl border border-slate-200/90 bg-white/95 p-3 shadow-md backdrop-blur-sm sm:p-4"
          >
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
              <div className="relative sm:col-span-2 lg:col-span-4">
                <label htmlFor="landing-college-search" className="sr-only">
                  Search colleges
                </label>
                <Search
                  size={18}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand"
                  aria-hidden="true"
                />
                <input
                  id="landing-college-search"
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search by college name, course, or city..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-4 text-sm text-navy placeholder:text-slate-400 focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/15"
                />
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="landing-state-select" className="sr-only">
                  State
                </label>
                <select
                  id="landing-state-select"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm font-medium text-navy focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/15"
                >
                  <option value={ALLOWED_STATE}>{ALLOWED_STATE}</option>
                </select>
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="landing-city-select" className="sr-only">
                  City
                </label>
                <select
                  id="landing-city-select"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm font-medium text-navy focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/15"
                >
                  <option value="">All Cities</option>
                  {availableCities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative lg:col-span-2">
                <label htmlFor="landing-stream-select" className="sr-only">
                  Course or stream
                </label>
                <BookOpen
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <select
                  id="landing-stream-select"
                  value={stream}
                  onChange={(e) => setStream(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 text-sm font-medium text-navy focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/15"
                >
                  <option value="">All Streams</option>
                  {filterOptions.streams.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 lg:col-span-2">
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
                >
                  <span>Search</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          </form>

          {/* Quick Jump Links */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
            <span className="font-semibold text-slate-600">Popular searches:</span>
            <Link
              href={buildCollegesUrl({
                state: ALLOWED_STATE,
                city: 'Greater Noida',
                stream: 'Law',
              })}
              className="rounded-full bg-tint px-3 py-1 font-semibold text-brand transition hover:bg-brand hover:text-white"
            >
              Law in Greater Noida
            </Link>
            <Link
              href={buildCollegesUrl({
                state: ALLOWED_STATE,
                city: 'Noida',
              })}
              className="rounded-full bg-tint px-3 py-1 font-semibold text-brand transition hover:bg-brand hover:text-white"
            >
              Colleges in Noida
            </Link>
            <Link
              href={buildCollegesUrl({
                state: ALLOWED_STATE,
                featured: true,
              })}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 font-semibold text-navy transition hover:border-brand hover:text-brand"
            >
              Featured Colleges
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
