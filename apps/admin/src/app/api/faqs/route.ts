import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi('faqs:read');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const search = req.nextUrl.searchParams.get('search') || '';
  const category = req.nextUrl.searchParams.get('category') || '';
  const page = Math.max(1, Number(req.nextUrl.searchParams.get('page') || 1));
  const limit = Math.min(100, Math.max(1, Number(req.nextUrl.searchParams.get('limit') || 20)));
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const supabase = await createServerSupabaseClient();
  const buildQuery = (withDeletedFilter: boolean) => {
    let q = supabase
      .from('faqs')
      .select('*, colleges(id, name), courses(id, name), exams(id, name)', { count: 'exact' })
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false })
      .range(from, to);
    if (withDeletedFilter) q = q.is('deleted_at', null);
    if (search) q = q.or(`question.ilike.%${search}%,answer.ilike.%${search}%`);
    if (category) q = q.eq('category', category);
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
  const { session, error } = await requireAdminApi('faqs:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const body = await req.json();
  if (!body.question || !body.answer) {
    return NextResponse.json({ success: false, error: 'Question and answer are required' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  const cleanQuestion = String(body.question).trim();
  let faqDupQuery = supabase
    .from('faqs')
    .select('id')
    .ilike('question', cleanQuestion)
    .limit(1);
  faqDupQuery = body.college_id
    ? faqDupQuery.eq('college_id', body.college_id)
    : faqDupQuery.is('college_id', null);
  faqDupQuery = body.course_id
    ? faqDupQuery.eq('course_id', body.course_id)
    : faqDupQuery.is('course_id', null);
  faqDupQuery = body.exam_id
    ? faqDupQuery.eq('exam_id', body.exam_id)
    : faqDupQuery.is('exam_id', null);
  const { data: existingFaq } = await faqDupQuery;
  if (existingFaq && existingFaq.length > 0) {
    return NextResponse.json(
      { success: false, error: 'Data already present: This FAQ question already exists for the selected scope.' },
      { status: 409 }
    );
  }

  const { data, error: insErr } = await supabase
    .from('faqs')
    .insert({
      question: cleanQuestion,
      answer: body.answer,
      category: body.category || 'General',
      college_id: body.college_id || null,
      course_id: body.course_id || null,
      exam_id: body.exam_id || null,
      display_order: Number(body.display_order || 0),
      is_active: body.is_active !== false,
      created_by: session.userId,
    })
    .select()
    .single();

  if (insErr) {
    return NextResponse.json({ success: false, error: insErr.message }, { status: 400 });
  }
  return NextResponse.json({ success: true, data }, { status: 201 });
}
