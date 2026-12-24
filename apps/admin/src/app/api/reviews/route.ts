import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi(['reviews:read', 'colleges:read']);
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { searchParams } = req.nextUrl;
  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || '';
  const collegeId = searchParams.get('collegeId') || '';
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 20)));
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const supabase = await createServerSupabaseClient();
  const buildQuery = (withDeletedFilter: boolean) => {
    let q = supabase
      .from('college_reviews')
      .select(
        '*, colleges(id, name), profiles(id, full_name, email), courses(id, name)',
        { count: 'exact' }
      )
      .order('created_at', { ascending: false })
      .range(from, to);

    if (withDeletedFilter) q = q.is('deleted_at', null);
    if (status) q = q.eq('status', status);
    if (collegeId) q = q.eq('college_id', collegeId);
    if (search) {
      q = q.or(
        `review_title.ilike.%${search}%,review_content.ilike.%${search}%,academic_year.ilike.%${search}%`
      );
    }
    return q;
  };

  let { data, count, error: dbErr } = await buildQuery(true);
  if (dbErr && /deleted_at/i.test(dbErr.message)) {
    ({ data, count, error: dbErr } = await buildQuery(false));
  }
  if (dbErr) {
    return NextResponse.json({ success: false, error: dbErr.message }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    data: data ?? [],
    meta: {
      page,
      limit,
      total: count ?? 0,
      totalPages: Math.max(1, Math.ceil((count ?? 0) / limit)),
    },
  });
}
