import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi('predictors:read');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const year = req.nextUrl.searchParams.get('year');
  const category = req.nextUrl.searchParams.get('category');
  const page = Math.max(1, Number(req.nextUrl.searchParams.get('page') || 1));
  const limit = Math.min(100, Math.max(1, Number(req.nextUrl.searchParams.get('limit') || 20)));
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const supabase = await createServerSupabaseClient();
  const buildQuery = (withDeletedFilter: boolean) => {
    let q = supabase
      .from('cutoff_data')
      .select('*, colleges(id, name), courses(id, name), exams(id, name)', { count: 'exact' })
      .order('academic_year', { ascending: false })
      .order('round_number', { ascending: true })
      .range(from, to);
    if (withDeletedFilter) q = q.is('deleted_at', null);
    if (year) q = q.eq('academic_year', Number(year));
    if (category) q = q.eq('category_name', category);
    return q;
  };

  let { data, count, error: dbErr } = await buildQuery(true);
  if (dbErr && /deleted_at/i.test(dbErr.message)) {
    ({ data, count, error: dbErr } = await buildQuery(false));
  }
  if (dbErr) {
    return NextResponse.json({ success: false, error: dbErr.message }, { status: 500 });
  }

  const { data: predictorCategories } = await supabase
    .from('predictor_categories')
    .select('*')
    .order('name');

  const total = count ?? 0;
  return NextResponse.json({
    success: true,
    data: data ?? [],
    categories: predictorCategories ?? [],
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAdminApi('predictors:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const body = await req.json();
  if (!body.college_id || !body.academic_year || !body.category_name) {
    return NextResponse.json(
      { success: false, error: 'College, academic year, and category are required' },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  let cutoffDupQuery = supabase
    .from('cutoff_data')
    .select('id')
    .eq('college_id', body.college_id)
    .eq('academic_year', Number(body.academic_year))
    .eq('round_number', Number(body.round_number || 1))
    .ilike('category_name', String(body.category_name).trim())
    .ilike('domicile', String(body.domicile || 'All India').trim())
    .limit(1);
  cutoffDupQuery = body.course_id
    ? cutoffDupQuery.eq('course_id', body.course_id)
    : cutoffDupQuery.is('course_id', null);
  cutoffDupQuery = body.exam_id
    ? cutoffDupQuery.eq('exam_id', body.exam_id)
    : cutoffDupQuery.is('exam_id', null);
  const { data: existingCutoff } = await cutoffDupQuery;
  if (existingCutoff && existingCutoff.length > 0) {
    return NextResponse.json(
      {
        success: false,
        error: 'Data already present: Cutoff record for this college, course, exam, year, round, and category already exists.',
      },
      { status: 409 }
    );
  }

  const { data, error: insErr } = await supabase
    .from('cutoff_data')
    .insert({
      college_id: body.college_id,
      course_id: body.course_id || null,
      exam_id: body.exam_id || null,
      academic_year: Number(body.academic_year),
      round_number: Number(body.round_number || 1),
      category_name: body.category_name,
      domicile: body.domicile || 'All India',
      opening_rank: Number(body.opening_rank),
      closing_rank: Number(body.closing_rank),
      source_url: body.source_url || null,
      is_verified: Boolean(body.is_verified),
    })
    .select('*, colleges(id, name), courses(id, name), exams(id, name)')
    .single();

  if (insErr) {
    return NextResponse.json({ success: false, error: insErr.message }, { status: 400 });
  }

  await logActivity({
    adminId: session.userId,
    action: 'created',
    module: 'predictors',
    entityId: data.id,
    entityLabel: `${body.category_name} ${body.academic_year} Cutoff`,
  });

  return NextResponse.json({ success: true, data }, { status: 201 });
}
