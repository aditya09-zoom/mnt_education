import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi('admissions:read');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const status = req.nextUrl.searchParams.get('status') || '';
  const search = req.nextUrl.searchParams.get('search') || '';
  const page = Math.max(1, Number(req.nextUrl.searchParams.get('page') || 1));
  const limit = Math.min(100, Math.max(1, Number(req.nextUrl.searchParams.get('limit') || 20)));
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const supabase = await createServerSupabaseClient();
  const buildQuery = (withDeletedFilter: boolean) => {
    let q = supabase
      .from('college_admissions')
      .select('*, colleges(id, name)', { count: 'exact' })
      .order('updated_at', { ascending: false })
      .range(from, to);
    if (withDeletedFilter) q = q.is('deleted_at', null);
    if (status) q = q.eq('status', status);
    if (search) q = q.or(`notification_title.ilike.%${search}%,academic_year.ilike.%${search}%`);
    return q;
  };

  let { data, count, error: dbErr } = await buildQuery(true);
  if (dbErr && /deleted_at/i.test(dbErr.message)) {
    ({ data, count, error: dbErr } = await buildQuery(false));
  }
  if (dbErr) {
    return NextResponse.json({ success: false, error: dbErr.message }, { status: 500 });
  }

  const total = count ?? 0;
  return NextResponse.json({
    success: true,
    data: data ?? [],
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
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
  const academicYear = String(body.academic_year || '2026-27').trim();
  const notificationTitle = body.notification_title ? String(body.notification_title).trim() : null;

  let dupQuery = supabase
    .from('college_admissions')
    .select('id')
    .eq('college_id', body.college_id)
    .eq('academic_year', academicYear)
    .limit(1);
  if (notificationTitle) {
    dupQuery = dupQuery.ilike('notification_title', notificationTitle);
  } else {
    dupQuery = dupQuery.is('notification_title', null);
  }
  const { data: existingAdm } = await dupQuery;
  if (existingAdm && existingAdm.length > 0) {
    return NextResponse.json(
      {
        success: false,
        error: `Data already present: Admission cycle "${notificationTitle || academicYear}" already exists for this college.`,
      },
      { status: 409 }
    );
  }

  const { data, error: insErr } = await supabase
    .from('college_admissions')
    .insert({
      college_id: body.college_id,
      academic_year: academicYear,
      notification_title: notificationTitle,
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
