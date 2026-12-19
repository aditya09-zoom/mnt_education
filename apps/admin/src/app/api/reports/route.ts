import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi('reports:read');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const fromDate = req.nextUrl.searchParams.get('from');
  const toDate = req.nextUrl.searchParams.get('to');

  const supabase = await createServerSupabaseClient();

  let enquiriesQuery = supabase.from('enquiries').select('lead_status, created_at');
  let usersQuery = supabase.from('profiles').select('id, created_at');
  if (fromDate) {
    enquiriesQuery = enquiriesQuery.gte('created_at', fromDate);
    usersQuery = usersQuery.gte('created_at', fromDate);
  }
  if (toDate) {
    enquiriesQuery = enquiriesQuery.lte('created_at', `${toDate}T23:59:59Z`);
    usersQuery = usersQuery.lte('created_at', `${toDate}T23:59:59Z`);
  }

  const [collegesRes, examsRes, blogsRes, enquiriesRes, usersRes] = await Promise.all([
    supabase
      .from('colleges')
      .select('id, name, views_count, status')
      .is('deleted_at', null)
      .order('views_count', { ascending: false })
      .limit(10),
    supabase
      .from('exams')
      .select('id, name, views_count, status')
      .is('deleted_at', null)
      .order('views_count', { ascending: false })
      .limit(10),
    supabase
      .from('blogs')
      .select('id, title, views_count, status')
      .is('deleted_at', null)
      .order('views_count', { ascending: false })
      .limit(10),
    enquiriesQuery,
    usersQuery,
  ]);

  const enquiries = enquiriesRes.data ?? [];
  const statusCounts: Record<string, number> = {};
  for (const e of enquiries) {
    statusCounts[e.lead_status] = (statusCounts[e.lead_status] || 0) + 1;
  }

  return NextResponse.json({
    success: true,
    data: {
      topColleges: collegesRes.data ?? [],
      topExams: examsRes.data ?? [],
      topBlogs: blogsRes.data ?? [],
      enquiryStatusCounts: statusCounts,
      totalEnquiries: enquiries.length,
      totalRegistrations: usersRes.data?.length ?? 0,
    },
  });
}
