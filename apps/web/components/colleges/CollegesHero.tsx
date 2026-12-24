'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { CollegeFilterOptions, CollegeFilterParams } from '@/lib/colleges/types';
import {
  ALLOWED_CITIES,
  ALLOWED_STATE,
  DELHI_NCR_REGION,
  DELHI_NCR_STATES,
  buildCollegesUrl,
} from '@/lib/colleges/filters';
import { SplitHeading } from '../animations/SplitHeading';
import { LoadingButton } from '../LoadingButton';

export function CollegesHero({
  initialParams,
  filterOptions,
  totalCount,
  basePath = '/colleges',
  panIndiaDefault = false,
  customGreenHeading,
  customBlackHeading,
  customDescription,
  customBadgeLabel,
  lockedStream,
  lockedCourse,
}: {
  initialParams: CollegeFilterParams;
  filterOptions: CollegeFilterOptions;
  totalCount: number;
  basePath?: string;
  panIndiaDefault?: boolean;
  customGreenHeading?: string;
  customBlackHeading?: string;
  customDescription?: string;
  customBadgeLabel?: string;
  lockedStream?: string;
  lockedCourse?: string;
}) {
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const [q, setQ] = useState(initialParams.q ?? '');
  const [state, setState] = useState(
    initialParams.state ??
      (initialParams.region === DELHI_NCR_REGION ? DELHI_NCR_REGION : '')
  );
  const [city, setCity] = useState(initialParams.city ?? '');
  const [stream, setStream] = useState(initialParams.stream ?? '');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    setQ(initialParams.q ?? '');
    setState(
      initialParams.state ??
        (initialParams.region === DELHI_NCR_REGION ? DELHI_NCR_REGION : '')
    );
    setCity(initialParams.city ?? '');
    setStream(initialParams.stream ?? '');
  }, [
    initialParams.q,
    initialParams.state,
    initialParams.city,
    initialParams.stream,
    initialParams.region,
  ]);

  const availableStates =
    filterOptions.states.length > 0
      ? filterOptions.states.map((s) => s.value)
      : [...DELHI_NCR_STATES];

  const availableCities =
    filterOptions.cities.length > 0
      ? filterOptions.cities.map((c) => c.value)
      : [...ALLOWED_CITIES];

  const activeRegionLabel =
    initialParams.state ||
    (initialParams.region === DELHI_NCR_REGION
      ? 'Delhi NCR'
      : panIndiaDefault
        ? 'India'
        : ALLOWED_STATE);
  const locationLabel = initialParams.city
    ? `${initialParams.city}, ${activeRegionLabel}`
    : activeRegionLabel;
  const activeStream = initialParams.stream?.trim() || '';

  const greenHeading =
    customGreenHeading ??
    (activeStream ? `Explore ${activeStream} Colleges` : 'Explore Top Colleges');
  const blackHeading = customBlackHeading ?? `in ${locationLabel}`;

  const matchingCourseCount = activeStream
    ? filterOptions.courses.filter(
        (c) => c.stream.toLowerCase() === activeStream.toLowerCase()
      ).length
    : filterOptions.courses.length;

  const heroDescription =
    customDescription ??
    (activeStream
      ? `Discover verified ${activeStream.toLowerCase()} colleges in ${locationLabel}, explore available degree programs, compare tuition fees and admission criteria, and visit official college profiles.`
      : `Discover verified colleges across ${locationLabel}. Compare degree programs, fees, admissions, and campus profiles in one structured directory.`);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPending) return;

    const trimmedQ = q.trim();
    if (!trimmedQ && !state && !city && !stream) {
      setValidationError(
        'Please enter a college name or select a location or stream.'
      );
      searchInputRef.current?.focus();
      return;
    }

    if (trimmedQ.length === 1) {
      setValidationError('Please enter at least 2 characters to search.');
      searchInputRef.current?.focus();
      return;
    }

    setValidationError(null);
    const isNcrSelected = state === DELHI_NCR_REGION;
    const nextUrl = buildCollegesUrl(
      {
        ...initialParams,
        region: isNcrSelected ? DELHI_NCR_REGION : undefined,
        q: trimmedQ || undefined,
        state: !isNcrSelected && state ? state : undefined,
        city: city || undefined,
        stream: lockedStream ? undefined : stream || undefined,
        course: lockedCourse ? undefined : initialParams.course,
        page: 1,
      },
      basePath,
      { forceListing: basePath === '/colleges' }
    );
    startTransition(() => {
      router.push(nextUrl);
    });
  };

  return (
    <section
      aria-labelledby="colleges-hero-heading"
      className="border-b border-slate-200/80 bg-gradient-to-b from-mmt-tint/45 via-white to-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
          {/* Left Hero Copy & CTAs */}
          <div className="min-w-0 text-center lg:col-span-8">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-mmt-gold/45 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wide text-mmt-green shadow-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-mmt-gold" aria-hidden="true" />
                {customBadgeLabel ??
                  `${locationLabel}${activeStream ? ` • ${activeStream}` : ''}`}
              </span>

              <span className="inline-flex items-center rounded-full border border-mmt-green/20 bg-mmt-tint px-3 py-1 text-xs font-semibold text-mmt-green">
                {totalCount} Verified {totalCount === 1 ? 'College' : 'Colleges'}
              </span>
            </div>

            <SplitHeading
              as="h1"
              id="colleges-hero-heading"
              greenText={greenHeading}
              blackText={blackHeading}
              align="left"
              mobileCenter
              immediate
              className="mt-3.5 text-2xl sm:text-4xl lg:text-[2.55rem] lg:leading-[1.12]"
            />

            <p className="mx-auto mt-3 max-w-2xl text-pretty text-sm leading-relaxed text-slate-600 sm:text-base">
              {heroDescription}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <a
                href="#best-colleges"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-mmt-green bg-mmt-green px-5 py-2.5 text-sm font-semibold text-white transition hover:border-mmt-gold/70 hover:bg-mmt-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green"
              >
                <span>Browse Listed Colleges</span>
                <span className="text-mmt-gold-soft" aria-hidden="true">↓</span>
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
              </div>

              <dl className="mt-3.5 grid grid-cols-3 gap-2.5 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-100 bg-mmt-neutral/70 p-2.5">
                  <dt className="truncate text-[11px] font-medium text-slate-500">
                    Colleges
                  </dt>
                  <dd className="mt-1 text-lg font-extrabold text-mmt-black">
                    {totalCount}
                  </dd>
                </div>

                <div className="rounded-xl border border-slate-100 bg-mmt-neutral/70 p-2.5">
                  <dt className="truncate text-[11px] font-medium text-slate-500">
                    Courses
                  </dt>
                  <dd className="mt-1 text-lg font-extrabold text-mmt-black">
                    {matchingCourseCount}
                  </dd>
                </div>

                <div className="rounded-xl border border-slate-100 bg-mmt-neutral/70 p-2.5">
                  <dt className="truncate text-[11px] font-medium text-slate-500">
                    Cities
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
          noValidate
          role="search"
          aria-label={`Search ${activeStream ? `${activeStream} ` : ''}colleges in ${locationLabel}`}
          className={`mt-6 rounded-2xl border bg-white p-3 shadow-sm sm:p-4 ${
            validationError ? 'border-red-300 ring-2 ring-red-100' : 'border-slate-200'
          }`}
        >
          <div className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-5">
              <label htmlFor="hero-college-search" className="sr-only">
                Search colleges
              </label>
              <input
                ref={searchInputRef}
                id="hero-college-search"
                type="search"
                value={q}
                aria-invalid={Boolean(validationError && q.trim().length < 2)}
                aria-describedby={validationError ? 'hero-search-error' : undefined}
                onChange={(e) => {
                  setQ(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="Search college name, specialization, or city..."
                className={`min-h-[44px] w-full rounded-xl border bg-mmt-neutral/60 px-4 py-2.5 text-sm text-mmt-black placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 ${
                  validationError && q.trim().length < 2
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                    : 'border-slate-200 focus:border-mmt-green focus:ring-mmt-green/15'
                }`}
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="hero-state-select" className="sr-only">
                State
              </label>
              <select
                id="hero-state-select"
                value={state}
                onChange={(e) => {
                  setState(e.target.value);
                  setCity('');
                  if (validationError) setValidationError(null);
                }}
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-mmt-neutral/60 px-3 py-2.5 text-sm font-medium text-mmt-black focus:border-mmt-green focus:bg-white focus:outline-none focus:ring-2 focus:ring-mmt-green/15"
              >
                <option value="">All Regions &amp; States</option>
                <option value={DELHI_NCR_REGION}>Delhi NCR (All)</option>
                {availableStates.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="hero-city-select" className="sr-only">
                City
              </label>
              <select
                id="hero-city-select"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  if (validationError) setValidationError(null);
                }}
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

            {filterOptions.streams.length > 0 && (
              <div className="md:col-span-2">
                <label htmlFor="hero-stream-select" className="sr-only">
                  Course or stream
                </label>
                <select
                  id="hero-stream-select"
                  value={stream}
                  onChange={(e) => {
                    setStream(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-mmt-neutral/60 px-3 py-2.5 text-sm font-medium text-mmt-black focus:border-mmt-green focus:bg-white focus:outline-none focus:ring-2 focus:ring-mmt-green/15"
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

            <div
              className={
                filterOptions.streams.length > 0 ? 'md:col-span-1' : 'md:col-span-3'
              }
            >
              <LoadingButton
                type="submit"
                isLoading={isPending}
                loadingText="..."
                rounded="full"
                size="md"
                fullWidth
              >
                Search
              </LoadingButton>
            </div>
          </div>

          {validationError && (
            <p
              id="hero-search-error"
              role="alert"
              className="mt-2.5 text-left text-xs font-semibold text-red-600"
            >
              {validationError}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
