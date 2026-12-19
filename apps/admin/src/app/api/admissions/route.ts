import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi('admissions:read');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const status = req.nextUrl.searchParams.get('status') || '';
  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from('college_admissions')
    .select('*, colleges(id, name)')
    .order('updated_at', { ascending: false });

  if (status) query = query.eq('status', status);

  const { data, error: dbErr } = await query;
  if (dbErr) {
    return NextResponse.json({ success: false, error: dbErr.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, data: data ?? [] });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAdminApi('admissions:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const body = await req.json();
  if (!body.college_id) {
    return NextResponse.json({ success: false, error: 'College is required' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error: insErr } = await supabase
    .from('college_admissions')
    .insert({
      college_id: body.college_id,
      academic_year: body.academic_year || '2026-27',
      notification_title: body.notification_title || null,
      admission_process: body.admission_process || null,
      eligibility_criteria: body.eligibility_criteria || null,
      entrance_exams: Array.isArray(body.entrance_exams) ? body.entrance_exams : [],
      application_start_date: body.application_start_date || null,
      application_end_date: body.application_end_date || null,
      application_url: body.application_url || null,
      counselling_details: body.counselling_details || null,
      status: body.status || 'DRAFT',
    })
    .select('*, colleges(id, name)')
    .single();

  if (insErr) {
    return NextResponse.json({ success: false, error: insErr.message }, { status: 400 });
  }

  await logActivity({
    adminId: session.userId,
    action: 'created',
    module: 'admissions',
    entityId: data.id,
    entityLabel: body.notification_title || 'Admission cycle',
  });

  return NextResponse.json({ success: true, data }, { status: 201 });
}
