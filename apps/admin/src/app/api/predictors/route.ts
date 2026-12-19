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

  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from('cutoff_data')
    .select('*, colleges(id, name), courses(id, name), exams(id, name)')
    .order('academic_year', { ascending: false })
    .order('round_number', { ascending: true });

  if (year) query = query.eq('academic_year', Number(year));
  if (category) query = query.eq('category_name', category);

  const { data, error: dbErr } = await query;
  if (dbErr) {
    return NextResponse.json({ success: false, error: dbErr.message }, { status: 500 });
  }

  const { data: predictorCategories } = await supabase
    .from('predictor_categories')
    .select('*')
    .order('name');

  return NextResponse.json({
    success: true,
    data: data ?? [],
    categories: predictorCategories ?? [],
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
