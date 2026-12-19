import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi('faqs:read');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const search = req.nextUrl.searchParams.get('search') || '';
  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from('faqs')
    .select('*, colleges(id, name), courses(id, name), exams(id, name)')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (search) query = query.or(`question.ilike.%${search}%,answer.ilike.%${search}%`);

  const { data, error: dbErr } = await query;
  if (dbErr) {
    return NextResponse.json({ success: false, error: dbErr.message }, { status: 500 });
  }
  return NextResponse.json({ success: true, data: data ?? [] });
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
  const { data, error: insErr } = await supabase
    .from('faqs')
    .insert({
      question: body.question,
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
