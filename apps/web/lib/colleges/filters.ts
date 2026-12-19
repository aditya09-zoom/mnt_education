import type { CollegeFilterParams, CollegeSortOption } from './types';

export const ALLOWED_STATE = 'Uttar Pradesh' as const;
export const ALLOWED_CITIES = ['Greater Noida', 'Noida'] as const;

export const FEE_RANGE_DEFS = [
  { value: 'under-1l', label: 'Under ₹1 Lakh / yr', min: 0, max: 100000 },
  { value: '1l-2l', label: '₹1 Lakh – ₹2 Lakh / yr', min: 100000, max: 200000 },
  { value: '2l-3l', label: '₹2 Lakh – ₹3 Lakh / yr', min: 200000, max: 300000 },
  { value: 'above-3l', label: 'Above ₹3 Lakh / yr', min: 300000, max: undefined },
] as const;

export const PLACEMENT_FILTER_DEFS = [
  { value: 'available', label: 'Placement Data Available', minAvg: 0 },
  { value: '4lpa', label: 'Avg Package ₹4+ LPA', minAvg: 400000 },
  { value: '6lpa', label: 'Avg Package ₹6+ LPA', minAvg: 600000 },
] as const;

export const SORT_OPTIONS: Array<{ value: CollegeSortOption; label: string }> = [
  { value: 'featured', label: 'Featured & Popular' },
  { value: 'name_asc', label: 'Name (A to Z)' },
  { value: 'name_desc', label: 'Name (Z to A)' },
  { value: 'fee_asc', label: 'Annual Fees: Low to High' },
  { value: 'fee_desc', label: 'Annual Fees: High to Low' },
  { value: 'package_desc', label: 'Avg Placement Package: High to Low' },
  { value: 'established_asc', label: 'Oldest Established First' },
];

const VALID_SORTS = new Set<CollegeSortOption>(SORT_OPTIONS.map((s) => s.value));

function getFirst(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return val[0] ?? '';
  return val ?? '';
}

function getAll(val: string | string[] | undefined): string[] {
  if (!val) return [];
  const list = Array.isArray(val) ? val : [val];
  return list
    .flatMap((v) => v.split(','))
    .map((s) => s.trim())
    .filter(Boolean);
}

export function parseCollegeSearchParams(
  raw: Record<string, string | string[] | undefined>
): CollegeFilterParams {
  const q = getFirst(raw.q).trim();
  const stateRaw = getFirst(raw.state).trim();
  const cityRaw = getFirst(raw.city).trim();
  const type = getAll(raw.type).map((t) => t.toUpperCase());
  const stream = getFirst(raw.stream).trim();
  const course = getFirst(raw.course).trim();
  const fee = getFirst(raw.fee).trim();
  const accreditation = getFirst(raw.accreditation).trim();
  const placement = getFirst(raw.placement).trim();
  const featured = getFirst(raw.featured).trim() === 'true';
  const sortRaw = getFirst(raw.sort).trim() as CollegeSortOption;
  const sort: CollegeSortOption = VALID_SORTS.has(sortRaw) ? sortRaw : 'featured';
  const pageNum = Number(getFirst(raw.page) || 1);
  const page = Number.isFinite(pageNum) && pageNum >= 1 ? Math.floor(pageNum) : 1;

  // Preserve explicit state/city query parameters while keeping initial UP defaults
  const state = stateRaw
    ? stateRaw.toLowerCase() === ALLOWED_STATE.toLowerCase()
      ? ALLOWED_STATE
      : stateRaw
    : undefined;
  const matchedCity = cityRaw
    ? ALLOWED_CITIES.find((c) => c.toLowerCase() === cityRaw.toLowerCase()) ??
      cityRaw
    : undefined;

  return {
    q: q || undefined,
    state,
    city: matchedCity,
    type: type.length > 0 ? type : undefined,
    stream: stream || undefined,
    course: course || undefined,
    fee: fee || undefined,
    accreditation: accreditation || undefined,
    placement: placement || undefined,
    featured: featured || undefined,
    sort,
    page,
    limit: 9,
  };
}

const LISTING_QUERY_KEYS = [
  'q',
  'state',
  'city',
  'type',
  'stream',
  'course',
  'fee',
  'accreditation',
  'placement',
  'featured',
  'sort',
  'page',
  'view',
] as const;

export function hasActiveListingQuery(
  raw: Record<string, string | string[] | undefined>
): boolean {
  return LISTING_QUERY_KEYS.some((key) => {
    const val = raw[key];
    if (Array.isArray(val)) return val.some((v) => v.trim().length > 0);
    return typeof val === 'string' && val.trim().length > 0;
  });
}

export function buildCollegesUrl(
  params: CollegeFilterParams,
  basePath = '/colleges',
  options?: { forceListing?: boolean }
): string {
  const sp = new URLSearchParams();
  if (params.q) sp.set('q', params.q);
  if (params.state) sp.set('state', params.state);
  if (params.city) sp.set('city', params.city);
  if (params.type && params.type.length > 0) sp.set('type', params.type.join(','));
  if (params.stream) sp.set('stream', params.stream);
  if (params.course) sp.set('course', params.course);
  if (params.fee) sp.set('fee', params.fee);
  if (params.accreditation) sp.set('accreditation', params.accreditation);
  if (params.placement) sp.set('placement', params.placement);
  if (params.featured) sp.set('featured', 'true');
  if (params.sort && params.sort !== 'featured') sp.set('sort', params.sort);
  if (params.page && params.page > 1) sp.set('page', String(params.page));

  if (options?.forceListing && sp.toString() === '') {
    sp.set('view', 'all');
  }

  const qs = sp.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function countActiveFilters(params: CollegeFilterParams): number {
  let count = 0;
  if (params.q) count++;
  if (params.state) count++;
  if (params.city) count++;
  if (params.type && params.type.length > 0) count += params.type.length;
  if (params.stream) count++;
  if (params.course) count++;
  if (params.fee) count++;
  if (params.accreditation) count++;
  if (params.placement) count++;
  if (params.featured) count++;
  return count;
}
