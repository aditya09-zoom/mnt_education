'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Breadcrumbs } from '@/components/colleges/Breadcrumbs';
import { LoadingLinkButton } from '@/components/LoadingButton';
import { HeadingType, SplitHeading } from '@/components/animations/SplitHeading';
import { WishlistButton } from '@/components/colleges/CollegeCardActions';
import { CollegeImage } from '@/components/colleges/CollegeImage';
import { useStudentPortal } from '@/components/student/StudentPortalProvider';
import {
  formatCollegeType,
  formatFeeAmount,
  formatPackageINR,
} from '@/lib/colleges/format';
import type { CollegeDetail } from '@/lib/colleges/types';
import type { CollegePickerOption } from '@/lib/colleges/queries';

interface CompareClientProps {
  initialColleges: CollegeDetail[];
  pickerOptions: CollegePickerOption[];
}

interface ComparisonRowDef {
  id: string;
  label: string;
  getComparableKey: (college: CollegeDetail) => string;
  renderValue: (college: CollegeDetail) => React.ReactNode;
}

function getLocationLabel(college: CollegeDetail): string {
  const city = college.location?.city?.trim();
  const state = college.location?.state?.trim();
  const joined = [city, state].filter(Boolean).join(', ');
  return joined || 'Not Available';
}

function getAccreditationLabel(college: CollegeDetail): string {
  const parts: string[] = [];
  if (college.accreditation?.trim()) parts.push(college.accreditation.trim());
  const naac = college.rankings.find((r) => r.naac_grade)?.naac_grade;
  if (naac && !parts.some((p) => p.toLowerCase().includes('naac'))) {
    parts.push(`NAAC ${naac}`);
  }
  return parts.length > 0 ? parts.join(' • ') : 'Not Available';
}

function getRankingsLabel(college: CollegeDetail): string {
  if (college.rankings.length === 0) return 'Not Available';
  return college.rankings
    .slice(0, 2)
    .map((r) => {
      if (r.nirf_ranking) return `NIRF #${r.nirf_ranking}${r.ranking_year ? ` (${r.ranking_year})` : ''}`;
      if (r.rank_position) return `${r.agency} #${r.rank_position}${r.ranking_year ? ` (${r.ranking_year})` : ''}`;
      if (r.naac_grade) return `${r.agency} (${r.naac_grade})`;
      return r.agency;
    })
    .join(' • ');
}

function getFeeRangeLabel(college: CollegeDetail): string {
  const minTxt = formatFeeAmount(college.starting_annual_fee, college.fee_currency);
  const maxTxt = formatFeeAmount(college.highest_annual_fee, college.fee_currency);
  if (!minTxt) {
    const gen = college.general_fees.find((f) => f.annual_fee || f.total_fee);
    if (gen?.annual_fee) {
      return `${formatFeeAmount(gen.annual_fee, gen.currency)}/yr`;
    }
    if (gen?.total_fee) {
      return `${formatFeeAmount(gen.total_fee, gen.currency)} total`;
    }
    return 'Not Available';
  }
  if (maxTxt && maxTxt !== minTxt) {
    return `${minTxt} – ${maxTxt} / yr`;
  }
  return `${minTxt} / yr`;
}

function getFeeBreakdownLabel(college: CollegeDetail): string {
  const items: string[] = [];
  for (const c of college.courses.slice(0, 2)) {
    const feeTxt =
      c.annual_fee != null
        ? `${formatFeeAmount(c.annual_fee, c.currency)}/yr`
        : c.total_fee != null
          ? `${formatFeeAmount(c.total_fee, c.currency)} total`
          : null;
    if (feeTxt) {
      items.push(`${c.name}: ${feeTxt}`);
    }
  }
  if (items.length === 0) {
    const note = college.general_fees.find((f) => f.fee_notes)?.fee_notes;
    return note || 'Not Available';
  }
  return items.join(' | ');
}

function getEntranceExamsLabel(college: CollegeDetail): string {
  const examSet = new Set<string>();
  for (const adm of college.admissions) {
    for (const ex of adm.entrance_exams) {
      if (ex.trim()) examSet.add(ex.trim());
    }
  }
  for (const c of college.courses) {
    if (c.entrance_exam?.trim()) examSet.add(c.entrance_exam.trim());
  }
  const list = Array.from(examSet);
  return list.length > 0 ? list.slice(0, 5).join(', ') : 'Not Available';
}

function getEligibilityLabel(college: CollegeDetail): string {
  const admElig = college.admissions
    .map((a) => a.eligibility_criteria?.trim())
    .find(Boolean);
  if (admElig) {
    return admElig.length > 130 ? `${admElig.slice(0, 127)}...` : admElig;
  }
  const courseElig = college.courses.map((c) => c.eligibility?.trim()).find(Boolean);
  if (courseElig) {
    return courseElig.length > 130 ? `${courseElig.slice(0, 127)}...` : courseElig;
  }
  return 'Not Available';
}

function getHostelLabel(college: CollegeDetail): string {
  const hostel = college.facilities.find((f) =>
    f.name.toLowerCase().includes('hostel')
  );
  if (!hostel) return 'Not Available';
  return hostel.description?.trim()
    ? `Available (${hostel.description.trim()})`
    : 'Available on Campus';
}

const COMPARISON_ROWS: ComparisonRowDef[] = [
  {
    id: 'location',
    label: 'City & State',
    getComparableKey: (c) => getLocationLabel(c).toLowerCase(),
    renderValue: (c) => getLocationLabel(c),
  },
  {
    id: 'type',
    label: 'College Type',
    getComparableKey: (c) => formatCollegeType(c.college_type).toLowerCase(),
    renderValue: (c) => (
      <span className="inline-flex rounded-full bg-mmt-tint px-2.5 py-0.5 text-xs font-bold text-mmt-green">
        {formatCollegeType(c.college_type)}
      </span>
    ),
  },
  {
    id: 'established',
    label: 'Established Year',
    getComparableKey: (c) => String(c.established_year ?? ''),
    renderValue: (c) => (c.established_year ? String(c.established_year) : 'Not Available'),
  },
  {
    id: 'affiliation',
    label: 'University Affiliation',
    getComparableKey: (c) => (c.affiliated_university || '').trim().toLowerCase(),
    renderValue: (c) => c.affiliated_university || 'Not Available',
  },
  {
    id: 'accreditation',
    label: 'Accreditations & Approvals',
    getComparableKey: (c) => getAccreditationLabel(c).toLowerCase(),
    renderValue: (c) => getAccreditationLabel(c),
  },
  {
    id: 'rankings',
    label: 'Rankings',
    getComparableKey: (c) => getRankingsLabel(c).toLowerCase(),
    renderValue: (c) => getRankingsLabel(c),
  },
  {
    id: 'courses',
    label: 'Courses Offered',
    getComparableKey: (c) =>
      c.courses
        .map((cr) => cr.name)
        .sort()
        .join(','),
    renderValue: (c) =>
      c.courses.length > 0 ? (
        <div>
          <p className="text-xs font-bold text-mmt-green">
            {c.courses.length} {c.courses.length === 1 ? 'Program' : 'Programs'}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {c.courses.slice(0, 4).map((cr) => (
              <span
                key={cr.id}
                className="rounded-md border border-slate-200 bg-mmt-neutral px-2 py-0.5 text-[11px] font-medium text-mmt-black"
              >
                {cr.name}
              </span>
            ))}
            {c.courses.length > 4 && (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                +{c.courses.length - 4} more
              </span>
            )}
          </div>
        </div>
      ) : (
        'Not Available'
      ),
  },
  {
    id: 'fee-range',
    label: 'Annual Fee Range',
    getComparableKey: (c) => getFeeRangeLabel(c).toLowerCase(),
    renderValue: (c) => (
      <span className="font-bold text-mmt-green">{getFeeRangeLabel(c)}</span>
    ),
  },
  {
    id: 'fee-breakdown',
    label: 'Course-Wise Fee Notes',
    getComparableKey: (c) => getFeeBreakdownLabel(c).toLowerCase(),
    renderValue: (c) => (
      <span className="text-xs leading-relaxed text-slate-700">
        {getFeeBreakdownLabel(c)}
      </span>
    ),
  },
  {
    id: 'avg-package',
    label: 'Average Package',
    getComparableKey: (c) => String(c.latest_placement?.average_package ?? ''),
    renderValue: (c) => {
      const txt = formatPackageINR(c.latest_placement?.average_package);
      if (!txt) return 'Not Available';
      return (
        <span className="font-bold text-mmt-black">
          {txt}
          {c.latest_placement?.placement_year && (
            <span className="ml-1 text-xs font-normal text-slate-500">
              ({c.latest_placement.placement_year})
            </span>
          )}
        </span>
      );
    },
  },
  {
    id: 'highest-package',
    label: 'Highest Package',
    getComparableKey: (c) => String(c.latest_placement?.highest_package ?? ''),
    renderValue: (c) => formatPackageINR(c.latest_placement?.highest_package) ?? 'Not Available',
  },
  {
    id: 'placement-rate',
    label: 'Placement Percentage',
    getComparableKey: (c) => String(c.latest_placement?.placement_percentage ?? ''),
    renderValue: (c) =>
      c.latest_placement?.placement_percentage != null
        ? `${c.latest_placement.placement_percentage}%`
        : 'Not Available',
  },
  {
    id: 'recruiters',
    label: 'Top Recruiters',
    getComparableKey: (c) =>
      (c.latest_placement?.top_recruiters ?? []).join(',').toLowerCase(),
    renderValue: (c) =>
      c.latest_placement && c.latest_placement.top_recruiters.length > 0 ? (
        <span className="text-xs leading-relaxed text-slate-700">
          {c.latest_placement.top_recruiters.slice(0, 6).join(', ')}
        </span>
      ) : (
        'Not Available'
      ),
  },
  {
    id: 'entrance',
    label: 'Entrance Exams Accepted',
    getComparableKey: (c) => getEntranceExamsLabel(c).toLowerCase(),
    renderValue: (c) => getEntranceExamsLabel(c),
  },
  {
    id: 'eligibility',
    label: 'Eligibility Summary',
    getComparableKey: (c) => getEligibilityLabel(c).toLowerCase(),
    renderValue: (c) => (
      <span className="text-xs leading-relaxed text-slate-700">
        {getEligibilityLabel(c)}
      </span>
    ),
  },
  {
    id: 'mbbs-intake',
    label: 'MBBS Seat Intake',
    getComparableKey: (c) => {
      const mbbs = c.courses.find((cr) => cr.degree.toUpperCase() === 'MBBS');
      const seats = c.medical_details?.mbbs_intake ?? mbbs?.total_seats;
      return seats != null ? String(seats) : '';
    },
    renderValue: (c) => {
      const mbbs = c.courses.find((cr) => cr.degree.toUpperCase() === 'MBBS');
      const seats = c.medical_details?.mbbs_intake ?? mbbs?.total_seats;
      return seats != null ? `${seats} Seats / yr` : 'Not Available';
    },
  },
  {
    id: 'attached-hospital',
    label: 'Attached Hospital & Beds',
    getComparableKey: (c) =>
      (c.medical_details?.attached_hospital || '').toLowerCase(),
    renderValue: (c) => {
      const hosp = c.medical_details?.attached_hospital;
      const beds = c.medical_details?.hospital_beds;
      if (hosp && beds != null) {
        return `${hosp} (${beds.toLocaleString('en-IN')}+ Beds)`;
      }
      if (hosp) return hosp;
      const hospFac = c.facilities.find((f) =>
        f.name.toLowerCase().includes('hospital')
      );
      return hospFac
        ? hospFac.description || hospFac.name
        : 'Not Available';
    },
  },
  {
    id: 'hostel',
    label: 'Hostel Facility',
    getComparableKey: (c) => getHostelLabel(c).toLowerCase(),
    renderValue: (c) => getHostelLabel(c),
  },
  {
    id: 'facilities',
    label: 'Campus Facilities',
    getComparableKey: (c) =>
      c.facilities
        .map((f) => f.name)
        .sort()
        .join(','),
    renderValue: (c) =>
      c.facilities.length > 0 ? (
        <div className="flex flex-wrap gap-1">
          {c.facilities.slice(0, 6).map((f) => (
            <span
              key={f.id}
              className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-mmt-black"
            >
              {f.name}
            </span>
          ))}
          {c.facilities.length > 6 && (
            <span className="text-[11px] font-semibold text-slate-500">
              +{c.facilities.length - 6} more
            </span>
          )}
        </div>
      ) : (
        'Not Available'
      ),
  },
  {
    id: 'website',
    label: 'Official Website',
    getComparableKey: (c) => c.official_website ?? '',
    renderValue: (c) =>
      c.official_website ? (
        <a
          href={c.official_website}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-semibold text-mmt-green underline-offset-2 hover:underline"
        >
          <span>Visit Website</span>
          <span aria-hidden="true">↗</span>
        </a>
      ) : (
        'Not Available'
      ),
  },
];

export function CompareClient({
  initialColleges,
  pickerOptions,
}: CompareClientProps) {
  const {
    authLoading,
    compareIds,
    maxCompare,
    addToCompare,
    removeFromCompare,
    clearCompare,
  } = useStudentPortal();

  const [colleges, setColleges] = useState<CollegeDetail[]>(initialColleges);
  const [hydrating, setHydrating] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [selectedPickerId, setSelectedPickerId] = useState('');
  const [highlightDifferences, setHighlightDifferences] = useState(true);
  const [differencesOnly, setDifferencesOnly] = useState(false);

  const pickerSelectRef = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    if (authLoading) return;

    if (compareIds.length === 0) {
      setColleges([]);
      return;
    }

    const currentOrder = colleges.map((c) => c.id).join(',');
    const targetOrder = compareIds.join(',');
    if (currentOrder === targetOrder && colleges.length === compareIds.length) {
      return;
    }

    let cancelled = false;
    setHydrating(true);

    const loadDetails = async () => {
      try {
        const res = await fetch(
          `/api/compare?ids=${encodeURIComponent(compareIds.join(','))}`
        );
        if (!res.ok || cancelled) return;
        const json = (await res.json()) as { colleges?: CollegeDetail[] };
        if (!cancelled && Array.isArray(json.colleges)) {
          setColleges(json.colleges);
        }
      } finally {
        if (!cancelled) setHydrating(false);
      }
    };

    void loadDetails();
    return () => {
      cancelled = true;
    };
  }, [authLoading, colleges, compareIds]);

  const availableOptions = useMemo(() => {
    const selectedSet = new Set(compareIds);
    const term = pickerSearch.trim().toLowerCase();
    return pickerOptions.filter((opt) => {
      if (selectedSet.has(opt.id)) return false;
      if (!term) return true;
      return (
        opt.name.toLowerCase().includes(term) ||
        (opt.city ?? '').toLowerCase().includes(term) ||
        (opt.state ?? '').toLowerCase().includes(term)
      );
    });
  }, [compareIds, pickerOptions, pickerSearch]);

  const handleAddSelectedCollege = async (idToAdd: string) => {
    if (!idToAdd) return;
    const picked = pickerOptions.find((o) => o.id === idToAdd);
    const res = await addToCompare(idToAdd, picked?.name);
    if (res.ok) {
      setSelectedPickerId('');
      setPickerSearch('');
    }
  };

  const rowHasDifference = useMemo(() => {
    const map = new Map<string, boolean>();
    for (const row of COMPARISON_ROWS) {
      if (colleges.length <= 1) {
        map.set(row.id, false);
        continue;
      }
      const uniqueKeys = new Set(colleges.map((c) => row.getComparableKey(c)));
      map.set(row.id, uniqueKeys.size > 1);
    }
    return map;
  }, [colleges]);

  const visibleRows = useMemo(() => {
    if (!differencesOnly || colleges.length <= 1) return COMPARISON_ROWS;
    return COMPARISON_ROWS.filter((row) => rowHasDifference.get(row.id));
  }, [colleges.length, differencesOnly, rowHasDifference]);

  const emptySlots = Math.max(0, maxCompare - colleges.length);

  return (
    <div className="flex min-h-screen flex-col bg-mmt-neutral text-mmt-black">
      <Navbar />

      <main className="flex-1">
        {/* Top Hero & Controls */}
        <section className="border-b border-slate-200/80 bg-white py-8 sm:py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Breadcrumbs
              items={[
                { label: 'Home', href: '/' },
                { label: 'Colleges', href: '/colleges' },
                { label: 'Compare Colleges' },
              ]}
            />

            <div className="mt-4 flex flex-col gap-5 lg:items-center">
              <div className="text-center">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <span className="inline-flex items-center rounded-full border border-mmt-gold/50 bg-mmt-tint/70 px-3 py-1 text-xs font-bold text-mmt-green">
                    Side-by-Side Comparison
                  </span>
                  <span className="inline-flex items-center rounded-full border border-slate-200 bg-mmt-neutral px-3 py-1 text-xs font-bold text-mmt-black">
                    Selected {colleges.length} / {maxCompare}
                  </span>
                </div>

                <SplitHeading
                  as="h1"
                  greenText="Compare"
                  blackText="Colleges"
                  align="center"
                  immediate
                  className="mt-3 text-3xl sm:text-4xl"
                />

                <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                  Evaluate fees, average placements, accreditations, entrance exams, and campus
                  facilities across up to 4 institutions in one structured view.
                </p>
              </div>

              {/* Add College & Controls */}
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <div className="flex flex-1 flex-col gap-2 sm:flex-row">
                  <input
                    type="search"
                    value={pickerSearch}
                    onChange={(e) => setPickerSearch(e.target.value)}
                    placeholder="Filter college name or city..."
                    aria-label="Filter colleges to add to comparison"
                    className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-mmt-black focus:border-mmt-green focus:outline-none focus:ring-2 focus:ring-mmt-green/20 sm:w-52"
                  />
                  <select
                    ref={pickerSelectRef}
                    value={selectedPickerId}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedPickerId(val);
                      if (val) void handleAddSelectedCollege(val);
                    }}
                    disabled={colleges.length >= maxCompare}
                    aria-label="Select a college to add to comparison"
                    className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-mmt-black focus:border-mmt-green focus:outline-none focus:ring-2 focus:ring-mmt-green/20 disabled:cursor-not-allowed disabled:bg-slate-100 sm:w-64"
                  >
                    <option value="">
                      {colleges.length >= maxCompare
                        ? 'Max 4 colleges selected'
                        : availableOptions.length === 0 && pickerSearch.trim()
                          ? `No colleges match "${pickerSearch.trim()}"`
                          : `+ Add College (${availableOptions.length} available)`}
                    </option>
                    {availableOptions.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.name}
                        {opt.city ? ` — ${opt.city}` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {colleges.length > 0 && (
                  <button
                    type="button"
                    onClick={() => void clearCompare()}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100"
                  >
                    Clear All
                  </button>
                )}
              </div>
            </div>

            {/* Slot Summary Cards */}
            {colleges.length > 0 && (
              <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {colleges.map((college) => (
                  <div
                    key={college.id}
                    className="relative flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-sm"
                  >
                    <button
                      type="button"
                      onClick={() => void removeFromCompare(college.id, college.name)}
                      aria-label={`Remove ${college.name} from comparison`}
                      className="absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full border border-slate-200 bg-mmt-neutral text-xs font-bold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                    >
                      ✕
                    </button>

                    <div className="flex items-start gap-2.5 pr-7">
                      <CollegeImage
                        src={college.logo_url}
                        alt={`${college.name} logo`}
                        collegeName={college.name}
                        variant="logo"
                        className="h-10 w-10 rounded-lg text-[11px]"
                        imgClassName="p-0.5"
                      />
                      <div className="min-w-0">
                        <Link
                          href={`/colleges/${college.slug}`}
                          className="line-clamp-2 text-xs font-bold leading-snug text-mmt-green hover:underline sm:text-sm"
                        >
                          {college.name}
                        </Link>
                        <p className="mt-0.5 truncate text-[11px] text-slate-500">
                          {getLocationLabel(college)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}

                {Array.from({ length: emptySlots }).map((_, idx) => (
                  <button
                    key={`empty-slot-${idx}`}
                    type="button"
                    onClick={() => pickerSelectRef.current?.focus()}
                    className="flex min-h-[82px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-mmt-neutral/60 px-3 py-3 text-center text-xs font-semibold text-slate-500 transition hover:border-mmt-green hover:bg-mmt-tint/40 hover:text-mmt-green"
                  >
                    <span className="text-base font-bold text-mmt-green">+</span>
                    <span>Add College</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Main Comparison Body */}
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {hydrating && colleges.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
              <p className="text-sm font-semibold text-slate-600">
                Loading selected colleges for comparison...
              </p>
            </div>
          ) : colleges.length === 0 ? (
            <div className="rounded-2xl border border-slate-200/90 bg-white px-6 py-12 text-center shadow-sm sm:px-10">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-mmt-gold/50 bg-mmt-tint text-mmt-green">
                <svg
                  width="30"
                  height="30"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M16 3h5v5" />
                  <path d="M4 20 21 3" />
                  <path d="M21 16v5h-5" />
                  <path d="M15 15 21 21" />
                  <path d="M4 4l5 5" />
                </svg>
              </div>
              <HeadingType
                as="h2"
                text="No Colleges Selected for Comparison"
                className="mt-4 text-xl font-extrabold text-mmt-black"
              />
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                Choose up to 4 colleges from the selector above or click &ldquo;Compare&rdquo; on
                any college card to evaluate fees, placements, courses, and facilities side by side.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <LoadingLinkButton
                  href="/colleges"
                  variant="primary"
                  size="md"
                  rounded="full"
                  loadingText="Opening..."
                >
                  Browse Colleges →
                </LoadingLinkButton>
                <button
                  type="button"
                  onClick={() => pickerSelectRef.current?.focus()}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-mmt-green/35 bg-white px-6 py-2.5 text-sm font-semibold text-mmt-green transition hover:border-mmt-gold hover:bg-mmt-tint/50"
                >
                  + Select a College Here
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Highlight & Filter Controls */}
              <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 text-center shadow-sm sm:flex-row">
                <HeadingType
                  as="h2"
                  id="compare-table-heading"
                  text="Detailed Parameter Comparison"
                  className="text-sm font-bold text-mmt-black sm:text-base"
                />

                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-mmt-black sm:text-sm">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={highlightDifferences}
                      onChange={(e) => setHighlightDifferences(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-mmt-green focus:ring-mmt-green"
                    />
                    <span>Highlight differences</span>
                  </label>

                  {colleges.length > 1 && (
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={differencesOnly}
                        onChange={(e) => setDifferencesOnly(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-mmt-green focus:ring-mmt-green"
                      />
                      <span>Show differences only</span>
                    </label>
                  )}
                </div>
              </div>

              {/* Scrollable Accessible Comparison Matrix */}
              <div
                role="region"
                aria-labelledby="compare-table-heading"
                tabIndex={0}
                className="overflow-x-auto rounded-2xl border border-slate-200/90 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-mmt-green/30"
              >
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-mmt-neutral/90">
                      <th
                        scope="col"
                        className="sticky left-0 z-20 w-44 min-w-[165px] border-r border-slate-200 bg-mmt-neutral px-4 py-4 text-xs font-extrabold uppercase tracking-wider text-mmt-black sm:w-56 sm:min-w-[210px]"
                      >
                        Parameter
                      </th>
                      {colleges.map((college) => (
                        <th
                          key={college.id}
                          scope="col"
                          className="min-w-[210px] border-r border-slate-100 px-4 py-4 align-top last:border-r-0"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <CollegeImage
                                src={college.logo_url}
                                alt={`${college.name} logo`}
                                collegeName={college.name}
                                variant="logo"
                                className="h-11 w-11 rounded-xl text-xs"
                                imgClassName="p-1"
                              />
                              <div className="min-w-0">
                                <Link
                                  href={`/colleges/${college.slug}`}
                                  className="line-clamp-2 text-sm font-extrabold leading-snug text-mmt-green hover:underline"
                                >
                                  {college.name}
                                </Link>
                                <p className="mt-0.5 text-xs font-medium text-slate-500">
                                  {getLocationLabel(college)}
                                </p>
                              </div>
                            </div>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200/80">
                    {visibleRows.map((row) => {
                      const differs = Boolean(rowHasDifference.get(row.id));
                      return (
                        <tr
                          key={row.id}
                          className={
                            highlightDifferences && differs
                              ? 'bg-mmt-tint/25'
                              : 'bg-white'
                          }
                        >
                          <th
                            scope="row"
                            className={`sticky left-0 z-10 border-r border-slate-200 px-4 py-3.5 align-top text-xs font-bold uppercase tracking-wide text-mmt-black ${
                              highlightDifferences && differs
                                ? 'bg-[#f4f9f6]'
                                : 'bg-white'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span>{row.label}</span>
                              {highlightDifferences && differs && (
                                <span
                                  className="h-2 w-2 shrink-0 rounded-full bg-mmt-gold"
                                  title="Values differ across compared colleges"
                                  aria-hidden="true"
                                />
                              )}
                            </div>
                          </th>
                          {colleges.map((college) => (
                            <td
                              key={`${row.id}-${college.id}`}
                              className="border-r border-slate-100 px-4 py-3.5 align-top text-sm text-mmt-black last:border-r-0"
                            >
                              {row.renderValue(college)}
                            </td>
                          ))}
                        </tr>
                      );
                    })}

                    {/* Actions Row */}
                    <tr className="bg-mmt-neutral/60">
                      <th
                        scope="row"
                        className="sticky left-0 z-10 border-r border-slate-200 bg-mmt-neutral px-4 py-4 text-xs font-extrabold uppercase tracking-wide text-mmt-black"
                      >
                        Actions
                      </th>
                      {colleges.map((college) => (
                        <td
                          key={`actions-${college.id}`}
                          className="border-r border-slate-100 px-4 py-4 last:border-r-0"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={`/colleges/${college.slug}`}
                              className="inline-flex min-h-[38px] items-center justify-center rounded-xl bg-mmt-green px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-mmt-forest"
                            >
                              View Details →
                            </Link>
                            <WishlistButton
                              collegeId={college.id}
                              collegeName={college.name}
                              variant="icon"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                void removeFromCompare(college.id, college.name)
                              }
                              className="inline-flex min-h-[38px] items-center justify-center rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50"
                            >
                              Remove
                            </button>
                          </div>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
