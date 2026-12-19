import { createServerSupabaseClient, isSupabaseServerConfigured } from '@/lib/supabase/server';

export interface DashboardData {
  stats: {
    totalColleges: number;
    publishedColleges: number;
    draftColleges: number;
    featuredColleges: number;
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
  monthlyEnquiries: Array<{ month: string; count: number }>;
  monthlyRegistrations: Array<{ month: string; count: number }>;
  collegeStatusBreakdown: Array<{ status: string; count: number }>;
  mostViewedColleges: Array<{ id: string; name: string; views_count: number }>;
  recentColleges: Array<{
    id: string;
    name: string;
    status: string;
    created_at: string;
  }>;
  recentEnquiries: Array<{
    id: string;
    student_name: string;
    interested_course_name: string | null;
    lead_status: string;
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

function groupByLastSixMonths(rows: Array<{ created_at: string }>) {
  const months: Array<{ key: string; label: string; count: number }> = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
    months.push({ key, label, count: 0 });
  }

  for (const row of rows) {
    const d = new Date(row.created_at);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const bucket = months.find((m) => m.key === key);
    if (bucket) bucket.count += 1;
  }

  return months.map((m) => ({ month: m.label, count: m.count }));
}

export async function getDashboardData(): Promise<DashboardData> {
  if (!isSupabaseServerConfigured()) {
    return {
      stats: {
        totalColleges: 0,
        publishedColleges: 0,
        draftColleges: 0,
        featuredColleges: 0,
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
      monthlyEnquiries: groupByLastSixMonths([]),
      monthlyRegistrations: groupByLastSixMonths([]),
      collegeStatusBreakdown: [
        { status: 'Published', count: 0 },
        { status: 'Draft', count: 0 },
        { status: 'Scheduled', count: 0 },
        { status: 'Archived', count: 0 },
      ],
      mostViewedColleges: [],
      recentColleges: [],
      recentEnquiries: [],
      recentBlogs: [],
      recentActivities: [],
    };
  }

  const supabase = await createServerSupabaseClient();
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [
    totalCollegesRes,
    publishedCollegesRes,
    draftCollegesRes,
    featuredCollegesRes,
    scheduledCollegesRes,
    archivedCollegesRes,
    totalCoursesRes,
    totalExamsRes,
    studentsCountRes,
    totalEnquiriesRes,
    pendingEnquiriesRes,
    publishedBlogsRes,
    pendingReviewsRes,
    approvedReviewsRes,
    totalScholarshipsRes,
    enquiriesDatesRes,
    studentsDatesRes,
    mostViewedRes,
    recentCollegesRes,
    recentEnquiriesRes,
    recentBlogsRes,
    recentActivitiesRes,
  ] = await Promise.all([
    supabase.from('colleges').select('id', { count: 'exact', head: true }).is('deleted_at', null),
    supabase.from('colleges').select('id', { count: 'exact', head: true }).eq('status', 'PUBLISHED').is('deleted_at', null),
    supabase.from('colleges').select('id', { count: 'exact', head: true }).eq('status', 'DRAFT').is('deleted_at', null),
    supabase.from('colleges').select('id', { count: 'exact', head: true }).eq('is_featured', true).is('deleted_at', null),
    supabase.from('colleges').select('id', { count: 'exact', head: true }).eq('status', 'SCHEDULED').is('deleted_at', null),
    supabase.from('colleges').select('id', { count: 'exact', head: true }).eq('status', 'ARCHIVED').is('deleted_at', null),
    supabase.from('courses').select('id', { count: 'exact', head: true }).is('deleted_at', null),
    supabase.from('exams').select('id', { count: 'exact', head: true }).is('deleted_at', null),
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('enquiries').select('id', { count: 'exact', head: true }),
    supabase.from('enquiries').select('id', { count: 'exact', head: true }).in('lead_status', ['NEW', 'FOLLOW_UP_REQUIRED']),
    supabase.from('blogs').select('id', { count: 'exact', head: true }).eq('status', 'PUBLISHED').is('deleted_at', null),
    supabase.from('college_reviews').select('id', { count: 'exact', head: true }).eq('status', 'PENDING'),
    supabase.from('college_reviews').select('id', { count: 'exact', head: true }).eq('status', 'APPROVED'),
    supabase.from('college_scholarships').select('id', { count: 'exact', head: true }),
    supabase.from('enquiries').select('created_at').gte('created_at', sixMonthsAgo.toISOString()),
    supabase.from('profiles').select('created_at').gte('created_at', sixMonthsAgo.toISOString()),
    supabase.from('colleges').select('id, name, views_count').is('deleted_at', null).gt('views_count', 0).order('views_count', { ascending: false }).limit(5),
    supabase.from('colleges').select('id, name, status, created_at').is('deleted_at', null).order('created_at', { ascending: false }).limit(5),
    supabase.from('enquiries').select('id, student_name, interested_course_name, lead_status, created_at').order('created_at', { ascending: false }).limit(5),
    supabase.from('blogs').select('id, title, status, published_at, created_at').is('deleted_at', null).eq('status', 'PUBLISHED').order('created_at', { ascending: false }).limit(5),
    supabase.from('activity_logs').select('id, action, module, entity_label, created_at').order('created_at', { ascending: false }).limit(6),
  ]);

  return {
    stats: {
      totalColleges: totalCollegesRes.count ?? 0,
      publishedColleges: publishedCollegesRes.count ?? 0,
      draftColleges: draftCollegesRes.count ?? 0,
      featuredColleges: featuredCollegesRes.count ?? 0,
      totalCourses: totalCoursesRes.count ?? 0,
      totalExams: totalExamsRes.count ?? 0,
      registeredStudents: studentsCountRes.count ?? 0,
      totalEnquiries: totalEnquiriesRes.count ?? 0,
      pendingEnquiries: pendingEnquiriesRes.count ?? 0,
      publishedBlogs: publishedBlogsRes.count ?? 0,
      pendingReviews: pendingReviewsRes.count ?? 0,
      approvedReviews: approvedReviewsRes.count ?? 0,
      totalScholarships: totalScholarshipsRes.count ?? 0,
    },
    monthlyEnquiries: groupByLastSixMonths(enquiriesDatesRes.data ?? []),
    monthlyRegistrations: groupByLastSixMonths(studentsDatesRes.data ?? []),
    collegeStatusBreakdown: [
      { status: 'Published', count: publishedCollegesRes.count ?? 0 },
      { status: 'Draft', count: draftCollegesRes.count ?? 0 },
      { status: 'Scheduled', count: scheduledCollegesRes.count ?? 0 },
      { status: 'Archived', count: archivedCollegesRes.count ?? 0 },
    ],
    mostViewedColleges: mostViewedRes.data ?? [],
    recentColleges: recentCollegesRes.data ?? [],
    recentEnquiries: recentEnquiriesRes.data ?? [],
    recentBlogs: recentBlogsRes.data ?? [],
    recentActivities: recentActivitiesRes.data ?? [],
  };
}
