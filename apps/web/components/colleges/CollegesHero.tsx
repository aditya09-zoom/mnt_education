'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  MapPin,
  BookOpen,
  Building2,
  GraduationCap,
  ArrowDown,
  ShieldCheck,
} from 'lucide-react';
import type { CollegeFilterOptions, CollegeFilterParams } from '@/lib/colleges/types';
import { ALLOWED_CITIES, ALLOWED_STATE, buildCollegesUrl } from '@/lib/colleges/filters';
import { SplitHeading } from '../animations/SplitHeading';

export function CollegesHero({
  initialParams,
  filterOptions,
  totalCount,
}: {
  initialParams: CollegeFilterParams;
  filterOptions: CollegeFilterOptions;
  totalCount: number;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initialParams.q ?? '');
  const [state, setState] = useState(initialParams.state ?? ALLOWED_STATE);
  const [city, setCity] = useState(initialParams.city ?? '');
  const [stream, setStream] = useState(initialParams.stream ?? '');

  // Keep form inputs synchronized with URL search params (including back/forward and filter resets)
  useEffect(() => {
    setQ(initialParams.q ?? '');
    setState(initialParams.state ?? ALLOWED_STATE);
    setCity(initialParams.city ?? '');
    setStream(initialParams.stream ?? '');
  }, [initialParams.q, initialParams.state, initialParams.city, initialParams.stream]);

  const availableStates =
    filterOptions.states.length > 0
      ? filterOptions.states.map((s) => s.value)
      : [ALLOWED_STATE];

  const availableCities =
    filterOptions.cities.length > 0
      ? filterOptions.cities.map((c) => c.value)
      : [...ALLOWED_CITIES];

  const activeStateLabel = initialParams.state || ALLOWED_STATE;
  const locationLabel = initialParams.city
    ? `${initialParams.city}, ${activeStateLabel}`
    : activeStateLabel;
  const activeStream = initialParams.stream?.trim() || '';

  const greenHeading = activeStream
    ? `Explore ${activeStream} Colleges`
    : 'Explore Top Colleges';
  const blackHeading = `in ${locationLabel}`;

  const matchingCourseCount = activeStream
    ? filterOptions.courses.filter(
        (c) => c.stream.toLowerCase() === activeStream.toLowerCase()
      ).length
    : filterOptions.courses.length;

  const heroDescription = activeStream
    ? `Discover verified ${activeStream.toLowerCase()} colleges in ${locationLabel}, explore available degree programs, compare tuition fees and admission criteria, and visit official college profiles.`
    : `Discover verified colleges across ${locationLabel}. Compare degree programs, fees, admissions, and campus profiles in one structured directory.`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextUrl = buildCollegesUrl(
      {
        ...initialParams,
        q: q.trim() || undefined,
        state: state || ALLOWED_STATE,
        city: city || undefined,
        stream: stream || undefined,
        page: 1,
      },
      '/colleges',
      { forceListing: true }
    );
    router.push(nextUrl);
  };

  return (
    <section
      aria-labelledby="colleges-hero-heading"
      className="border-b border-slate-200/80 bg-gradient-to-b from-mmt-tint/45 via-white to-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
          {/* Left Hero Copy & CTAs */}
          <div className="min-w-0 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-mmt-gold/45 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wide text-mmt-green shadow-sm">
                <MapPin size={13} className="text-mmt-gold" aria-hidden="true" />
                {locationLabel}
                {activeStream ? ` • ${activeStream}` : ''}
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-mmt-green/20 bg-mmt-tint px-3 py-1 text-xs font-semibold text-mmt-green">
                <ShieldCheck size={13} className="text-mmt-green" aria-hidden="true" />
                {totalCount} Verified {totalCount === 1 ? 'College' : 'Colleges'}
              </span>
            </div>

            <SplitHeading
              as="h1"
              id="colleges-hero-heading"
              greenText={greenHeading}
              blackText={blackHeading}
              align="left"
              immediate
              className="mt-3.5 text-2xl sm:text-4xl lg:text-[2.55rem] lg:leading-[1.12]"
            />

            <p className="mt-3 max-w-2xl text-pretty text-sm leading-relaxed text-slate-600 sm:text-base">
              {heroDescription}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <a
                href="#best-colleges"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-mmt-green bg-mmt-green px-5 py-2.5 text-sm font-semibold text-white transition hover:border-mmt-gold/70 hover:bg-mmt-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green"
              >
                <span>Browse Listed Colleges</span>
                <ArrowDown size={15} className="text-mmt-gold-soft" aria-hidden="true" />
              </a>

              <Link
                href="/free-counselling"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-mmt-gold bg-white px-5 py-2.5 text-sm font-semibold text-mmt-green transition hover:bg-mmt-tint/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green"
              >
                Free Admission Guidance
              </Link>
            </div>
          </div>

          {/* Right Compact Verified Discovery Snapshot */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-mmt-green">
                  Directory Overview
                </span>
                <span className="rounded-full bg-mmt-neutral px-2.5 py-0.5 text-[11px] font-semibold text-mmt-black">
                  Live Supabase Data
                </span>
              </div>

              <dl className="mt-3.5 grid grid-cols-3 gap-2.5 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-100 bg-mmt-neutral/70 p-2.5">
                  <dt className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                    <Building2 size={12} className="shrink-0 text-mmt-green" aria-hidden="true" />
                    <span className="truncate">Colleges</span>
                  </dt>
                  <dd className="mt-1 text-lg font-extrabold text-mmt-black">
                    {totalCount}
                  </dd>
                </div>

                <div className="rounded-xl border border-slate-100 bg-mmt-neutral/70 p-2.5">
                  <dt className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                    <GraduationCap size={12} className="shrink-0 text-mmt-green" aria-hidden="true" />
                    <span className="truncate">Courses</span>
                  </dt>
                  <dd className="mt-1 text-lg font-extrabold text-mmt-black">
                    {matchingCourseCount}
                  </dd>
                </div>

                <div className="rounded-xl border border-slate-100 bg-mmt-neutral/70 p-2.5">
                  <dt className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                    <MapPin size={12} className="shrink-0 text-mmt-gold" aria-hidden="true" />
                    <span className="truncate">Cities</span>
                  </dt>
                  <dd className="mt-1 text-lg font-extrabold text-mmt-black">
                    {availableCities.length}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Search & Quick Filter Bar */}
        <form
          onSubmit={handleSubmit}
          role="search"
          aria-label={`Search ${activeStream ? `${activeStream} ` : ''}colleges in ${locationLabel}`}
          className="mt-6 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4"
        >
          <div className="grid gap-3 md:grid-cols-12">
            {/* Search Input */}
            <div className="relative md:col-span-5">
              <label htmlFor="hero-college-search" className="sr-only">
                Search colleges
              </label>
              <Search
                size={18}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mmt-green"
                aria-hidden="true"
              />
              <input
                id="hero-college-search"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search college name, specialization, or city..."
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-mmt-neutral/60 py-2.5 pl-10 pr-3 text-sm text-mmt-black placeholder:text-slate-400 focus:border-mmt-green focus:bg-white focus:outline-none focus:ring-2 focus:ring-mmt-green/15"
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
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-mmt-neutral/60 px-3 py-2.5 text-sm font-medium text-mmt-black focus:border-mmt-green focus:bg-white focus:outline-none focus:ring-2 focus:ring-mmt-green/15"
              >
                {availableStates.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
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
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-mmt-neutral/60 px-3 py-2.5 text-sm font-medium text-mmt-black focus:border-mmt-green focus:bg-white focus:outline-none focus:ring-2 focus:ring-mmt-green/15"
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
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-mmt-neutral/60 py-2.5 pl-9 pr-3 text-sm font-medium text-mmt-black focus:border-mmt-green focus:bg-white focus:outline-none focus:ring-2 focus:ring-mmt-green/15"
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
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-mmt-green bg-mmt-green px-4 py-2.5 text-sm font-semibold text-white transition hover:border-mmt-gold/70 hover:bg-mmt-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green"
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
