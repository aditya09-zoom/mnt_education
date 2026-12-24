import { createServerSupabaseClient, isSupabaseServerConfigured } from '@/lib/supabase/server';

export type DashboardDateRangeKey = 'all' | 'today' | '7d' | '30d' | 'year' | 'custom';

export interface DashboardFilterInput {
  range?: DashboardDateRangeKey;
  from?: string;
  to?: string;
}

export interface DashboardData {
  filter: {
    range: DashboardDateRangeKey;
    from: string | null;
    to: string | null;
    granularity: 'day' | 'month';
    hasPreviousPeriod: boolean;
  };
  stats: {
    totalColleges: number;
    publishedColleges: number;
    draftColleges: number;
    featuredColleges: number;
    engineeringColleges: number;
    medicalColleges: number;
    managementColleges: number;
    lawColleges: number;
    totalCourses: number;
    totalExams: number;
    registeredStudents: number;
    totalEnquiries: number;
    pendingEnquiries: number;
    publishedBlogs: number;
    pendingReviews: number;
    approvedReviews: number;
    totalScholarships: number;
  };
  periodDeltas: {
    colleges: number;
    students: number;
    enquiries: number;
  } | null;
  categoryBreakdown: Array<{ category: string; count: number; percentage: number }>;
  stateBreakdown: Array<{ state: string; count: number }>;
  growthSeries: Array<{
    label: string;
    colleges: number;
    students: number;
    enquiries: number;
  }>;
  collegeStatusBreakdown: Array<{ status: string; count: number }>;
  enquiryStatusBreakdown: Array<{ status: string; label: string; count: number }>;
  mostViewedColleges: Array<{ id: string; name: string; views_count: number }>;
  recentColleges: Array<{
    id: string;
    name: string;
    category: string | null;
    city: string | null;
    state: string | null;
    status: string;
    created_at: string;
    updated_at: string;
  }>;
  recentEnquiries: Array<{
    id: string;
    student_name: string;
    email: string;
    phone: string;
    interested_course_name: string | null;
    lead_status: string;
    created_at: string;
  }>;
  recentUsers: Array<{
    id: string;
    full_name: string | null;
    email: string;
    status: string;
    created_at: string;
  }>;
  recentBlogs: Array<{
    id: string;
    title: string;
    status: string;
    published_at: string | null;
    created_at: string;
  }>;
  recentActivities: Array<{
    id: string;
    action: string;
    module: string;
    entity_label: string | null;
    created_at: string;
  }>;
}

function resolveDateBounds(input?: DashboardFilterInput) {
  const range: DashboardDateRangeKey =
    input?.range && ['all', 'today', '7d', '30d', 'year', 'custom'].includes(input.range)
      ? input.range
      : 'all';

  const now = new Date();
  let start: Date | null = null;
  let end: Date | null = null;

  if (range === 'today') {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  } else if (range === '7d') {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0, 0);
    end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  } else if (range === '30d') {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29, 0, 0, 0, 0);
    end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  } else if (range === 'year') {
    start = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
    end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  } else if (range === 'custom' && input?.from && input?.to) {
    const f = new Date(`${input.from}T00:00:00`);
    const t = new Date(`${input.to}T23:59:59.999`);
    if (!Number.isNaN(f.getTime()) && !Number.isNaN(t.getTime()) && f <= t) {
      start = f;
      end = t;
    }
  }

  let prevStart: Date | null = null;
  let prevEnd: Date | null = null;
  if (start && end) {
    const spanMs = end.getTime() - start.getTime() + 1;
    prevEnd = new Date(start.getTime() - 1);
    prevStart = new Date(start.getTime() - spanMs);
  }

  const diffDays =
    start && end ? Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) : 180;
  const granularity: 'day' | 'month' = start && diffDays <= 45 ? 'day' : 'month';

  return {
    range,
    start,
    end,
    prevStart,
    prevEnd,
    granularity,
    fromStr: start ? start.toISOString().slice(0, 10) : null,
    toStr: end ? end.toISOString().slice(0, 10) : null,
  };
}

function buildGrowthSeries(
  colleges: Array<{ created_at: string }>,
  students: Array<{ created_at: string }>,
  enquiries: Array<{ created_at: string }>,
  start: Date | null,
  end: Date | null,
  granularity: 'day' | 'month'
) {
  const buckets = new Map<
    string,
    { label: string; colleges: number; students: number; enquiries: number }
  >();

  if (granularity === 'day' && start && end) {
    const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    const last = new Date(end.getFullYear(), end.getMonth(), end.getDate());
    while (cur <= last) {
      const key = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(cur.getDate()).padStart(2, '0')}`;
      const label = cur.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      buckets.set(key, { label, colleges: 0, students: 0, enquiries: 0 });
      cur.setDate(cur.getDate() + 1);
    }
  } else {
    const anchorEnd = end ?? new Date();
    const anchorStart =
      start ??
      new Date(anchorEnd.getFullYear(), anchorEnd.getMonth() - 5, 1, 0, 0, 0, 0);
    const cur = new Date(anchorStart.getFullYear(), anchorStart.getMonth(), 1);
    const endMonth = new Date(anchorEnd.getFullYear(), anchorEnd.getMonth(), 1);
    while (cur <= endMonth) {
      const key = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}`;
      const label = cur.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      buckets.set(key, { label, colleges: 0, students: 0, enquiries: 0 });
      cur.setMonth(cur.getMonth() + 1);
    }
  }

  const keyFor = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    if (granularity === 'day') {
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  };

  for (const r of colleges) {
    const b = buckets.get(keyFor(r.created_at));
    if (b) b.colleges += 1;
  }
  for (const r of students) {
    const b = buckets.get(keyFor(r.created_at));
    if (b) b.students += 1;
  }
  for (const r of enquiries) {
    const b = buckets.get(keyFor(r.created_at));
    if (b) b.enquiries += 1;
  }

  return [...buckets.values()];
}

function classifyPrimaryCategory(
  rawCategory: string | null,
  courseStreams: string[]
): 'Engineering' | 'Medical' | 'Management' | 'Law' | 'Other' {
  const cat = String(rawCategory || '').toLowerCase();
  const streamText = courseStreams.join(' ').toLowerCase();

  if (cat.includes('medical') || /\bmedical\b/.test(streamText)) return 'Medical';
  if (cat.includes('management') || /\bmanagement\b/.test(streamText)) return 'Management';
  if (cat === 'law' || cat.includes('law') || /\blaw\b/.test(streamText)) return 'Law';
  if (
    cat.includes('engineering') ||
    cat.includes('computer science') ||
    /\bengineering\b/.test(streamText)
  ) {
    return 'Engineering';
  }
  return 'Other';
}

export async function getDashboardData(
  filterInput?: DashboardFilterInput
): Promise<DashboardData> {
  const bounds = resolveDateBounds(filterInput);

  if (!isSupabaseServerConfigured()) {
    return {
      filter: {
        range: bounds.range,
        from: bounds.fromStr,
        to: bounds.toStr,
        granularity: bounds.granularity,
        hasPreviousPeriod: Boolean(bounds.prevStart && bounds.prevEnd),
      },
      stats: {
        totalColleges: 0,
        publishedColleges: 0,
        draftColleges: 0,
        featuredColleges: 0,
        engineeringColleges: 0,
        medicalColleges: 0,
        managementColleges: 0,
        lawColleges: 0,
        totalCourses: 0,
        totalExams: 0,
        registeredStudents: 0,
        totalEnquiries: 0,
        pendingEnquiries: 0,
        publishedBlogs: 0,
        pendingReviews: 0,
        approvedReviews: 0,
        totalScholarships: 0,
      },
      periodDeltas: null,
      categoryBreakdown: [],
      stateBreakdown: [],
      growthSeries: buildGrowthSeries([], [], [], bounds.start, bounds.end, bounds.granularity),
      collegeStatusBreakdown: [],
      enquiryStatusBreakdown: [],
      mostViewedColleges: [],
      recentColleges: [],
      recentEnquiries: [],
      recentUsers: [],
      recentBlogs: [],
      recentActivities: [],
    };
  }

  const supabase = await createServerSupabaseClient();

  const applyRange = <T extends { gte: (col: string, val: string) => T; lte: (col: string, val: string) => T }>(
    q: T,
    col = 'created_at'
  ): T => {
    let next = q;
    if (bounds.start) next = next.gte(col, bounds.start.toISOString());
    if (bounds.end) next = next.lte(col, bounds.end.toISOString());
    return next;
  };

  // Growth time window defaults to last 6 months when range === 'all'
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);
  const growthFromIso = (bounds.start ?? sixMonthsAgo).toISOString();

  const [
    collegesRowsRes,
    coursesCountRes,
    examsCountRes,
    studentsRowsRes,
    enquiriesRowsRes,
    publishedBlogsRes,
    pendingReviewsRes,
    approvedReviewsRes,
    totalScholarshipsRes,
    mostViewedRes,
    recentCollegesRes,
    recentEnquiriesRes,
    recentUsersRes,
    recentBlogsRes,
    recentActivitiesRes,
    prevCollegesRes,
    prevStudentsRes,
    prevEnquiriesRes,
  ] = await Promise.all([
    applyRange(
      supabase
        .from('colleges')
        .select(
          `
          id, status, category, is_featured, created_at,
          college_locations (state, city),
          college_courses (courses (stream, status, deleted_at))
        `
        )
        .is('deleted_at', null)
    ),
    applyRange(supabase.from('courses').select('id', { count: 'exact', head: true }).is('deleted_at', null)),
    applyRange(supabase.from('exams').select('id', { count: 'exact', head: true }).is('deleted_at', null)),
    applyRange(supabase.from('profiles').select('id, created_at')),
    applyRange(supabase.from('enquiries').select('id, lead_status, created_at')),
    applyRange(
      supabase
        .from('blogs')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'PUBLISHED')
        .is('deleted_at', null)
    ),
    supabase.from('college_reviews').select('id', { count: 'exact', head: true }).eq('status', 'PENDING'),
    supabase.from('college_reviews').select('id', { count: 'exact', head: true }).eq('status', 'APPROVED'),
    supabase.from('college_scholarships').select('id', { count: 'exact', head: true }),
    supabase
      .from('colleges')
      .select('id, name, views_count')
      .is('deleted_at', null)
      .gt('views_count', 0)
      .order('views_count', { ascending: false })
      .limit(5),
    supabase
      .from('colleges')
      .select('id, name, category, status, created_at, updated_at, college_locations(city, state)')
      .is('deleted_at', null)
      .order('updated_at', { ascending: false })
      .limit(6),
    supabase
      .from('enquiries')
      .select('id, student_name, email, phone, interested_course_name, lead_status, created_at')
      .order('created_at', { ascending: false })
      .limit(6),
    supabase
      .from('profiles')
      .select('id, full_name, email, status, created_at')
      .order('created_at', { ascending: false })
      .limit(6),
    supabase
      .from('blogs')
      .select('id, title, status, published_at, created_at')
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('activity_logs')
      .select('id, action, module, entity_label, created_at')
      .order('created_at', { ascending: false })
      .limit(6),
    bounds.prevStart && bounds.prevEnd
      ? supabase
          .from('colleges')
          .select('id', { count: 'exact', head: true })
          .is('deleted_at', null)
          .gte('created_at', bounds.prevStart.toISOString())
          .lte('created_at', bounds.prevEnd.toISOString())
      : Promise.resolve({ count: null }),
    bounds.prevStart && bounds.prevEnd
      ? supabase
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .gte('created_at', bounds.prevStart.toISOString())
          .lte('created_at', bounds.prevEnd.toISOString())
      : Promise.resolve({ count: null }),
    bounds.prevStart && bounds.prevEnd
      ? supabase
          .from('enquiries')
          .select('id', { count: 'exact', head: true })
          .gte('created_at', bounds.prevStart.toISOString())
          .lte('created_at', bounds.prevEnd.toISOString())
      : Promise.resolve({ count: null }),
  ]);

  const collegeRows = (collegesRowsRes.data ?? []) as Array<{
    id: string;
    status: string;
    category: string | null;
    is_featured: boolean;
    created_at: string;
    college_locations?: Array<{ state: string; city: string }> | { state: string; city: string } | null;
    college_courses?: Array<{
      courses?: { stream: string; status: string; deleted_at: string | null } | Array<{ stream: string; status: string; deleted_at: string | null }> | null;
    }>;
  }>;

  let publishedColleges = 0;
  let draftColleges = 0;
  let scheduledColleges = 0;
  let archivedColleges = 0;
  let featuredColleges = 0;

  let engineeringColleges = 0;
  let medicalColleges = 0;
  let managementColleges = 0;
  let lawColleges = 0;

  const primaryCatCounts = new Map<string, number>([
    ['Engineering', 0],
    ['Medical', 0],
    ['Management', 0],
    ['Law', 0],
    ['Other', 0],
  ]);
  const stateCounts = new Map<string, number>();

  for (const row of collegeRows) {
    if (row.status === 'PUBLISHED') publishedColleges += 1;
    else if (row.status === 'DRAFT') draftColleges += 1;
    else if (row.status === 'SCHEDULED') scheduledColleges += 1;
    else if (row.status === 'ARCHIVED') archivedColleges += 1;
    if (row.is_featured) featuredColleges += 1;

    const loc = Array.isArray(row.college_locations)
      ? row.college_locations[0]
      : row.college_locations;
    if (loc?.state) {
      stateCounts.set(loc.state, (stateCounts.get(loc.state) ?? 0) + 1);
    }

    const streams: string[] = [];
    for (const cc of row.college_courses ?? []) {
      const cObj = Array.isArray(cc.courses) ? cc.courses[0] : cc.courses;
      if (cObj && cObj.deleted_at == null && cObj.stream) {
        streams.push(cObj.stream);
      }
    }
    const catLower = String(row.category || '').toLowerCase();
    const streamJoined = streams.join(' ').toLowerCase();

    if (catLower.includes('engineering') || /\bengineering\b/.test(streamJoined)) {
      engineeringColleges += 1;
    }
    if (catLower.includes('medical') || /\bmedical\b/.test(streamJoined)) {
      medicalColleges += 1;
    }
    if (catLower.includes('management') || /\bmanagement\b/.test(streamJoined)) {
      managementColleges += 1;
    }
    if (catLower.includes('law') || /\blaw\b/.test(streamJoined)) {
      lawColleges += 1;
    }

    const primary = classifyPrimaryCategory(row.category, streams);
    primaryCatCounts.set(primary, (primaryCatCounts.get(primary) ?? 0) + 1);
  }

  const totalColleges = collegeRows.length;
  const categoryBreakdown = [...primaryCatCounts.entries()]
    .filter(([, count]) => count > 0)
    .map(([category, count]) => ({
      category,
      count,
      percentage: totalColleges > 0 ? Math.round((count / totalColleges) * 1000) / 10 : 0,
    }));

  const sortedStates = [...stateCounts.entries()].sort((a, b) => b[1] - a[1]);
  const topStates = sortedStates.slice(0, 11).map(([state, count]) => ({ state, count }));
  if (sortedStates.length > 11) {
    const otherTotal = sortedStates.slice(11).reduce((sum, [, c]) => sum + c, 0);
    topStates.push({ state: 'Other States', count: otherTotal });
  }

  const studentRows = (studentsRowsRes.data ?? []) as Array<{ id: string; created_at: string }>;
  const enquiryRows = (enquiriesRowsRes.data ?? []) as Array<{
    id: string;
    lead_status: string;
    created_at: string;
  }>;

  const enquiryMap = new Map<string, number>([
    ['NEW', 0],
    ['CONTACTED', 0],
    ['FOLLOW_UP_REQUIRED', 0],
    ['CONVERTED', 0],
    ['CLOSED', 0],
  ]);
  for (const e of enquiryRows) {
    enquiryMap.set(e.lead_status, (enquiryMap.get(e.lead_status) ?? 0) + 1);
  }
  const pendingEnquiries =
    (enquiryMap.get('NEW') ?? 0) + (enquiryMap.get('FOLLOW_UP_REQUIRED') ?? 0);

  const growthColleges = collegeRows.filter((r) => r.created_at >= growthFromIso);
  const growthStudents = studentRows.filter((r) => r.created_at >= growthFromIso);
  const growthEnquiries = enquiryRows.filter((r) => r.created_at >= growthFromIso);

  const hasPrev = Boolean(bounds.prevStart && bounds.prevEnd);
  const periodDeltas =
    hasPrev && prevCollegesRes.count != null
      ? {
          colleges: totalColleges - (prevCollegesRes.count ?? 0),
          students: studentRows.length - (prevStudentsRes.count ?? 0),
          enquiries: enquiryRows.length - (prevEnquiriesRes.count ?? 0),
        }
      : null;

  return {
    filter: {
      range: bounds.range,
      from: bounds.fromStr,
      to: bounds.toStr,
      granularity: bounds.granularity,
      hasPreviousPeriod: hasPrev,
    },
    stats: {
      totalColleges,
      publishedColleges,
      draftColleges,
      featuredColleges,
      engineeringColleges,
      medicalColleges,
      managementColleges,
      lawColleges,
      totalCourses: coursesCountRes.count ?? 0,
      totalExams: examsCountRes.count ?? 0,
      registeredStudents: studentRows.length,
      totalEnquiries: enquiryRows.length,
      pendingEnquiries,
      publishedBlogs: publishedBlogsRes.count ?? 0,
      pendingReviews: pendingReviewsRes.count ?? 0,
      approvedReviews: approvedReviewsRes.count ?? 0,
      totalScholarships: totalScholarshipsRes.count ?? 0,
    },
    periodDeltas,
    categoryBreakdown,
    stateBreakdown: topStates,
    growthSeries: buildGrowthSeries(
      growthColleges,
      growthStudents,
      growthEnquiries,
      bounds.start,
      bounds.end,
      bounds.granularity
    ),
    collegeStatusBreakdown: [
      { status: 'Published', count: publishedColleges },
      { status: 'Draft', count: draftColleges },
      { status: 'Scheduled', count: scheduledColleges },
      { status: 'Archived', count: archivedColleges },
    ].filter((s) => s.count > 0),
    enquiryStatusBreakdown: [
      { status: 'NEW', label: 'Pending / New', count: enquiryMap.get('NEW') ?? 0 },
      { status: 'CONTACTED', label: 'Contacted', count: enquiryMap.get('CONTACTED') ?? 0 },
      {
        status: 'FOLLOW_UP_REQUIRED',
        label: 'Follow-Up',
        count: enquiryMap.get('FOLLOW_UP_REQUIRED') ?? 0,
      },
      { status: 'CONVERTED', label: 'Completed', count: enquiryMap.get('CONVERTED') ?? 0 },
      { status: 'CLOSED', label: 'Closed', count: enquiryMap.get('CLOSED') ?? 0 },
    ],
    mostViewedColleges: (mostViewedRes.data ?? []) as Array<{
      id: string;
      name: string;
      views_count: number;
    }>,
    recentColleges: ((recentCollegesRes.data ?? []) as Array<Record<string, unknown>>).map((c) => {
      const loc = Array.isArray(c.college_locations)
        ? (c.college_locations[0] as Record<string, unknown> | undefined)
        : (c.college_locations as Record<string, unknown> | null);
      return {
        id: String(c.id),
        name: String(c.name),
        category: c.category ? String(c.category) : null,
        city: loc?.city ? String(loc.city) : null,
        state: loc?.state ? String(loc.state) : null,
        status: String(c.status),
        created_at: String(c.created_at),
        updated_at: String(c.updated_at || c.created_at),
      };
    }),
    recentEnquiries: (recentEnquiriesRes.data ?? []) as DashboardData['recentEnquiries'],
    recentUsers: (recentUsersRes.data ?? []) as DashboardData['recentUsers'],
    recentBlogs: (recentBlogsRes.data ?? []) as DashboardData['recentBlogs'],
    recentActivities: (recentActivitiesRes.data ?? []) as DashboardData['recentActivities'],
  };
}
