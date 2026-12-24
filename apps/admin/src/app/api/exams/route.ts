import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { findDuplicateByNameOrSlug, isUniqueViolationError } from '@/lib/validation/duplicates';
import { examSchema } from '@shared/schemas';

export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi('exams:read');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { searchParams } = req.nextUrl;
  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || '';
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 20)));
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from('exams')
    .select('*, exam_dates(*)', { count: 'exact' })
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (search) query = query.or(`name.ilike.%${search}%,category.ilike.%${search}%`);
  if (status) query = query.eq('status', status);

  const { data, count, error: dbErr } = await query;
  if (dbErr) {
    return NextResponse.json({ success: false, error: dbErr.message }, { status: 500 });
  }

  const { data: categories } = await supabase
    .from('exam_categories')
    .select('id, name, slug')
    .eq('is_active', true)
    .order('name');

  return NextResponse.json({
    success: true,
    data: data ?? [],
    categories: categories ?? [],
    meta: { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) },
  });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAdminApi('exams:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const body = await req.json();
  const parsed = examSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  const duplicateError = await findDuplicateByNameOrSlug(supabase, {
    table: 'exams',
    nameColumn: 'name',
    nameValue: parsed.data.name,
    slugValue: parsed.data.slug,
    label: 'Exam',
  });
  if (duplicateError) {
    return NextResponse.json({ success: false, error: duplicateError }, { status: 409 });
  }

  const { data: exam, error: insErr } = await supabase
    .from('exams')
    .insert({
      ...parsed.data,
      category_id: body.category_id || null,
      official_website: parsed.data.official_website || null,
      seo_title: body.seo_title || null,
      seo_description: body.seo_description || null,
      created_by: session.userId,
    })
    .select()
    .single();

  if (insErr || !exam) {
    if (isUniqueViolationError(insErr)) {
      return NextResponse.json(
        { success: false, error: `Data already present: Exam "${parsed.data.name}" already exists.` },
        { status: 409 }
      );
    }
    return NextResponse.json({ success: false, error: insErr?.message || 'Failed' }, { status: 400 });
  }

  if (Array.isArray(body.dates) && body.dates.length > 0) {
    await supabase.from('exam_dates').insert(
      body.dates.map((d: { title: string; event_type: string; event_date?: string }) => ({
        exam_id: exam.id,
        title: d.title,
        event_type: d.event_type,
        event_date: d.event_date || null,
      }))
    );
  }

  await logActivity({
    adminId: session.userId,
    action: 'created',
    module: 'exams',
    entityId: exam.id,
    entityLabel: exam.name,
  });

  return NextResponse.json({ success: true, data: exam }, { status: 201 });
}
