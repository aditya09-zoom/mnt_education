import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi('enquiries:read');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { searchParams } = req.nextUrl;
  const search = searchParams.get('search') || '';
  const leadStatus = searchParams.get('leadStatus') || '';
  const fromDate = searchParams.get('from') || '';
  const toDate = searchParams.get('to') || '';
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 20)));
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const supabase = await createServerSupabaseClient();
  const buildQuery = (withDeletedFilter: boolean) => {
    let q = supabase
      .from('enquiries')
      .select(
        `
      *,
      admin_profiles (id, full_name),
      enquiry_notes (id, note, created_at, admin_profiles(full_name)),
      enquiry_followups (id, scheduled_at, outcome, is_completed, created_at)
    `,
        { count: 'exact' }
      )
      .order('created_at', { ascending: false })
      .range(from, to);

    if (withDeletedFilter) q = q.is('deleted_at', null);
    if (search) {
      q = q.or(
        `student_name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`
      );
    }
    if (leadStatus) q = q.eq('lead_status', leadStatus);
    if (fromDate) q = q.gte('created_at', `${fromDate}T00:00:00.000Z`);
    if (toDate) q = q.lte('created_at', `${toDate}T23:59:59.999Z`);
    return q;
  };

  let { data, count, error: dbErr } = await buildQuery(true);
  if (dbErr && /deleted_at/i.test(dbErr.message)) {
    ({ data, count, error: dbErr } = await buildQuery(false));
  }
  if (dbErr) {
    return NextResponse.json({ success: false, error: dbErr.message }, { status: 500 });
  }

  const { data: counsellors } = await supabase
    .from('admin_profiles')
    .select('id, full_name, email')
    .eq('is_active', true)
    .order('full_name');

  return NextResponse.json({
    success: true,
    data: data ?? [],
    counsellors: counsellors ?? [],
    meta: { page, limit, total: count ?? 0, totalPages: Math.max(1, Math.ceil((count ?? 0) / limit)) },
  });
}
