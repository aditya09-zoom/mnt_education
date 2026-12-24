import { createPublicSupabaseClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import type { CollegeType, StudyMode } from '@shared/types/database';
import {
  resolveCollegeCampusUrl,
  resolveCollegeGalleryUrl,
  resolveCollegeLogoUrl,
} from './media';
import {
  ALLOWED_CITIES,
  ALLOWED_STATE,
  DELHI_NCR_CITIES,
  DELHI_NCR_CITIES_BY_STATE,
  DELHI_NCR_STATES,
  FEE_RANGE_DEFS,
  PLACEMENT_FILTER_DEFS,
  isDelhiNcrLocation,
} from './filters';
import { formatCollegeType, isValidHttpUrl } from './format';
import type {
  CollegeAdmissionSummary,
  CollegeCourseSummary,
  CollegeDetail,
  CollegeFacilitySummary,
  CollegeFaqSummary,
  CollegeFilterOptions,
  CollegeFilterParams,
  CollegeGalleryItem,
  CollegeListItem,
  CollegeLocationSummary,
  CollegeMedicalDetailsSummary,
  CollegePlacementSummary,
  CollegeRankingSummary,
  CollegeRatingStats,
  CollegeReviewItem,
  PaginatedCollegesResult,
} from './types';

function isMissingTableError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  if (error.code === '42P01' || error.code === 'PGRST205') return true;
  const msg = (error.message ?? '').toLowerCase();
  return msg.includes('does not exist') || msg.includes('could not find the table');
}

function mapMedicalDetails(raw: unknown): CollegeMedicalDetailsSummary | null {
  if (!raw || typeof raw !== 'object') return null;
  const row = raw as Record<string, unknown>;
  return {
    medical_course_types: Array.isArray(row.medical_course_types)
      ? row.medical_course_types.map(String).filter(Boolean)
      : [],
    mbbs_intake: row.mbbs_intake != null ? Number(row.mbbs_intake) : null,
    pg_seats: row.pg_seats != null ? Number(row.pg_seats) : null,
    neet_requirement: row.neet_requirement ? String(row.neet_requirement) : null,
    counselling_authority: row.counselling_authority ? String(row.counselling_authority) : null,
    counselling_process: row.counselling_process ? String(row.counselling_process) : null,
    internship_details: row.internship_details ? String(row.internship_details) : null,
    attached_hospital: row.attached_hospital ? String(row.attached_hospital) : null,
    hospital_beds: row.hospital_beds != null ? Number(row.hospital_beds) : null,
    clinical_facilities: row.clinical_facilities ? String(row.clinical_facilities) : null,
    medical_departments: Array.isArray(row.medical_departments)
      ? row.medical_departments.map(String).filter(Boolean)
      : [],
    recognized_by: row.recognized_by ? String(row.recognized_by) : null,
  };
}

function intersectSets(sets: Set<string>[]): string[] | null {
  if (sets.length === 0) return null;
  const [first, ...rest] = sets;
  const result: string[] = [];
  for (const id of first) {
    if (rest.every((s) => s.has(id))) {
      result.push(id);
    }
  }
  return result;
}

function resolveLocalCollegeLogo(rawLogo: unknown): string | null {
  return resolveCollegeLogoUrl(rawLogo);
}

function resolveCampusCoverUrl(rawCover: unknown): string | null {
  return resolveCollegeCampusUrl(rawCover);
}

function sanitizeIlike(val: string): string {
  return val.replace(/[%_\\,()]/g, ' ').trim();
}

function normalizeLocation(raw: unknown): CollegeLocationSummary | null {
  const row = Array.isArray(raw) ? raw[0] : raw;
  if (!row || typeof row !== 'object') return null;
  const loc = row as Record<string, unknown>;
  return {
    country: String(loc.country ?? 'India'),
    state: String(loc.state ?? ''),
    city: String(loc.city ?? ''),
    full_address: loc.full_address ? String(loc.full_address) : null,
    pin_code: loc.pin_code ? String(loc.pin_code) : null,
    latitude: loc.latitude != null ? Number(loc.latitude) : null,
    longitude: loc.longitude != null ? Number(loc.longitude) : null,
    google_maps_url: loc.google_maps_url ? String(loc.google_maps_url) : null,
  };
}

function mapCoursesAndFees(
  rawCourses: unknown,
  rawFees: unknown
): {
  courses: CollegeCourseSummary[];
  startingAnnualFee: number | null;
  highestAnnualFee: number | null;
  feeCurrency: string;
  generalFees: Array<{
    id: string;
    college_course_id: string | null;
    annual_fee: number | null;
    total_fee: number | null;
    currency: string;
    fee_notes: string | null;
  }>;
} {
  const feeRows = Array.isArray(rawFees)
    ? (rawFees as Array<Record<string, unknown>>)
    : [];

  const feeByCourseId = new Map<string, Record<string, unknown>>();
  const generalFees: Array<{
    id: string;
    college_course_id: string | null;
    annual_fee: number | null;
    total_fee: number | null;
    currency: string;
    fee_notes: string | null;
  }> = [];

  for (const f of feeRows) {
    const ccId = f.college_course_id ? String(f.college_course_id) : null;
    if (ccId) {
      if (!feeByCourseId.has(ccId)) {
        feeByCourseId.set(ccId, f);
      }
    } else {
      generalFees.push({
        id: String(f.id),
        college_course_id: null,
        annual_fee: f.annual_fee != null ? Number(f.annual_fee) : null,
        total_fee: f.total_fee != null ? Number(f.total_fee) : null,
        currency: String(f.currency ?? 'INR'),
        fee_notes: f.fee_notes ? String(f.fee_notes) : null,
      });
    }
  }

  const courseRows = Array.isArray(rawCourses)
    ? (rawCourses as Array<Record<string, unknown>>)
    : [];

  const courses: CollegeCourseSummary[] = [];
  for (const cc of courseRows) {
    const linked = Array.isArray(cc.courses) ? cc.courses[0] : cc.courses;
    if (!linked || typeof linked !== 'object') continue;
    const courseObj = linked as Record<string, unknown>;
    if (courseObj.status !== 'PUBLISHED' || courseObj.deleted_at != null) continue;

    const ccId = String(cc.id);
    const matchedFee = feeByCourseId.get(ccId);

    courses.push({
      id: ccId,
      course_id: String(cc.course_id),
      name: String(courseObj.name ?? ''),
      slug: String(courseObj.slug ?? ''),
      stream: String(courseObj.stream ?? ''),
      level: String(courseObj.level ?? ''),
      degree: String(cc.degree || courseObj.degree || ''),
      specialization: cc.specialization ? String(cc.specialization) : null,
      duration: String(cc.duration || courseObj.duration || ''),
      eligibility: cc.eligibility ? String(cc.eligibility) : null,
      entrance_exam: cc.entrance_exam ? String(cc.entrance_exam) : null,
      total_seats: cc.total_seats != null ? Number(cc.total_seats) : null,
      study_mode: (cc.study_mode as StudyMode | null) ?? null,
      program_group: cc.program_group
        ? String(cc.program_group)
        : courseObj.slug === 'executive-mba'
          ? 'Executive MBA'
          : courseObj.slug === 'mba-pgdm'
            ? 'MBA'
            : courseObj.slug === 'bba'
              ? 'BBA'
              : null,
      work_experience_required: cc.work_experience_required
        ? String(cc.work_experience_required)
        : null,
      course_description: cc.course_description ? String(cc.course_description) : null,
      application_url: isValidHttpUrl(cc.application_url ? String(cc.application_url) : null)
        ? String(cc.application_url)
        : null,
      academic_year: cc.academic_year ? String(cc.academic_year) : null,
      annual_fee: matchedFee?.annual_fee != null ? Number(matchedFee.annual_fee) : null,
      total_fee: matchedFee?.total_fee != null ? Number(matchedFee.total_fee) : null,
      currency: String(matchedFee?.currency ?? 'INR'),
      fee_notes: matchedFee?.fee_notes ? String(matchedFee.fee_notes) : null,
    });
  }

  const annualAmounts = feeRows
    .map((f) => (f.annual_fee != null ? Number(f.annual_fee) : null))
    .filter((v): v is number => v !== null && Number.isFinite(v) && v > 0);

  const startingAnnualFee = annualAmounts.length > 0 ? Math.min(...annualAmounts) : null;
  const highestAnnualFee = annualAmounts.length > 0 ? Math.max(...annualAmounts) : null;
  const feeCurrency = String(feeRows[0]?.currency ?? 'INR');

  return { courses, startingAnnualFee, highestAnnualFee, feeCurrency, generalFees };
}

function mapPlacements(raw: unknown): CollegePlacementSummary[] {
  if (!Array.isArray(raw)) return [];
  return (raw as Array<Record<string, unknown>>)
    .map((p) => ({
      id: String(p.id),
      placement_year: p.placement_year != null ? Number(p.placement_year) : null,
      average_package: p.average_package != null ? Number(p.average_package) : null,
      median_package: p.median_package != null ? Number(p.median_package) : null,
      highest_package: p.highest_package != null ? Number(p.highest_package) : null,
      placement_percentage:
        p.placement_percentage != null ? Number(p.placement_percentage) : null,
      top_recruiters: Array.isArray(p.top_recruiters)
        ? p.top_recruiters.map(String).filter(Boolean)
        : [],
      placement_report_url: p.placement_report_url ? String(p.placement_report_url) : null,
    }))
    .sort((a, b) => (b.placement_year ?? 0) - (a.placement_year ?? 0));
}

function mapRankings(raw: unknown): CollegeRankingSummary[] {
  if (!Array.isArray(raw)) return [];
  return (raw as Array<Record<string, unknown>>)
    .map((r) => ({
      id: String(r.id),
      agency: String(r.agency ?? ''),
      rank_position: String(r.rank_position ?? ''),
      ranking_year: r.ranking_year != null ? Number(r.ranking_year) : null,
      accreditation: r.accreditation ? String(r.accreditation) : null,
      naac_grade: r.naac_grade ? String(r.naac_grade) : null,
      nirf_ranking: r.nirf_ranking != null ? Number(r.nirf_ranking) : null,
    }))
    .sort((a, b) => (b.ranking_year ?? 0) - (a.ranking_year ?? 0));
}

function mapCollegeRowToListItem(
  row: Record<string, unknown>,
  ratingMap: Map<string, CollegeRatingStats>
): CollegeListItem {
  const id = String(row.id);
  const location = normalizeLocation(row.college_locations);
  const { courses, startingAnnualFee, highestAnnualFee, feeCurrency } =
    mapCoursesAndFees(row.college_courses, row.college_fees);
  const placements = mapPlacements(row.college_placements);
  const rankings = mapRankings(row.college_rankings);

  const admissions = Array.isArray(row.college_admissions)
    ? (row.college_admissions as Array<Record<string, unknown>>)
        .filter((a) => a.status === 'PUBLISHED')
        .sort((a, b) =>
          String(b.academic_year ?? '').localeCompare(String(a.academic_year ?? ''))
        )
    : [];

  const firstAppUrl = admissions
    .map((a) => (a.application_url ? String(a.application_url) : null))
    .find((u) => isValidHttpUrl(u)) ?? null;

  const rating = ratingMap.get(id) ?? { average_rating: null, review_count: 0 };

  return {
    id,
    name: String(row.name ?? ''),
    slug: String(row.slug ?? ''),
    code: row.code ? String(row.code) : null,
    logo_url: resolveLocalCollegeLogo(row.logo_url),
    cover_image_url: resolveCampusCoverUrl(row.cover_image_url),
    college_type: row.college_type as CollegeType,
    category: row.category ? String(row.category) : null,
    established_year:
      row.established_year != null ? Number(row.established_year) : null,
    official_website: row.official_website ? String(row.official_website) : null,
    affiliated_university: row.affiliated_university
      ? String(row.affiliated_university)
      : null,
    accreditation: row.accreditation ? String(row.accreditation) : null,
    is_featured: Boolean(row.is_featured),
    featured_rank: row.featured_rank != null ? Number(row.featured_rank) : null,
    brochure_url: isValidHttpUrl(row.brochure_url ? String(row.brochure_url) : null)
      ? String(row.brochure_url)
      : null,
    short_description: row.short_description ? String(row.short_description) : null,
    location,
    courses,
    starting_annual_fee: startingAnnualFee,
    highest_annual_fee: highestAnnualFee,
    fee_currency: feeCurrency,
    latest_placement: placements[0] ?? null,
    latest_ranking: rankings[0] ?? null,
    rating,
    application_url: firstAppUrl,
  };
}

const LIST_SELECT = `
  id, name, slug, code, logo_url, cover_image_url, college_type, category,
  established_year, official_website, affiliated_university, accreditation,
  is_featured, featured_rank, brochure_url, short_description,
  college_locations!inner (country, state, city, full_address, pin_code, latitude, longitude, google_maps_url),
  college_courses (id, course_id, degree, specialization, duration, eligibility, entrance_exam, total_seats, study_mode, courses (id, name, slug, stream, level, degree, duration, status, deleted_at)),
  college_fees (id, college_course_id, annual_fee, total_fee, currency, fee_notes),
  college_placements (id, placement_year, average_package, median_package, highest_package, placement_percentage, top_recruiters, placement_report_url),
  college_rankings (id, agency, rank_position, ranking_year, accreditation, naac_grade, nirf_ranking),
  college_admissions (id, academic_year, application_url, status)
`;

async function fetchRatingStatsMap(
  collegeIds: string[]
): Promise<Map<string, CollegeRatingStats>> {
  const map = new Map<string, CollegeRatingStats>();
  if (collegeIds.length === 0 || !isSupabaseServerConfigured()) return map;
  const supabase = createPublicSupabaseClient();
  const { data } = await supabase
    .from('college_rating_stats')
    .select('college_id, average_rating, review_count')
    .in('college_id', collegeIds);

  for (const row of data ?? []) {
    const count = Number(row.review_count ?? 0);
    if (count > 0 && row.average_rating != null) {
      map.set(String(row.college_id), {
        average_rating: Number(row.average_rating),
        review_count: count,
      });
    }
  }
  return map;
}

/**
 * Fetches dynamic, non-empty filter options grounded strictly in published Supabase records.
 */
export async function getCollegeFilterOptions(scope?: {
  region?: 'delhi-ncr';
  state?: string;
}): Promise<CollegeFilterOptions> {
  const empty: CollegeFilterOptions = {
    states: [],
    cities: [],
    collegeTypes: [],
    streams: [],
    courses: [],
    accreditations: [],
    studyModes: [],
    entranceExams: [],
    feeRanges: [],
    placementFilters: [],
    featuredCount: 0,
  };

  if (!isSupabaseServerConfigured()) return empty;

  try {
    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase
      .from('colleges')
      .select(
        `
        id, college_type, accreditation, is_featured,
        college_locations!inner (state, city),
        college_courses (course_id, study_mode, entrance_exam, courses (id, name, slug, stream, degree, status, deleted_at)),
        college_fees (annual_fee),
        college_placements (average_package),
        college_rankings (accreditation, naac_grade)
      `
      )
      .eq('status', 'PUBLISHED')
      .is('deleted_at', null);

    if (error || !data) return empty;

    const stateCounts = new Map<string, number>();
    const cityCounts = new Map<string, { count: number; state: string }>();
    const typeCounts = new Map<string, number>();
    const streamCounts = new Map<string, number>();
    const modeColleges = new Map<string, Set<string>>();
    const examColleges = new Map<string, Set<string>>();
    const courseMap = new Map<
      string,
      { id: string; slug: string; name: string; stream: string; degree: string; colleges: Set<string> }
    >();
    const accCounts = new Map<string, number>();
    const feeCollegesPerRange = new Map<string, Set<string>>();
    const placementCollegesPerFilter = new Map<string, Set<string>>();
    let featuredCount = 0;

    for (const row of data as Array<Record<string, unknown>>) {
      const collegeId = String(row.id);
      const loc = normalizeLocation(row.college_locations);
      if (scope?.region === 'delhi-ncr' && !isDelhiNcrLocation(loc?.state, loc?.city)) {
        continue;
      }

      if (loc?.state) {
        stateCounts.set(loc.state, (stateCounts.get(loc.state) ?? 0) + 1);
      }

      // When a state filter is active, scope city list to that state; still track all states above
      const matchesStateScope =
        !scope?.state ||
        (loc?.state && loc.state.toLowerCase() === scope.state.toLowerCase());

      if (loc?.city && matchesStateScope) {
        const prev = cityCounts.get(loc.city);
        cityCounts.set(loc.city, {
          count: (prev?.count ?? 0) + 1,
          state: loc.state || prev?.state || '',
        });
      }

      if (!matchesStateScope) continue;

      if (row.is_featured) featuredCount++;

      const cType = String(row.college_type ?? '');
      if (cType) {
        typeCounts.set(cType, (typeCounts.get(cType) ?? 0) + 1);
      }

      // Streams & courses from published course relations
      const collegeStreams = new Set<string>();
      const ccList = Array.isArray(row.college_courses)
        ? (row.college_courses as Array<Record<string, unknown>>)
        : [];
      for (const cc of ccList) {
        const c = Array.isArray(cc.courses) ? cc.courses[0] : cc.courses;
        if (!c || typeof c !== 'object') continue;
        const course = c as Record<string, unknown>;
        if (course.status !== 'PUBLISHED' || course.deleted_at != null) continue;
        const stream = String(course.stream ?? '').trim();
        const cid = String(course.id);
        if (stream) collegeStreams.add(stream);
        const existingCourse = courseMap.get(cid) ?? {
          id: cid,
          slug: String(course.slug ?? ''),
          name: String(course.name ?? ''),
          stream,
          degree: String(course.degree ?? ''),
          colleges: new Set<string>(),
        };
        existingCourse.colleges.add(collegeId);
        courseMap.set(cid, existingCourse);

        const sMode = cc.study_mode ? String(cc.study_mode).trim() : '';
        if (sMode) {
          const mSet = modeColleges.get(sMode) ?? new Set<string>();
          mSet.add(collegeId);
          modeColleges.set(sMode, mSet);
        }

        const rawExams = cc.entrance_exam ? String(cc.entrance_exam) : '';
        for (const token of rawExams.split(/[/,|]+/)) {
          const cleanExam = token.trim().replace(/\s*\(.*?\)\s*/g, '');
          if (cleanExam && cleanExam.length >= 2 && cleanExam.length <= 24) {
            const eSet = examColleges.get(cleanExam) ?? new Set<string>();
            eSet.add(collegeId);
            examColleges.set(cleanExam, eSet);
          }
        }
      }
      for (const s of collegeStreams) {
        streamCounts.set(s, (streamCounts.get(s) ?? 0) + 1);
      }

      // Accreditations (split comma/slash tokens cleanly)
      const accTokens = new Set<string>();
      if (row.accreditation) {
        for (const token of String(row.accreditation).split(/[,/|]+/)) {
          const clean = token.trim();
          if (clean) accTokens.add(clean);
        }
      }
      const rankings = Array.isArray(row.college_rankings)
        ? (row.college_rankings as Array<Record<string, unknown>>)
        : [];
      for (const r of rankings) {
        if (r.naac_grade) accTokens.add(`NAAC ${String(r.naac_grade).trim()}`);
      }
      for (const token of accTokens) {
        accCounts.set(token, (accCounts.get(token) ?? 0) + 1);
      }

      // Fee ranges
      const fees = Array.isArray(row.college_fees)
        ? (row.college_fees as Array<Record<string, unknown>>)
        : [];
      for (const f of fees) {
        const annual = f.annual_fee != null ? Number(f.annual_fee) : null;
        if (annual == null || !Number.isFinite(annual) || annual <= 0) continue;
        for (const def of FEE_RANGE_DEFS) {
          const meetsMin = def.min == null || annual >= def.min;
          const meetsMax = def.max == null || annual < def.max;
          if (meetsMin && meetsMax) {
            const set = feeCollegesPerRange.get(def.value) ?? new Set<string>();
            set.add(collegeId);
            feeCollegesPerRange.set(def.value, set);
          }
        }
      }

      // Placements
      const placements = Array.isArray(row.college_placements)
        ? (row.college_placements as Array<Record<string, unknown>>)
        : [];
      if (placements.length > 0) {
        const availSet = placementCollegesPerFilter.get('available') ?? new Set<string>();
        availSet.add(collegeId);
        placementCollegesPerFilter.set('available', availSet);

        const maxAvg = Math.max(
          ...placements.map((p) =>
            p.average_package != null ? Number(p.average_package) : 0
          )
        );
        for (const pDef of PLACEMENT_FILTER_DEFS) {
          if (pDef.minAvg > 0 && maxAvg >= pDef.minAvg) {
            const set = placementCollegesPerFilter.get(pDef.value) ?? new Set<string>();
            set.add(collegeId);
            placementCollegesPerFilter.set(pDef.value, set);
          }
        }
      }
    }

    return {
      states: [...stateCounts.entries()]
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .map(([value, count]) => ({
          value,
          label: value,
          count,
        })),
      cities: [...cityCounts.entries()]
        .sort((a, b) => b[1].count - a[1].count || a[0].localeCompare(b[0]))
        .map(([value, info]) => ({
          value,
          label: value,
          count: info.count,
          state: info.state,
        })),
      collegeTypes: [...typeCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([value, count]) => ({
          value,
          label: formatCollegeType(value),
          count,
        })),
      streams: [...streamCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([value, count]) => ({
          value,
          label: value,
          count,
        })),
      courses: [...courseMap.values()]
        .map((c) => ({
          id: c.id,
          slug: c.slug,
          name: c.name,
          stream: c.stream,
          degree: c.degree,
          count: c.colleges.size,
        }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
      accreditations: [...accCounts.entries()]
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .map(([value, count]) => ({
          value,
          label: value,
          count,
        })),
      studyModes: [...modeColleges.entries()]
        .sort((a, b) => b[1].size - a[1].size || a[0].localeCompare(b[0]))
        .map(([value, set]) => ({
          value,
          label: value,
          count: set.size,
        })),
      entranceExams: [...examColleges.entries()]
        .sort((a, b) => b[1].size - a[1].size || a[0].localeCompare(b[0]))
        .map(([value, set]) => ({
          value,
          label: value,
          count: set.size,
        })),
      feeRanges: FEE_RANGE_DEFS.filter(
        (def) => (feeCollegesPerRange.get(def.value)?.size ?? 0) > 0
      ).map((def) => ({
        value: def.value,
        label: def.label,
        min: def.min,
        max: def.max,
        count: feeCollegesPerRange.get(def.value)?.size ?? 0,
      })),
      placementFilters: PLACEMENT_FILTER_DEFS.filter(
        (def) => (placementCollegesPerFilter.get(def.value)?.size ?? 0) > 0
      ).map((def) => ({
        value: def.value,
        label: def.label,
        count: placementCollegesPerFilter.get(def.value)?.size ?? 0,
      })),
      featuredCount,
    };
  } catch {
    return empty;
  }
}

/**
 * Database-level filtered and paginated college discovery query.
 */
export async function queryColleges(
  params: CollegeFilterParams
): Promise<PaginatedCollegesResult> {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(24, Math.max(1, params.limit ?? 9));

  if (!isSupabaseServerConfigured()) {
    return {
      items: [],
      total: 0,
      page,
      limit,
      totalPages: 0,
      error:
        'Supabase connection is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to apps/web/.env.local.',
    };
  }

  try {
    const supabase = createPublicSupabaseClient();
    const idConstraintSets: Set<string>[] = [];

    // 1. Search query across college fields, locations, and courses at DB level
    if (params.q) {
      const q = sanitizeIlike(params.q);
      if (q) {
        const [directRes, locRes, courseRes] = await Promise.all([
          supabase
            .from('colleges')
            .select('id')
            .eq('status', 'PUBLISHED')
            .is('deleted_at', null)
            .or(
              `name.ilike.%${q}%,short_description.ilike.%${q}%,accreditation.ilike.%${q}%,affiliated_university.ilike.%${q}%`
            ),
          supabase
            .from('college_locations')
            .select('college_id')
            .or(`city.ilike.%${q}%,state.ilike.%${q}%,full_address.ilike.%${q}%`),
          supabase
            .from('college_courses')
            .select('college_id, courses!inner(name, stream, degree, status, deleted_at)')
            .eq('courses.status', 'PUBLISHED')
            .is('courses.deleted_at', null)
            .or(`name.ilike.%${q}%,stream.ilike.%${q}%,degree.ilike.%${q}%`, {
              referencedTable: 'courses',
            }),
        ]);

        const qIds = new Set<string>();
        for (const r of directRes.data ?? []) qIds.add(String(r.id));
        for (const r of locRes.data ?? []) qIds.add(String(r.college_id));
        for (const r of courseRes.data ?? []) qIds.add(String(r.college_id));
        idConstraintSets.push(qIds);
      }
    }

    // 2. Stream / Course / Mode / Exam / Specialization filter at DB level
    if (
      params.stream ||
      params.course ||
      params.mode ||
      params.exam ||
      params.specialization
    ) {
      let ccQuery = supabase
        .from('college_courses')
        .select('college_id, courses!inner(id, slug, stream, status, deleted_at)')
        .eq('courses.status', 'PUBLISHED')
        .is('courses.deleted_at', null);

      if (params.stream) {
        ccQuery = ccQuery.ilike('courses.stream', params.stream);
      }
      if (params.course) {
        const cleanCourse = sanitizeIlike(params.course);
        ccQuery = ccQuery.or(`slug.eq.${cleanCourse},name.ilike.%${cleanCourse}%`, {
          referencedTable: 'courses',
        });
      }
      if (params.mode) {
        ccQuery = ccQuery.eq('study_mode', params.mode);
      }
      if (params.exam) {
        const cleanExam = sanitizeIlike(params.exam);
        if (cleanExam) {
          ccQuery = ccQuery.ilike('entrance_exam', `%${cleanExam}%`);
        }
      }
      if (params.specialization) {
        const cleanSpec = sanitizeIlike(params.specialization);
        if (cleanSpec) {
          ccQuery = ccQuery.or(
            `specialization.ilike.%${cleanSpec}%,degree.ilike.%${cleanSpec}%`
          );
        }
      }

      const { data: ccData } = await ccQuery;
      idConstraintSets.push(new Set((ccData ?? []).map((r) => String(r.college_id))));
    }

    // 3. Fee range filter at DB level
    if (params.fee) {
      const feeDef = FEE_RANGE_DEFS.find((f) => f.value === params.fee);
      if (feeDef) {
        let feeQuery = supabase
          .from('college_fees')
          .select('college_id')
          .gt('annual_fee', 0);
        if (feeDef.min != null && feeDef.min > 0) {
          feeQuery = feeQuery.gte('annual_fee', feeDef.min);
        }
        if (feeDef.max != null) {
          feeQuery = feeQuery.lt('annual_fee', feeDef.max);
        }
        const { data: feeData } = await feeQuery;
        idConstraintSets.push(new Set((feeData ?? []).map((r) => String(r.college_id))));
      }
    }

    // 4. Accreditation filter at DB level
    if (params.accreditation) {
      const acc = sanitizeIlike(params.accreditation);
      if (acc) {
        const isNaacToken = acc.toLowerCase().startsWith('naac ');
        const naacGrade = isNaacToken ? acc.slice(5).trim() : acc;
        const [colAccRes, rankAccRes] = await Promise.all([
          supabase
            .from('colleges')
            .select('id')
            .eq('status', 'PUBLISHED')
            .is('deleted_at', null)
            .ilike('accreditation', `%${acc}%`),
          supabase
            .from('college_rankings')
            .select('college_id')
            .or(`accreditation.ilike.%${acc}%,naac_grade.ilike.%${naacGrade}%`),
        ]);
        const accIds = new Set<string>();
        for (const r of colAccRes.data ?? []) accIds.add(String(r.id));
        for (const r of rankAccRes.data ?? []) accIds.add(String(r.college_id));
        idConstraintSets.push(accIds);
      }
    }

    // 5. Placement filter at DB level
    if (params.placement) {
      const pDef = PLACEMENT_FILTER_DEFS.find((p) => p.value === params.placement);
      if (pDef) {
        let pQuery = supabase.from('college_placements').select('college_id');
        if (pDef.minAvg > 0) {
          pQuery = pQuery.gte('average_package', pDef.minAvg);
        }
        const { data: pData } = await pQuery;
        idConstraintSets.push(new Set((pData ?? []).map((r) => String(r.college_id))));
      }
    }

    const constrainedIds = intersectSets(idConstraintSets);
    if (constrainedIds !== null && constrainedIds.length === 0) {
      return { items: [], total: 0, page, limit, totalPages: 0, error: null };
    }

    const applyBaseFilters = (
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      q: any
    ) => {
      let query = q
        .eq('status', 'PUBLISHED')
        .is('deleted_at', null);

      if (params.region === 'delhi-ncr') {
        if (params.state) {
          query = query.ilike('college_locations.state', params.state);
        } else {
          query = query.in('college_locations.state', [...DELHI_NCR_STATES]);
        }

        if (params.city) {
          query = query.ilike('college_locations.city', params.city);
        } else if (params.state && DELHI_NCR_CITIES_BY_STATE[params.state]) {
          query = query.in('college_locations.city', [
            ...DELHI_NCR_CITIES_BY_STATE[params.state],
          ]);
        } else {
          query = query.in('college_locations.city', [...DELHI_NCR_CITIES]);
        }
      } else {
        if (params.state) {
          query = query.ilike('college_locations.state', params.state);
        }
        if (params.city) {
          query = query.ilike('college_locations.city', params.city);
        }
      }

      if (params.type && params.type.length > 0) {
        query = query.in('college_type', params.type);
      }
      if (params.featured) {
        query = query.eq('is_featured', true);
      }
      if (constrainedIds !== null) {
        query = query.in('id', constrainedIds);
      }
      return query;
    };

    const sort = params.sort ?? 'featured';
    const isAggregateSort =
      sort === 'fee_asc' || sort === 'fee_desc' || sort === 'package_desc';

    let rows: Array<Record<string, unknown>> = [];
    let total = 0;

    if (!isAggregateSort) {
      let query = applyBaseFilters(
        supabase.from('colleges').select(LIST_SELECT, { count: 'exact' })
      );

      switch (sort) {
        case 'name_asc':
          query = query.order('name', { ascending: true });
          break;
        case 'name_desc':
          query = query.order('name', { ascending: false });
          break;
        case 'established_asc':
          query = query
            .order('established_year', { ascending: true, nullsFirst: false })
            .order('name', { ascending: true });
          break;
        case 'featured':
        default:
          query = query
            .order('is_featured', { ascending: false })
            .order('featured_rank', { ascending: true, nullsFirst: false })
            .order('name', { ascending: true });
          break;
      }

      const from = (page - 1) * limit;
      const to = from + limit - 1;
      const { data, count, error } = await query.range(from, to);

      if (error) {
        return {
          items: [],
          total: 0,
          page,
          limit,
          totalPages: 0,
          error: error.message,
        };
      }
      rows = (data ?? []) as Array<Record<string, unknown>>;
      total = count ?? 0;
    } else {
      // Fetch matching college IDs + sort keys only, paginate deterministically, then hydrate page
      const sortSelect =
        sort === 'package_desc'
          ? 'id, name, college_locations!inner(state, city), college_placements(average_package)'
          : 'id, name, college_locations!inner(state, city), college_fees(annual_fee)';

      const { data: sortRows, error: sortErr } = await applyBaseFilters(
        supabase.from('colleges').select(sortSelect)
      );

      if (sortErr) {
        return {
          items: [],
          total: 0,
          page,
          limit,
          totalPages: 0,
          error: sortErr.message,
        };
      }

      const candidates = (sortRows ?? []) as Array<Record<string, unknown>>;
      total = candidates.length;

      candidates.sort((a, b) => {
        if (sort === 'package_desc') {
          const pkgsA = Array.isArray(a.college_placements)
            ? (a.college_placements as Array<{ average_package: number | null }>)
                .map((p) => (p.average_package != null ? Number(p.average_package) : null))
                .filter((v): v is number => v !== null && v > 0)
            : [];
          const pkgsB = Array.isArray(b.college_placements)
            ? (b.college_placements as Array<{ average_package: number | null }>)
                .map((p) => (p.average_package != null ? Number(p.average_package) : null))
                .filter((v): v is number => v !== null && v > 0)
            : [];
          const valA = pkgsA.length > 0 ? Math.max(...pkgsA) : -1;
          const valB = pkgsB.length > 0 ? Math.max(...pkgsB) : -1;
          if (valB !== valA) return valB - valA;
          return String(a.name).localeCompare(String(b.name));
        }

        const feesA = Array.isArray(a.college_fees)
          ? (a.college_fees as Array<{ annual_fee: number | null }>)
              .map((f) => (f.annual_fee != null ? Number(f.annual_fee) : null))
              .filter((v): v is number => v !== null && v > 0)
          : [];
        const feesB = Array.isArray(b.college_fees)
          ? (b.college_fees as Array<{ annual_fee: number | null }>)
              .map((f) => (f.annual_fee != null ? Number(f.annual_fee) : null))
              .filter((v): v is number => v !== null && v > 0)
          : [];

        if (sort === 'fee_asc') {
          const valA = feesA.length > 0 ? Math.min(...feesA) : Number.MAX_SAFE_INTEGER;
          const valB = feesB.length > 0 ? Math.min(...feesB) : Number.MAX_SAFE_INTEGER;
          if (valA !== valB) return valA - valB;
        } else {
          const valA = feesA.length > 0 ? Math.max(...feesA) : -1;
          const valB = feesB.length > 0 ? Math.max(...feesB) : -1;
          if (valB !== valA) return valB - valA;
        }
        return String(a.name).localeCompare(String(b.name));
      });

      const from = (page - 1) * limit;
      const pageIds = candidates.slice(from, from + limit).map((c) => String(c.id));

      if (pageIds.length > 0) {
        const { data: hydrated, error: hydErr } = await supabase
          .from('colleges')
          .select(LIST_SELECT)
          .eq('status', 'PUBLISHED')
          .is('deleted_at', null)
          .in('id', pageIds);

        if (hydErr) {
          return {
            items: [],
            total: 0,
            page,
            limit,
            totalPages: 0,
            error: hydErr.message,
          };
        }

        const byId = new Map(
          ((hydrated ?? []) as Array<Record<string, unknown>>).map((r) => [
            String(r.id),
            r,
          ])
        );
        rows = pageIds
          .map((id) => byId.get(id))
          .filter((r): r is Record<string, unknown> => Boolean(r));
      }
    }

    const ratingMap = await fetchRatingStatsMap(rows.map((r) => String(r.id)));
    const items = rows.map((r) => mapCollegeRowToListItem(r, ratingMap));
    const totalPages = Math.ceil(total / limit);

    return { items, total, page, limit, totalPages, error: null };
  } catch (err) {
    return {
      items: [],
      total: 0,
      page,
      limit,
      totalPages: 0,
      error: err instanceof Error ? err.message : 'Unable to fetch colleges',
    };
  }
}

/**
 * Fetches published colleges for a specific UP city (Greater Noida or Noida).
 */
export async function getTopCollegesByCity(
  city: (typeof ALLOWED_CITIES)[number],
  limit = 6
): Promise<{ items: CollegeListItem[]; total: number; error: string | null }> {
  if (!isSupabaseServerConfigured()) {
    return { items: [], total: 0, error: null };
  }

  try {
    const supabase = createPublicSupabaseClient();
    const { data, count, error } = await supabase
      .from('colleges')
      .select(LIST_SELECT, { count: 'exact' })
      .eq('status', 'PUBLISHED')
      .is('deleted_at', null)
      .ilike('college_locations.state', ALLOWED_STATE)
      .ilike('college_locations.city', city)
      .order('is_featured', { ascending: false })
      .order('featured_rank', { ascending: true, nullsFirst: false })
      .order('name', { ascending: true })
      .range(0, limit - 1);

    if (error) {
      return { items: [], total: 0, error: error.message };
    }

    const rows = (data ?? []) as Array<Record<string, unknown>>;
    const ratingMap = await fetchRatingStatsMap(rows.map((r) => String(r.id)));

    return {
      items: rows.map((r) => mapCollegeRowToListItem(r, ratingMap)),
      total: count ?? 0,
      error: null,
    };
  } catch (err) {
    return {
      items: [],
      total: 0,
      error: err instanceof Error ? err.message : 'Failed to load city colleges',
    };
  }
}

/**
 * Fetches recommended published colleges in Uttar Pradesh (Noida & Greater Noida),
 * optionally excluding a specific college (e.g. on /colleges/[slug]).
 */
export async function getRecommendedColleges(options?: {
  excludeCollegeId?: string;
  preferredStreams?: string[];
  preferredState?: string | null;
  preferredCity?: string | null;
  limit?: number;
}): Promise<CollegeListItem[]> {
  if (!isSupabaseServerConfigured()) return [];

  const limit = Math.max(1, Math.min(12, options?.limit ?? 6));
  const preferredSet = new Set(
    (options?.preferredStreams ?? []).map((s) => s.trim().toLowerCase()).filter(Boolean)
  );
  const prefState = options?.preferredState?.trim().toLowerCase() || '';
  const prefCity = options?.preferredCity?.trim().toLowerCase() || '';

  try {
    const supabase = createPublicSupabaseClient();
    let query = supabase
      .from('colleges')
      .select(LIST_SELECT)
      .eq('status', 'PUBLISHED')
      .is('deleted_at', null);

    if (!prefState && !prefCity) {
      query = query
        .ilike('college_locations.state', ALLOWED_STATE)
        .in('college_locations.city', [...ALLOWED_CITIES]);
    }

    if (options?.excludeCollegeId) {
      query = query.neq('id', options.excludeCollegeId);
    }

    const fetchLimit =
      preferredSet.size > 0 || prefState || prefCity ? Math.max(limit * 4, 28) : limit;
    const { data, error } = await query
      .order('is_featured', { ascending: false })
      .order('featured_rank', { ascending: true, nullsFirst: false })
      .order('name', { ascending: true })
      .range(0, fetchLimit - 1);

    if (error || !data) return [];

    const rows = data as Array<Record<string, unknown>>;
    const ratingMap = await fetchRatingStatsMap(rows.map((r) => String(r.id)));
    const mapped = rows.map((r) => mapCollegeRowToListItem(r, ratingMap));

    if (preferredSet.size > 0 || prefState || prefCity) {
      mapped.sort((a, b) => {
        const score = (item: CollegeListItem) => {
          let s = 0;
          if (item.courses.some((c) => preferredSet.has(c.stream.toLowerCase()))) s += 4;
          if (prefCity && item.location?.city?.toLowerCase() === prefCity) s += 2;
          if (prefState && item.location?.state?.toLowerCase() === prefState) s += 1;
          return s;
        };
        return score(b) - score(a);
      });
    }

    return mapped.slice(0, limit);
  } catch {
    return [];
  }
}

/**
 * Fetches a single published, non-deleted college and all allowed child records by slug.
 */
export async function getCollegeBySlug(slug: string): Promise<CollegeDetail | null> {
  if (!slug || !isSupabaseServerConfigured()) return null;

  try {
    const supabase = createPublicSupabaseClient();
    const { data: college, error } = await supabase
      .from('colleges')
      .select('*')
      .eq('slug', slug)
      .eq('status', 'PUBLISHED')
      .is('deleted_at', null)
      .maybeSingle();

    if (error || !college) return null;

    const collegeId = String(college.id);

    const [
      locRes,
      coursesRes,
      feesRes,
      admissionsRes,
      placementsRes,
      rankingsRes,
      facilitiesRes,
      galleryRes,
      reviewsRes,
      faqsRes,
      ratingRes,
      seoRes,
      medicalRes,
    ] = await Promise.all([
      supabase
        .from('college_locations')
        .select('*')
        .eq('college_id', collegeId)
        .maybeSingle(),
      supabase
        .from('college_courses')
        .select('*, courses (id, name, slug, stream, level, degree, duration, status, deleted_at)')
        .eq('college_id', collegeId),
      supabase.from('college_fees').select('*').eq('college_id', collegeId),
      supabase
        .from('college_admissions')
        .select('*')
        .eq('college_id', collegeId)
        .eq('status', 'PUBLISHED')
        .order('academic_year', { ascending: false }),
      supabase
        .from('college_placements')
        .select('*')
        .eq('college_id', collegeId)
        .order('placement_year', { ascending: false }),
      supabase
        .from('college_rankings')
        .select('*')
        .eq('college_id', collegeId)
        .order('ranking_year', { ascending: false }),
      supabase
        .from('college_facilities')
        .select('*')
        .eq('college_id', collegeId)
        .eq('is_available', true)
        .order('name', { ascending: true }),
      supabase
        .from('college_gallery')
        .select('*')
        .eq('college_id', collegeId)
        .order('sort_order', { ascending: true }),
      supabase
        .from('college_reviews')
        .select('id, rating, review_title, review_content, academic_year, admin_response, created_at, courses(name, degree)')
        .eq('college_id', collegeId)
        .eq('status', 'APPROVED')
        .order('created_at', { ascending: false }),
      supabase
        .from('faqs')
        .select('id, question, answer, category')
        .eq('college_id', collegeId)
        .eq('is_active', true)
        .order('display_order', { ascending: true }),
      supabase
        .from('college_rating_stats')
        .select('average_rating, review_count')
        .eq('college_id', collegeId)
        .maybeSingle(),
      supabase
        .from('seo_metadata')
        .select('meta_title, meta_description, focus_keyword, canonical_url, og_image_url, robots_index, robots_follow')
        .eq('entity_type', 'college')
        .eq('entity_id', collegeId)
        .maybeSingle(),
      supabase
        .from('college_medical_details')
        .select('*')
        .eq('college_id', collegeId)
        .maybeSingle(),
    ]);

    const location = normalizeLocation(locRes.data);
    const { courses, startingAnnualFee, highestAnnualFee, feeCurrency, generalFees } =
      mapCoursesAndFees(coursesRes.data, feesRes.data);

    const admissions: CollegeAdmissionSummary[] = (admissionsRes.data ?? []).map((a) => ({
      id: String(a.id),
      academic_year: a.academic_year ?? null,
      notification_title: a.notification_title ?? null,
      admission_process: a.admission_process ?? null,
      eligibility_criteria: a.eligibility_criteria ?? null,
      entrance_exams: Array.isArray(a.entrance_exams)
        ? a.entrance_exams.map(String).filter(Boolean)
        : [],
      application_start_date: a.application_start_date ?? null,
      application_end_date: a.application_end_date ?? null,
      application_url: isValidHttpUrl(a.application_url) ? a.application_url : null,
      counselling_details: a.counselling_details ?? null,
      required_documents: a.required_documents ?? null,
    }));

    const placements = mapPlacements(placementsRes.data);
    const rankings = mapRankings(rankingsRes.data);

    const facilities: CollegeFacilitySummary[] = (facilitiesRes.data ?? []).map((f) => ({
      id: String(f.id),
      name: String(f.name),
      is_available: Boolean(f.is_available),
      description: f.description ?? null,
    }));

    const gallery: CollegeGalleryItem[] = (galleryRes.data ?? [])
      .map((g) => {
        const resolvedUrl = resolveCollegeGalleryUrl(g.image_url);
        if (!resolvedUrl) return null;
        return {
          id: String(g.id),
          image_url: resolvedUrl,
          title: g.title ?? null,
          caption: g.caption ?? null,
          sort_order: Number(g.sort_order ?? 0),
        };
      })
      .filter((item): item is CollegeGalleryItem => Boolean(item));

    const reviews: CollegeReviewItem[] = (reviewsRes.data ?? []).map((rv) => {
      const c = Array.isArray(rv.courses) ? rv.courses[0] : rv.courses;
      const courseName =
        c && typeof c === 'object' && 'name' in c ? String(c.name) : null;
      return {
        id: String(rv.id),
        rating: Number(rv.rating),
        review_title: String(rv.review_title),
        review_content: String(rv.review_content),
        academic_year: rv.academic_year ?? null,
        admin_response: rv.admin_response ?? null,
        created_at: String(rv.created_at),
        course_name: courseName,
      };
    });

    const faqs: CollegeFaqSummary[] = (faqsRes.data ?? []).map((f) => ({
      id: String(f.id),
      question: String(f.question),
      answer: String(f.answer),
      category: String(f.category ?? 'General'),
    }));

    const reviewCount = Number(ratingRes.data?.review_count ?? 0);
    const rating: CollegeRatingStats =
      reviewCount > 0 && ratingRes.data?.average_rating != null
        ? {
            average_rating: Number(ratingRes.data.average_rating),
            review_count: reviewCount,
          }
        : { average_rating: null, review_count: 0 };

    const firstAppUrl =
      admissions.map((a) => a.application_url).find((u) => isValidHttpUrl(u)) ?? null;

    return {
      id: collegeId,
      name: String(college.name),
      slug: String(college.slug),
      code: college.code ?? null,
      logo_url: resolveLocalCollegeLogo(college.logo_url),
      cover_image_url: resolveCampusCoverUrl(college.cover_image_url),
      college_type: college.college_type,
      category: college.category ?? null,
      established_year: college.established_year ?? null,
      official_website: isValidHttpUrl(college.official_website)
        ? college.official_website
        : null,
      contact_email: college.contact_email ?? null,
      contact_phone: college.contact_phone ?? null,
      affiliated_university: college.affiliated_university ?? null,
      accreditation: college.accreditation ?? null,
      is_featured: Boolean(college.is_featured),
      featured_rank: college.featured_rank ?? null,
      brochure_url: isValidHttpUrl(college.brochure_url) ? college.brochure_url : null,
      short_description: college.short_description ?? null,
      full_description: college.full_description ?? null,
      about_college: college.about_college ?? null,
      key_highlights: college.key_highlights ?? null,
      mission: college.mission ?? null,
      vision: college.vision ?? null,
      location,
      courses,
      starting_annual_fee: startingAnnualFee,
      highest_annual_fee: highestAnnualFee,
      fee_currency: feeCurrency,
      general_fees: generalFees,
      latest_placement: placements[0] ?? null,
      latest_ranking: rankings[0] ?? null,
      rating,
      application_url: firstAppUrl,
      admissions,
      placements,
      rankings,
      facilities,
      gallery,
      reviews,
      faqs,
      medical_details:
        medicalRes.error && isMissingTableError(medicalRes.error)
          ? null
          : mapMedicalDetails(medicalRes.data),
      seo: seoRes.data
        ? {
            meta_title: seoRes.data.meta_title ?? null,
            meta_description: seoRes.data.meta_description ?? null,
            focus_keyword: seoRes.data.focus_keyword ?? null,
            canonical_url: seoRes.data.canonical_url ?? null,
            og_image_url: seoRes.data.og_image_url ?? null,
            robots_index: Boolean(seoRes.data.robots_index),
            robots_follow: Boolean(seoRes.data.robots_follow),
          }
        : null,
    };
  } catch {
    return null;
  }
}

/**
 * Lightweight list of published college slugs for XML sitemap generation.
 */
export async function getPublishedCollegeSlugsForSitemap(): Promise<
  Array<{ slug: string; updated_at: string | null }>
> {
  if (!isSupabaseServerConfigured()) return [];

  try {
    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase
      .from('colleges')
      .select('slug, updated_at')
      .eq('status', 'PUBLISHED')
      .is('deleted_at', null)
      .order('updated_at', { ascending: false });

    if (error || !data) return [];

    return data
      .filter((row) => Boolean(row.slug))
      .map((row) => ({
        slug: String(row.slug),
        updated_at: row.updated_at ? String(row.updated_at) : null,
      }));
  } catch {
    return [];
  }
}

export interface CollegePickerOption {
  id: string;
  name: string;
  slug: string;
  city: string | null;
  state: string | null;
  college_type: CollegeType;
}

/**
 * Fetches published college items by ID for Wishlist and saved lists, preserving order.
 */
export async function getCollegesForWishlist(ids: string[]): Promise<CollegeListItem[]> {
  const cleanIds = Array.from(new Set(ids.filter(Boolean)));
  if (cleanIds.length === 0 || !isSupabaseServerConfigured()) return [];

  try {
    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase
      .from('colleges')
      .select(LIST_SELECT)
      .eq('status', 'PUBLISHED')
      .is('deleted_at', null)
      .in('id', cleanIds);

    if (error || !data) return [];

    const rows = data as Array<Record<string, unknown>>;
    const ratingMap = await fetchRatingStatsMap(rows.map((r) => String(r.id)));
    const byId = new Map<string, CollegeListItem>();

    for (const row of rows) {
      const mapped = mapCollegeRowToListItem(row, ratingMap);
      byId.set(mapped.id, mapped);
    }

    return cleanIds
      .map((id) => byId.get(id))
      .filter((item): item is CollegeListItem => Boolean(item));
  } catch {
    return [];
  }
}

/**
 * Fetches up to 4 published colleges with full comparison details, preserving ID order.
 */
export async function getCollegesForComparison(ids: string[]): Promise<CollegeDetail[]> {
  const cleanIds = Array.from(new Set(ids.filter(Boolean))).slice(0, 4);
  if (cleanIds.length === 0 || !isSupabaseServerConfigured()) return [];

  try {
    const supabase = createPublicSupabaseClient();
    const { data: collegeRows, error } = await supabase
      .from('colleges')
      .select('*')
      .eq('status', 'PUBLISHED')
      .is('deleted_at', null)
      .in('id', cleanIds);

    if (error || !collegeRows || collegeRows.length === 0) return [];

    const foundIds = collegeRows.map((c) => String(c.id));

    const [
      locRes,
      coursesRes,
      feesRes,
      admissionsRes,
      placementsRes,
      rankingsRes,
      facilitiesRes,
      ratingMap,
      medicalRes,
    ] = await Promise.all([
      supabase.from('college_locations').select('*').in('college_id', foundIds),
      supabase
        .from('college_courses')
        .select('*, courses (id, name, slug, stream, level, degree, duration, status, deleted_at)')
        .in('college_id', foundIds),
      supabase.from('college_fees').select('*').in('college_id', foundIds),
      supabase
        .from('college_admissions')
        .select('*')
        .in('college_id', foundIds)
        .eq('status', 'PUBLISHED')
        .order('academic_year', { ascending: false }),
      supabase
        .from('college_placements')
        .select('*')
        .in('college_id', foundIds)
        .order('placement_year', { ascending: false }),
      supabase
        .from('college_rankings')
        .select('*')
        .in('college_id', foundIds)
        .order('ranking_year', { ascending: false }),
      supabase
        .from('college_facilities')
        .select('*')
        .in('college_id', foundIds)
        .eq('is_available', true)
        .order('name', { ascending: true }),
      fetchRatingStatsMap(foundIds),
      supabase.from('college_medical_details').select('*').in('college_id', foundIds),
    ]);

    const medicalByCollege = new Map<string, CollegeMedicalDetailsSummary>();
    if (!medicalRes.error) {
      for (const row of (medicalRes.data ?? []) as Array<Record<string, unknown>>) {
        const cid = String(row.college_id ?? '');
        const mapped = mapMedicalDetails(row);
        if (cid && mapped) medicalByCollege.set(cid, mapped);
      }
    }

    const groupByCollege = (rows: Array<Record<string, unknown>> | null | undefined) => {
      const grouped = new Map<string, Array<Record<string, unknown>>>();
      for (const row of rows ?? []) {
        const cid = String(row.college_id ?? '');
        if (!cid) continue;
        const list = grouped.get(cid) ?? [];
        list.push(row);
        grouped.set(cid, list);
      }
      return grouped;
    };

    const locByCollege = new Map<string, Record<string, unknown>>();
    for (const row of (locRes.data ?? []) as Array<Record<string, unknown>>) {
      const cid = String(row.college_id ?? '');
      if (cid && !locByCollege.has(cid)) locByCollege.set(cid, row);
    }

    const coursesByCollege = groupByCollege(coursesRes.data as Array<Record<string, unknown>>);
    const feesByCollege = groupByCollege(feesRes.data as Array<Record<string, unknown>>);
    const admissionsByCollege = groupByCollege(admissionsRes.data as Array<Record<string, unknown>>);
    const placementsByCollege = groupByCollege(placementsRes.data as Array<Record<string, unknown>>);
    const rankingsByCollege = groupByCollege(rankingsRes.data as Array<Record<string, unknown>>);
    const facilitiesByCollege = groupByCollege(facilitiesRes.data as Array<Record<string, unknown>>);

    const detailById = new Map<string, CollegeDetail>();

    for (const college of collegeRows as Array<Record<string, unknown>>) {
      const cid = String(college.id);
      const location = normalizeLocation(locByCollege.get(cid) ?? null);
      const { courses, startingAnnualFee, highestAnnualFee, feeCurrency, generalFees } =
        mapCoursesAndFees(coursesByCollege.get(cid) ?? [], feesByCollege.get(cid) ?? []);

      const admissions: CollegeAdmissionSummary[] = (admissionsByCollege.get(cid) ?? []).map(
        (a) => ({
          id: String(a.id),
          academic_year: a.academic_year ? String(a.academic_year) : null,
          notification_title: a.notification_title ? String(a.notification_title) : null,
          admission_process: a.admission_process ? String(a.admission_process) : null,
          eligibility_criteria: a.eligibility_criteria ? String(a.eligibility_criteria) : null,
          entrance_exams: Array.isArray(a.entrance_exams)
            ? a.entrance_exams.map(String).filter(Boolean)
            : [],
          application_start_date: a.application_start_date ? String(a.application_start_date) : null,
          application_end_date: a.application_end_date ? String(a.application_end_date) : null,
          application_url: isValidHttpUrl(a.application_url ? String(a.application_url) : null)
            ? String(a.application_url)
            : null,
          counselling_details: a.counselling_details ? String(a.counselling_details) : null,
          required_documents: a.required_documents ? String(a.required_documents) : null,
        })
      );

      const placements = mapPlacements(placementsByCollege.get(cid) ?? []);
      const rankings = mapRankings(rankingsByCollege.get(cid) ?? []);
      const facilities: CollegeFacilitySummary[] = (facilitiesByCollege.get(cid) ?? []).map(
        (f) => ({
          id: String(f.id),
          name: String(f.name),
          is_available: Boolean(f.is_available),
          description: f.description ? String(f.description) : null,
        })
      );

      const rating = ratingMap.get(cid) ?? { average_rating: null, review_count: 0 };
      const firstAppUrl =
        admissions.map((a) => a.application_url).find((u) => isValidHttpUrl(u)) ?? null;

      detailById.set(cid, {
        id: cid,
        name: String(college.name ?? ''),
        slug: String(college.slug ?? ''),
        code: college.code ? String(college.code) : null,
        logo_url: resolveLocalCollegeLogo(college.logo_url),
        cover_image_url: resolveCampusCoverUrl(college.cover_image_url),
        college_type: college.college_type as CollegeType,
        category: college.category ? String(college.category) : null,
        established_year:
          college.established_year != null ? Number(college.established_year) : null,
        official_website: isValidHttpUrl(
          college.official_website ? String(college.official_website) : null
        )
          ? String(college.official_website)
          : null,
        contact_email: college.contact_email ? String(college.contact_email) : null,
        contact_phone: college.contact_phone ? String(college.contact_phone) : null,
        affiliated_university: college.affiliated_university
          ? String(college.affiliated_university)
          : null,
        accreditation: college.accreditation ? String(college.accreditation) : null,
        is_featured: Boolean(college.is_featured),
        featured_rank:
          college.featured_rank != null ? Number(college.featured_rank) : null,
        brochure_url: isValidHttpUrl(
          college.brochure_url ? String(college.brochure_url) : null
        )
          ? String(college.brochure_url)
          : null,
        short_description: college.short_description ? String(college.short_description) : null,
        full_description: college.full_description ? String(college.full_description) : null,
        about_college: college.about_college ? String(college.about_college) : null,
        key_highlights: college.key_highlights ? String(college.key_highlights) : null,
        mission: college.mission ? String(college.mission) : null,
        vision: college.vision ? String(college.vision) : null,
        location,
        courses,
        starting_annual_fee: startingAnnualFee,
        highest_annual_fee: highestAnnualFee,
        fee_currency: feeCurrency,
        general_fees: generalFees,
        latest_placement: placements[0] ?? null,
        latest_ranking: rankings[0] ?? null,
        rating,
        application_url: firstAppUrl,
        admissions,
        placements,
        rankings,
        facilities,
        gallery: [],
        reviews: [],
        faqs: [],
        medical_details: medicalByCollege.get(cid) ?? null,
        seo: null,
      });
    }

    return cleanIds
      .map((id) => detailById.get(id))
      .filter((item): item is CollegeDetail => Boolean(item));
  } catch {
    return [];
  }
}

/**
 * Lightweight list of published colleges for the comparison college picker.
 */
export async function getPublishedCollegePickerOptions(): Promise<CollegePickerOption[]> {
  if (!isSupabaseServerConfigured()) return [];

  try {
    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase
      .from('colleges')
      .select('id, name, slug, college_type, college_locations(city, state)')
      .eq('status', 'PUBLISHED')
      .is('deleted_at', null)
      .order('name', { ascending: true });

    if (error || !data) return [];

    return (data as Array<Record<string, unknown>>).map((row) => {
      const locRaw = Array.isArray(row.college_locations)
        ? row.college_locations[0]
        : row.college_locations;
      const loc = locRaw && typeof locRaw === 'object' ? (locRaw as Record<string, unknown>) : null;
      return {
        id: String(row.id),
        name: String(row.name ?? ''),
        slug: String(row.slug ?? ''),
        city: loc?.city ? String(loc.city) : null,
        state: loc?.state ? String(loc.state) : null,
        college_type: row.college_type as CollegeType,
      };
    });
  } catch {
    return [];
  }
}
