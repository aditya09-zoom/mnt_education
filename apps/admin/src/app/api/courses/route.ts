import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { findDuplicateByNameOrSlug, isUniqueViolationError } from '@/lib/validation/duplicates';
import { courseSchema } from '@shared/schemas';

export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi('courses:read');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { searchParams } = req.nextUrl;
  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || '';
  const level = searchParams.get('level') || '';
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 20)));
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from('courses')
    .select('*, course_categories(id, name)', { count: 'exact' })
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (search) query = query.or(`name.ilike.%${search}%,degree.ilike.%${search}%,stream.ilike.%${search}%`);
  if (status) query = query.eq('status', status);
  if (level) query = query.eq('level', level);

  const { data, count, error: dbErr } = await query;
  if (dbErr) {
    return NextResponse.json({ success: false, error: dbErr.message }, { status: 500 });
  }

  const { data: categories } = await supabase.from('course_categories').select('*').order('name');

  return NextResponse.json({
    success: true,
    data: data ?? [],
    categories: categories ?? [],
    meta: { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) },
  });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAdminApi('courses:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const body = await req.json();
  const parsed = courseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  const duplicateError = await findDuplicateByNameOrSlug(supabase, {
    table: 'courses',
    nameColumn: 'name',
    nameValue: parsed.data.name,
    slugValue: parsed.data.slug,
    label: 'Course',
  });
  if (duplicateError) {
    return NextResponse.json({ success: false, error: duplicateError }, { status: 409 });
  }

  const { data, error: insErr } = await supabase
    .from('courses')
    .insert({
      ...parsed.data,
      entrance_exams: Array.isArray(body.entrance_exams) ? body.entrance_exams : [],
      seo_title: body.seo_title || null,
      seo_description: body.seo_description || null,
      created_by: session.userId,
    })
    .select()
    .single();

  if (insErr) {
    if (isUniqueViolationError(insErr)) {
      return NextResponse.json(
        { success: false, error: `Data already present: Course "${parsed.data.name}" already exists.` },
        { status: 409 }
      );
    }
    return NextResponse.json({ success: false, error: insErr.message }, { status: 400 });
  }

  await logActivity({
    adminId: session.userId,
    action: 'created',
    module: 'courses',
    entityId: data.id,
    entityLabel: data.name,
  });

  return NextResponse.json({ success: true, data }, { status: 201 });
}
