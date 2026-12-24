'use client';

import { useRef, useState, useTransition } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { CollegeFilterOptions } from '@/lib/colleges/types';
import {
  ALLOWED_CITIES,
  ALLOWED_STATE,
  DELHI_NCR_REGION,
  DELHI_NCR_STATES,
  buildCollegesUrl,
} from '@/lib/colleges/filters';
import { SplitHeading } from '../../animations/SplitHeading';
import { LoadingButton } from '../../LoadingButton';

export function CollegesLandingHero({
  filterOptions,
}: {
  filterOptions: CollegeFilterOptions;
}) {
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const [q, setQ] = useState('');
  const [state, setState] = useState<string>('');
  const [city, setCity] = useState('');
  const [stream, setStream] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const availableStates =
    filterOptions.states.length > 0
      ? filterOptions.states.map((s) => s.value)
      : [...DELHI_NCR_STATES];

  const availableCities =
    filterOptions.cities.length > 0
      ? filterOptions.cities
          .filter(
            (c) =>
              !state ||
              state === DELHI_NCR_REGION ||
              !c.state ||
              c.state.toLowerCase() === state.toLowerCase()
          )
          .map((c) => c.value)
      : [...ALLOWED_CITIES];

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
    const isNcr = state === DELHI_NCR_REGION;
    const url = buildCollegesUrl(
      {
        region: isNcr ? DELHI_NCR_REGION : undefined,
        q: trimmedQ || undefined,
        state: !isNcr && state ? state : undefined,
        city: city || undefined,
        stream: stream || undefined,
        page: 1,
      },
      '/colleges',
      { forceListing: true }
    );
    startTransition(() => {
      router.push(url);
    });
  };

  return (
    <section
      aria-labelledby="landing-hero-heading"
      className="border-b border-slate-200/80 bg-white"
    >
      <div className="mx-auto max-w-7xl px-4 pt-8 text-center sm:px-6 lg:px-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-mmt-gold/40 bg-mmt-neutral px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-mmt-green">
          <span className="h-1.5 w-1.5 rounded-full bg-mmt-gold" aria-hidden="true" />
          MMT Education • Uttar Pradesh Directory
        </span>
        <SplitHeading
          as="h1"
          id="landing-hero-heading"
          greenText="Find the Right College"
          blackText="in Uttar Pradesh"
          immediate
          className="mt-3 text-3xl sm:text-4xl lg:text-5xl"
        />
      </div>

      {/* Clear Full-Width College Campus Hero Image */}
      <div className="mx-auto w-full max-w-7xl overflow-hidden bg-white px-4 pt-4 sm:px-6 lg:px-8">
        <Image
          src="/images/colleges-hero-campus.jpg"
          alt="MMT Education Uttar Pradesh college campus"
          width={1152}
          height={864}
          priority
          fetchPriority="high"
          sizes="(max-width: 1280px) 100vw, 1280px"
          className="mx-auto h-auto max-h-[420px] w-full object-contain"
        />
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Full-Width Search Bar & Popular Searches below Hero Image */}
        <div>
          <form
            onSubmit={handleSubmit}
            noValidate
            role="search"
            aria-label="Search colleges in Uttar Pradesh"
            className={`rounded-2xl border bg-white p-3 shadow-md sm:p-4 ${
              validationError ? 'border-red-300 ring-2 ring-red-100' : 'border-slate-200/90'
            }`}
          >
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
              <div className="sm:col-span-2 lg:col-span-4">
                <label htmlFor="landing-college-search" className="sr-only">
                  Search colleges
                </label>
                <input
                  ref={searchInputRef}
                  id="landing-college-search"
                  type="search"
                  value={q}
                  aria-invalid={Boolean(validationError && !q.trim())}
                  aria-describedby={validationError ? 'landing-search-error' : undefined}
                  onChange={(e) => {
                    setQ(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="Search by college name, course, or city..."
                  className={`min-h-[44px] w-full rounded-xl border bg-mmt-neutral/60 px-4 py-2.5 text-sm text-mmt-black placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 ${
                    validationError && q.trim().length < 2
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                      : 'border-slate-200 focus:border-mmt-green focus:ring-mmt-green/15'
                  }`}
                />
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="landing-state-select" className="sr-only">
                  State
                </label>
                <select
                  id="landing-state-select"
                  value={state}
                  onChange={(e) => {
                    setState(e.target.value);
                    setCity('');
                    if (validationError) setValidationError(null);
                  }}
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-mmt-neutral/60 px-3 py-2.5 text-sm font-medium text-mmt-black focus:border-mmt-green focus:bg-white focus:outline-none focus:ring-2 focus:ring-mmt-green/15"
                >
                  <option value="">Select Location / State</option>
                  <option value={ALLOWED_STATE}>{ALLOWED_STATE}</option>
                  <option value={DELHI_NCR_REGION}>Delhi NCR (All)</option>
                  {availableStates
                    .filter((s) => s !== ALLOWED_STATE)
                    .map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="landing-city-select" className="sr-only">
                  City
                </label>
                <select
                  id="landing-city-select"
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

              <div className="lg:col-span-2">
                <label htmlFor="landing-stream-select" className="sr-only">
                  Course or stream
                </label>
                <select
                  id="landing-stream-select"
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

              <div className="sm:col-span-2 lg:col-span-2">
                <LoadingButton
                  type="submit"
                  isLoading={isPending}
                  loadingText="Searching..."
                  rounded="full"
                  size="md"
                  fullWidth
                >
                  <span>Search</span>
                  <span className="text-mmt-gold-soft" aria-hidden="true">
                    →
                  </span>
                </LoadingButton>
              </div>
            </div>

            {validationError && (
              <p
                id="landing-search-error"
                role="alert"
                className="mt-2.5 text-left text-xs font-semibold text-red-600"
              >
                {validationError}
              </p>
            )}
          </form>

          {/* Quick Jump Links */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm lg:justify-start">
            <span className="font-semibold text-slate-600">Popular searches:</span>
            <Link
              href={buildCollegesUrl({ region: DELHI_NCR_REGION })}
              className="rounded-full border border-mmt-green/15 bg-mmt-tint px-3 py-1 font-semibold text-mmt-green transition hover:border-mmt-gold hover:bg-mmt-green hover:text-white"
            >
              Delhi NCR Colleges
            </Link>
            <Link
              href={buildCollegesUrl({ state: 'Delhi' })}
              className="rounded-full border border-mmt-green/15 bg-mmt-tint px-3 py-1 font-semibold text-mmt-green transition hover:border-mmt-gold hover:bg-mmt-green hover:text-white"
            >
              Colleges in Delhi
            </Link>
            <Link
              href={buildCollegesUrl({
                state: ALLOWED_STATE,
                city: 'Greater Noida',
                stream: 'Law',
              })}
              className="rounded-full border border-mmt-green/15 bg-mmt-tint px-3 py-1 font-semibold text-mmt-green transition hover:border-mmt-gold hover:bg-mmt-green hover:text-white"
            >
              Law in Greater Noida
            </Link>
            <Link
              href={buildCollegesUrl({
                state: ALLOWED_STATE,
                city: 'Noida',
              })}
              className="rounded-full border border-mmt-green/15 bg-mmt-tint px-3 py-1 font-semibold text-mmt-green transition hover:border-mmt-gold hover:bg-mmt-green hover:text-white"
            >
              Colleges in Noida
            </Link>
            <Link
              href={buildCollegesUrl({
                state: ALLOWED_STATE,
                featured: true,
              })}
              className="rounded-full border border-mmt-gold/40 bg-white px-3 py-1 font-semibold text-mmt-black transition hover:border-mmt-green hover:text-mmt-green"
            >
              Featured Colleges
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
