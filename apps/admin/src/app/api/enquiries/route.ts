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
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 20)));
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const supabase = await createServerSupabaseClient();
  let query = supabase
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

  if (search) {
    query = query.or(
      `student_name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`
    );
  }
  if (leadStatus) query = query.eq('lead_status', leadStatus);

  const { data, count, error: dbErr } = await query;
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
    meta: { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) },
  });
}
