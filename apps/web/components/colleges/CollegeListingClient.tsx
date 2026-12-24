'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type {
  CollegeFilterOptions,
  CollegeFilterParams,
  CollegeListItem,
  CollegeSortOption,
} from '@/lib/colleges/types';
import {
  ALLOWED_STATE,
  DELHI_NCR_REGION,
  FEE_RANGE_DEFS,
  PLACEMENT_FILTER_DEFS,
  SORT_OPTIONS,
  buildCollegesUrl,
  countActiveFilters,
} from '@/lib/colleges/filters';
import { formatCollegeType } from '@/lib/colleges/format';
import { CollegeCard } from './CollegeCard';
import { CollegeCardSkeletonGrid } from './CollegeCardSkeleton';
import { SplitHeading } from '../animations/SplitHeading';
import { LoadingButton, LoadingLinkButton } from '../LoadingButton';
import { useStudentPortal } from '../student/StudentPortalProvider';

interface Props {
  params: CollegeFilterParams;
  options: CollegeFilterOptions;
  items: CollegeListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  error: string | null;
  basePath?: string;
  panIndiaDefault?: boolean;
  lockedStream?: string;
  lockedCourse?: string;
  lockedState?: string;
  customSectionTitle?: string;
  customSectionSubtitle?: string;
}

interface FilterSectionProps {
  title: string;
  children: React.ReactNode;
}

function FilterGroup({ title, children }: FilterSectionProps) {
  return (
    <fieldset className="border-b border-slate-100 py-4 first:pt-0 last:border-b-0 last:pb-0">
      <legend className="mb-2.5 text-xs font-bold uppercase tracking-wider text-navy">
        {title}
      </legend>
      <div className="space-y-1.5">{children}</div>
    </fieldset>
  );
}

export function CollegeListingClient({
  params,
  options,
  items,
  total,
  page,
  limit,
  totalPages,
  error,
  basePath = '/colleges',
  panIndiaDefault = false,
  lockedStream,
  lockedCourse,
  lockedState,
  customSectionTitle,
  customSectionSubtitle,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeParams, setActiveParams] = useState<CollegeFilterParams>(params);
  const { compareIds, maxCompare, clearCompare } = useStudentPortal();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setActiveParams(params);
  }, [params]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (drawerOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [drawerOpen]);

  const navigateWithParams = (patch: Partial<CollegeFilterParams>) => {
    const next: CollegeFilterParams = {
      ...activeParams,
      ...patch,
      page: patch.page ?? 1,
    };
    setActiveParams(next);
    const urlNext: CollegeFilterParams = {
      ...next,
      stream: lockedStream ? undefined : next.stream,
      course: lockedCourse ? undefined : next.course,
      state: lockedState ? undefined : next.state,
    };
    const url = buildCollegesUrl(urlNext, basePath, {
      forceListing: basePath === '/colleges',
    });
    startTransition(() => {
      router.push(url, { scroll: false });
    });
  };

  const clearAllFilters = () => {
    const resetParams: CollegeFilterParams = {
      sort: activeParams.sort,
      ...(lockedStream ? { stream: activeParams.stream } : {}),
      ...(lockedCourse ? { course: activeParams.course } : {}),
      ...(lockedState ? { state: activeParams.state } : {}),
    };
    setActiveParams(resetParams);
    const url = buildCollegesUrl(
      { sort: activeParams.sort },
      basePath,
      { forceListing: basePath === '/colleges' }
    );
    startTransition(() => {
      router.push(url, { scroll: false });
    });
    setDrawerOpen(false);
  };

  const toggleCollegeType = (typeVal: string) => {
    const upper = typeVal.toUpperCase();
    const current = new Set(
      (activeParams.type ?? []).map((t) => t.toUpperCase())
    );
    if (current.has(upper)) {
      current.delete(upper);
    } else {
      current.add(upper);
    }
    navigateWithParams({ type: current.size > 0 ? [...current] : undefined });
  };

  const activeFilterCount = countActiveFilters({
    ...activeParams,
    stream: lockedStream ? undefined : activeParams.stream,
    course: lockedCourse ? undefined : activeParams.course,
    state: lockedState ? undefined : activeParams.state,
  });

  const visibleCourseOptions = activeParams.stream
    ? options.courses.filter(
        (c) => c.stream.toLowerCase() === activeParams.stream!.toLowerCase()
      )
    : options.courses;

  const availableSortOptions = SORT_OPTIONS.filter((opt) => {
    if (opt.value === 'package_desc') return options.placementFilters.length > 0;
    if (opt.value === 'fee_asc' || opt.value === 'fee_desc') {
      return options.feeRanges.length > 0;
    }
    return true;
  });

  const safeSortValue = availableSortOptions.some((o) => o.value === params.sort)
    ? (params.sort ?? 'featured')
    : 'featured';

  const activeRegionLabel =
    params.state ||
    (params.region === DELHI_NCR_REGION
      ? 'Delhi NCR'
      : panIndiaDefault
        ? 'India'
        : ALLOWED_STATE);
  const locationLabel = params.city
    ? `${params.city}, ${activeRegionLabel}`
    : activeRegionLabel;

  const listingGreenHeading =
    customSectionTitle ??
    (params.stream ? `${params.stream} Colleges` : 'Best Colleges');
  const listingBlackHeading = customSectionTitle ? '' : `in ${locationLabel}`;

  // Build removable active filter chips
  const activeChips: Array<{ key: string; label: string; onRemove: () => void }> = [];
  if (activeParams.region) {
    activeChips.push({
      key: 'region',
      label: 'Region: Delhi NCR',
      onRemove: () => navigateWithParams({ region: undefined }),
    });
  }
  if (activeParams.q) {
    activeChips.push({
      key: 'q',
      label: `Search: "${activeParams.q}"`,
      onRemove: () => navigateWithParams({ q: undefined }),
    });
  }
  if (activeParams.state && !lockedState) {
    activeChips.push({
      key: 'state',
      label: `State: ${activeParams.state}`,
      onRemove: () => navigateWithParams({ state: undefined, city: undefined }),
    });
  }
  if (activeParams.city) {
    activeChips.push({
      key: 'city',
      label: `City: ${activeParams.city}`,
      onRemove: () => navigateWithParams({ city: undefined }),
    });
  }
  for (const t of activeParams.type ?? []) {
    activeChips.push({
      key: `type-${t}`,
      label: `Type: ${formatCollegeType(t)}`,
      onRemove: () => toggleCollegeType(t),
    });
  }
  if (activeParams.stream && !lockedStream) {
    activeChips.push({
      key: 'stream',
      label: `Stream: ${activeParams.stream}`,
      onRemove: () => navigateWithParams({ stream: undefined }),
    });
  }
  if (activeParams.course && !lockedCourse) {
    const matchedCourse = options.courses.find((c) => c.slug === activeParams.course);
    activeChips.push({
      key: 'course',
      label: `Course: ${matchedCourse?.name ?? activeParams.course}`,
      onRemove: () => navigateWithParams({ course: undefined }),
    });
  }
  if (activeParams.mode) {
    activeChips.push({
      key: 'mode',
      label: `Mode: ${activeParams.mode}`,
      onRemove: () => navigateWithParams({ mode: undefined }),
    });
  }
  if (activeParams.exam) {
    activeChips.push({
      key: 'exam',
      label: `Exam: ${activeParams.exam}`,
      onRemove: () => navigateWithParams({ exam: undefined }),
    });
  }
  if (activeParams.specialization) {
    activeChips.push({
      key: 'specialization',
      label: `Specialization: ${activeParams.specialization}`,
      onRemove: () => navigateWithParams({ specialization: undefined }),
    });
  }
  if (activeParams.fee) {
    const feeLabel =
      FEE_RANGE_DEFS.find((f) => f.value === activeParams.fee)?.label ??
      activeParams.fee;
    activeChips.push({
      key: 'fee',
      label: `Fees: ${feeLabel}`,
      onRemove: () => navigateWithParams({ fee: undefined }),
    });
  }
  if (activeParams.accreditation) {
    activeChips.push({
      key: 'accreditation',
      label: `Accreditation: ${activeParams.accreditation}`,
      onRemove: () => navigateWithParams({ accreditation: undefined }),
    });
  }
  if (activeParams.placement) {
    const pLabel =
      PLACEMENT_FILTER_DEFS.find((p) => p.value === activeParams.placement)?.label ??
      activeParams.placement;
    activeChips.push({
      key: 'placement',
      label: `Placements: ${pLabel}`,
      onRemove: () => navigateWithParams({ placement: undefined }),
    });
  }
  if (activeParams.featured) {
    activeChips.push({
      key: 'featured',
      label: 'Featured Only',
      onRemove: () => navigateWithParams({ featured: undefined }),
    });
  }

  const startIdx = total === 0 ? 0 : (page - 1) * limit + 1;
  const endIdx = Math.min(total, page * limit);

  const renderFiltersContent = () => (
    <div className="space-y-1">
      {/* Region: Delhi NCR */}
      <FilterGroup title="Region">
        <label className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50">
          <span className="flex items-center gap-2 text-navy">
            <input
              type="checkbox"
              checked={activeParams.region === DELHI_NCR_REGION}
              onChange={(e) =>
                navigateWithParams({
                  region: e.target.checked ? DELHI_NCR_REGION : undefined,
                  city: undefined,
                })
              }
              className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
            />
            <span>Delhi NCR (Delhi, UP, Haryana)</span>
          </span>
        </label>
      </FilterGroup>

      {/* Location: State & City */}
      {((!lockedState && options.states.length > 0) || options.cities.length > 0) && (
        <FilterGroup title="Location">
          {!lockedState && options.states.length > 0 && (
            <div className="max-h-48 space-y-1 overflow-y-auto pr-1">
              {options.states.map((st) => {
                const stateActive =
                  activeParams.state?.toLowerCase() === st.value.toLowerCase();
                return (
                  <label
                    key={st.value}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50"
                  >
                    <span className="flex items-center gap-2 text-navy">
                      <input
                        type="checkbox"
                        checked={stateActive}
                        onChange={() =>
                          navigateWithParams({
                            state: stateActive ? undefined : st.value,
                            city: undefined,
                          })
                        }
                        className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
                      />
                      <span className="truncate">{st.label}</span>
                    </span>
                    <span className="text-xs text-slate-400">{st.count}</span>
                  </label>
                );
              })}
            </div>
          )}

          {options.cities.length > 0 && (
            <div
              className={`${!lockedState && options.states.length > 0 ? 'mt-2 border-t border-slate-100 pt-2' : ''} max-h-48 space-y-1 overflow-y-auto pr-1`}
            >
              {options.cities.map((c) => {
                const active =
                  activeParams.city?.toLowerCase() === c.value.toLowerCase();
                return (
                  <label
                    key={c.value}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50"
                  >
                    <span className="flex items-center gap-2 text-navy">
                      <input
                        type="checkbox"
                        checked={active}
                        onChange={() =>
                          navigateWithParams({
                            city: active ? undefined : c.value,
                            ...(active || lockedState
                              ? {}
                              : { state: c.state || activeParams.state }),
                          })
                        }
                        className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
                      />
                      <span>{c.label}</span>
                    </span>
                    <span className="text-xs text-slate-400">{c.count}</span>
                  </label>
                );
              })}
            </div>
          )}
        </FilterGroup>
      )}

      {/* College Type */}
      {options.collegeTypes.length > 0 && (
        <FilterGroup title="Ownership / Type">
          {options.collegeTypes.map((t) => {
            const checked = (activeParams.type ?? []).some(
              (val) => val.toUpperCase() === t.value.toUpperCase()
            );
            return (
              <label
                key={t.value}
                className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50"
              >
                <span className="flex items-center gap-2 text-navy">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCollegeType(t.value)}
                    className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
                  />
                  <span>{t.label}</span>
                </span>
                <span className="text-xs text-slate-400">{t.count}</span>
              </label>
            );
          })}
        </FilterGroup>
      )}

      {/* Stream */}
      {!lockedStream && options.streams.length > 0 && (
        <FilterGroup title="Stream">
          {options.streams.map((s) => {
            const active =
              activeParams.stream?.toLowerCase() === s.value.toLowerCase();
            return (
              <label
                key={s.value}
                className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50"
              >
                <span className="flex items-center gap-2 text-navy">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() =>
                      navigateWithParams({
                        stream: active ? undefined : s.value,
                      })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
                  />
                  <span>{s.label}</span>
                </span>
                <span className="text-xs text-slate-400">{s.count}</span>
              </label>
            );
          })}
        </FilterGroup>
      )}

      {/* Courses */}
      {!lockedCourse && visibleCourseOptions.length > 0 && (
        <FilterGroup title="Course">
          <div className="max-h-52 space-y-1 overflow-y-auto pr-1">
            {visibleCourseOptions.map((c) => {
              const active = activeParams.course === c.slug;
              return (
                <label
                  key={c.id}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50"
                >
                  <span className="flex min-w-0 items-center gap-2 text-navy">
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() =>
                        navigateWithParams({
                          course: active ? undefined : c.slug,
                        })
                      }
                      className="h-4 w-4 shrink-0 rounded border-slate-300 text-brand focus:ring-brand"
                    />
                    <span className="truncate" title={c.name}>
                      {c.name}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-slate-400">{c.count}</span>
                </label>
              );
            })}
          </div>
        </FilterGroup>
      )}

      {/* Annual Fees */}
      {options.feeRanges.length > 0 && (
        <FilterGroup title="Annual Fees">
          {options.feeRanges.map((f) => {
            const active = activeParams.fee === f.value;
            return (
              <label
                key={f.value}
                className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50"
              >
                <span className="flex items-center gap-2 text-navy">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() =>
                      navigateWithParams({ fee: active ? undefined : f.value })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
                  />
                  <span>{f.label}</span>
                </span>
                <span className="text-xs text-slate-400">{f.count}</span>
              </label>
            );
          })}
        </FilterGroup>
      )}

      {/* Accreditation */}
      {options.accreditations.length > 0 && (
        <FilterGroup title="Accreditation">
          <div className="max-h-44 space-y-1 overflow-y-auto pr-1">
            {options.accreditations.map((a) => {
              const active =
                activeParams.accreditation?.toLowerCase() ===
                a.value.toLowerCase();
              return (
                <label
                  key={a.value}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50"
                >
                  <span className="flex min-w-0 items-center gap-2 text-navy">
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() =>
                        navigateWithParams({
                          accreditation: active ? undefined : a.value,
                        })
                      }
                      className="h-4 w-4 shrink-0 rounded border-slate-300 text-brand focus:ring-brand"
                    />
                    <span className="truncate">{a.label}</span>
                  </span>
                  <span className="shrink-0 text-xs text-slate-400">{a.count}</span>
                </label>
              );
            })}
          </div>
        </FilterGroup>
      )}

      {/* Study Mode */}
      {options.studyModes.length > 0 && (
        <FilterGroup title="Study Mode">
          {options.studyModes.map((m) => {
            const active =
              activeParams.mode?.toLowerCase() === m.value.toLowerCase();
            return (
              <label
                key={m.value}
                className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50"
              >
                <span className="flex items-center gap-2 text-navy">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() =>
                      navigateWithParams({ mode: active ? undefined : m.value })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
                  />
                  <span>{m.label}</span>
                </span>
                <span className="text-xs text-slate-400">{m.count}</span>
              </label>
            );
          })}
        </FilterGroup>
      )}

      {/* Entrance Exams */}
      {options.entranceExams.length > 0 && (
        <FilterGroup title="Entrance Exam">
          <div className="max-h-48 space-y-1 overflow-y-auto pr-1">
            {options.entranceExams.slice(0, 14).map((ex) => {
              const active =
                activeParams.exam?.toLowerCase() === ex.value.toLowerCase();
              return (
                <label
                  key={ex.value}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50"
                >
                  <span className="flex items-center gap-2 text-navy">
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() =>
                        navigateWithParams({
                          exam: active ? undefined : ex.value,
                        })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
                    />
                    <span className="truncate">{ex.label}</span>
                  </span>
                  <span className="text-xs text-slate-400">{ex.count}</span>
                </label>
              );
            })}
          </div>
        </FilterGroup>
      )}

      {/* Placements */}
      {options.placementFilters.length > 0 && (
        <FilterGroup title="Placements">
          {options.placementFilters.map((p) => {
            const active = activeParams.placement === p.value;
            return (
              <label
                key={p.value}
                className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50"
              >
                <span className="flex items-center gap-2 text-navy">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() =>
                      navigateWithParams({
                        placement: active ? undefined : p.value,
                      })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
                  />
                  <span>{p.label}</span>
                </span>
                <span className="text-xs text-slate-400">{p.count}</span>
              </label>
            );
          })}
        </FilterGroup>
      )}

      {/* Featured */}
      {options.featuredCount > 0 && (
        <FilterGroup title="Highlights">
          <label className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50">
            <span className="flex items-center gap-2 text-navy">
              <input
                type="checkbox"
                checked={Boolean(activeParams.featured)}
                onChange={(e) =>
                  navigateWithParams({
                    featured: e.target.checked ? true : undefined,
                  })
                }
                className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
              />
              <span>Featured Colleges</span>
            </span>
            <span className="text-xs text-slate-400">{options.featuredCount}</span>
          </label>
        </FilterGroup>
      )}
    </div>
  );

  return (
    <section
      id="best-colleges"
      aria-labelledby="best-colleges-heading"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      {/* Section Heading */}
      <div className="mb-6 border-b border-slate-200 pb-5 text-center">
        <SplitHeading
          as="h2"
          id="best-colleges-heading"
          greenText={listingGreenHeading}
          blackText={listingBlackHeading}
          align="center"
          className="text-2xl sm:text-3xl"
        />
        <p className="mx-auto mt-3 max-w-3xl text-pretty text-sm leading-relaxed text-slate-600 sm:text-base">
          {customSectionSubtitle ??
            (params.stream
              ? `Browse verified ${params.stream.toLowerCase()} institutions across ${locationLabel}, compare degree specializations and tuition fees, and open detailed college profiles.`
              : `Explore verified colleges across ${locationLabel} and filter by city, stream, course, ownership, accreditation, and annual fees.`)}
        </p>
      </div>

      {/* Controls Bar: Mobile Filter Button, Result Count, Sort */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-expanded={drawerOpen}
            aria-controls="mobile-filter-drawer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-navy hover:border-brand hover:text-brand lg:hidden"
          >
            Filters
            {activeFilterCount > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1.5 text-[11px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          <p className="text-sm text-slate-600" aria-live="polite">
            {total > 0 ? (
              <>
                Showing <strong className="text-navy">{startIdx}–{endIdx}</strong> of{' '}
                <strong className="text-navy">{total}</strong>{' '}
                {total === 1 ? 'college' : 'colleges'}
              </>
            ) : (
              <>
                <strong className="text-navy">0</strong> colleges found
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="college-sort-select"
            className="text-xs font-semibold text-slate-600 sm:text-sm"
          >
            Sort by:
          </label>
          <select
            id="college-sort-select"
            value={safeSortValue}
            onChange={(e) =>
              navigateWithParams({ sort: e.target.value as CollegeSortOption })
            }
            className="min-h-[44px] rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-navy focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/15 sm:text-sm"
          >
            {availableSortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeChips.length > 0 && (
        <div
          className="mb-5 flex flex-wrap items-center gap-2"
          aria-label="Active filters"
        >
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Active Filters:
          </span>
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.onRemove}
              className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-tint px-3 py-1 text-xs font-semibold text-brand transition hover:bg-brand hover:text-white"
            >
              <span>{chip.label}</span>
              <span aria-hidden="true">×</span>
            </button>
          ))}
          <button
            type="button"
            onClick={clearAllFilters}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:text-navy"
          >
            Clear All Filters
          </button>
        </div>
      )}

      {/* Two-column Layout: Desktop Sidebar + Main Results */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside
          aria-label="Filter colleges"
          className="hidden lg:col-span-3 lg:block"
        >
          <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-navy">Filters</h3>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs font-semibold text-brand hover:underline"
                >
                  Reset ({activeFilterCount})
                </button>
              )}
            </div>
            {renderFiltersContent()}
          </div>
        </aside>

        {/* Results Column */}
        <div className="min-w-0 lg:col-span-9">
          {error ? (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center"
            >
              <h3 className="text-base font-bold text-navy">
                Unable to load colleges
              </h3>
              <p className="mt-1 text-sm text-slate-600">{error}</p>
              <LoadingButton
                type="button"
                isLoading={isPending}
                loadingText="Retrying..."
                rounded="xl"
                size="sm"
                className="mt-4"
                onClick={() => {
                  startTransition(() => {
                    router.refresh();
                  });
                }}
              >
                Try Again
              </LoadingButton>
            </div>
          ) : isPending ? (
            <CollegeCardSkeletonGrid count={6} />
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
              <h3 className="text-lg font-bold text-navy">
                No colleges match your filters
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                Try removing one or more active filters or clearing your search query to
                see all available colleges in Uttar Pradesh.
              </p>
              {activeFilterCount > 0 && (
                <LoadingButton
                  type="button"
                  isLoading={isPending}
                  loadingText="Resetting..."
                  rounded="xl"
                  size="md"
                  className="mt-5"
                  onClick={clearAllFilters}
                >
                  Clear All Filters
                </LoadingButton>
              )}
            </div>
          ) : (
            <>
              {compareIds.length > 0 && (
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-mmt-gold/50 bg-mmt-tint/60 px-4 py-3 shadow-sm">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="inline-flex h-6 items-center rounded-full bg-mmt-green px-2.5 text-xs font-bold text-white">
                      {compareIds.length}/{maxCompare}
                    </span>
                    <span className="font-semibold text-mmt-black">
                      {compareIds.length === 1
                        ? '1 college selected for comparison'
                        : `${compareIds.length} colleges selected for comparison`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void clearCompare()}
                      className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-white hover:text-mmt-black"
                    >
                      Clear
                    </button>
                    <LoadingLinkButton
                      href="/compare"
                      variant="primary"
                      size="sm"
                      rounded="xl"
                      loadingText="Opening..."
                      className="min-h-[38px] px-4 py-2 text-xs font-bold"
                    >
                      <span>Compare Colleges</span>
                      <span className="text-mmt-gold-soft" aria-hidden="true">→</span>
                    </LoadingLinkButton>
                  </div>
                </div>
              )}

              <div className="grid gap-5 md:grid-cols-2">
                {items.map((college) => (
                  <CollegeCard key={college.id} college={college} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <nav
                  aria-label="Colleges pagination"
                  className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
                >
                  <p className="text-xs text-slate-600 sm:text-sm">
                    Page <strong className="text-navy">{page}</strong> of{' '}
                    <strong className="text-navy">{totalPages}</strong>
                  </p>
                  <div className="flex items-center gap-1.5">
                    {page <= 1 ? (
                      <span
                        aria-disabled="true"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-300 sm:text-sm"
                      >
                        <span aria-hidden="true">←</span>
                        Prev
                      </span>
                    ) : (
                      <LoadingLinkButton
                        href={buildCollegesUrl(
                          {
                            ...params,
                            stream: lockedStream ? undefined : params.stream,
                            course: lockedCourse ? undefined : params.course,
                            state: lockedState ? undefined : params.state,
                            page: Math.max(1, page - 1),
                          },
                          basePath,
                          { forceListing: basePath === '/colleges' }
                        )}
                        variant="ghost"
                        size="sm"
                        rounded="xl"
                        loadingText="..."
                        className="min-h-[34px] rounded-lg px-3 py-1.5 text-xs sm:text-sm"
                      >
                        <span aria-hidden="true">←</span>
                        Prev
                      </LoadingLinkButton>
                    )}

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
                      <Link
                        key={pNum}
                        href={buildCollegesUrl(
                          {
                            ...params,
                            stream: lockedStream ? undefined : params.stream,
                            course: lockedCourse ? undefined : params.course,
                            state: lockedState ? undefined : params.state,
                            page: pNum,
                          },
                          basePath,
                          { forceListing: basePath === '/colleges' }
                        )}
                        aria-current={pNum === page ? 'page' : undefined}
                        className={`grid h-8 min-w-8 place-items-center rounded-lg px-2 text-xs font-semibold sm:text-sm ${
                          pNum === page
                            ? 'bg-mmt-green text-white'
                            : 'border border-slate-200 text-mmt-black hover:border-mmt-green hover:text-mmt-green'
                        }`}
                      >
                        {pNum}
                      </Link>
                    ))}

                    {page >= totalPages ? (
                      <span
                        aria-disabled="true"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-300 sm:text-sm"
                      >
                        Next
                        <span aria-hidden="true">→</span>
                      </span>
                    ) : (
                      <LoadingLinkButton
                        href={buildCollegesUrl(
                          {
                            ...params,
                            stream: lockedStream ? undefined : params.stream,
                            course: lockedCourse ? undefined : params.course,
                            state: lockedState ? undefined : params.state,
                            page: Math.min(totalPages, page + 1),
                          },
                          basePath,
                          { forceListing: basePath === '/colleges' }
                        )}
                        variant="ghost"
                        size="sm"
                        rounded="xl"
                        loadingText="..."
                        className="min-h-[34px] rounded-lg px-3 py-1.5 text-xs sm:text-sm"
                      >
                        Next
                        <span aria-hidden="true">→</span>
                      </LoadingLinkButton>
                    )}
                  </div>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer (native modal <dialog>) */}
      <dialog
        ref={dialogRef}
        id="mobile-filter-drawer"
        aria-label="Filter colleges"
        onCancel={(e) => {
          e.preventDefault();
          setDrawerOpen(false);
        }}
        onClick={(e) => {
          if (sheetRef.current && !sheetRef.current.contains(e.target as Node)) {
            setDrawerOpen(false);
          }
        }}
        className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-navy/50"
      >
        <div
          ref={sheetRef}
          className="flex h-[100svh] w-[min(22rem,86vw)] flex-col bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
            <h3 className="text-base font-bold text-navy">Filter Colleges</h3>
            <button
              type="button"
              autoFocus
              aria-label="Close filters"
              onClick={() => {
                setDrawerOpen(false);
                triggerRef.current?.focus();
              }}
              className="rounded-lg px-2.5 py-1 text-lg font-semibold text-slate-500 hover:bg-slate-100 hover:text-navy"
            >
              ×
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4">
            {renderFiltersContent()}
          </div>

          <div className="flex items-center gap-2.5 border-t border-slate-200 bg-slate-50 px-4 py-3">
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-navy"
              >
                Clear All
              </button>
            )}
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="flex-1 rounded-xl bg-mmt-green px-4 py-2.5 text-sm font-semibold text-white hover:bg-mmt-forest"
            >
              Show {total} {total === 1 ? 'Result' : 'Results'}
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
