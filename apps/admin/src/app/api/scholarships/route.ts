import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { collegeScholarshipSchema } from '@shared/schemas';

export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi(['scholarships:read', 'colleges:read']);
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { searchParams } = req.nextUrl;
  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || '';
  const scholarshipType = searchParams.get('scholarshipType') || '';
  const collegeId = searchParams.get('collegeId') || '';
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 20)));
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from('college_scholarships')
    .select('*, colleges(id, name)', { count: 'exact' })
    .order('updated_at', { ascending: false })
    .range(from, to);

  if (status) query = query.eq('status', status);
  if (scholarshipType) query = query.eq('scholarship_type', scholarshipType);
  if (collegeId) query = query.eq('college_id', collegeId);
  if (search) {
    query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
  }

  const { data, count, error: dbErr } = await query;
  if (dbErr) {
    return NextResponse.json({ success: false, error: dbErr.message }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    data: data ?? [],
    meta: {
      page,
      limit,
      total: count ?? 0,
      totalPages: Math.ceil((count ?? 0) / limit),
    },
  });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAdminApi(['scholarships:write', 'colleges:write']);
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const body = await req.json();
  const parsed = collegeScholarshipSchema.safeParse({
    ...body,
    amount: body.amount === '' || body.amount == null ? null : body.amount,
  });
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  const { data, error: insErr } = await supabase
    .from('college_scholarships')
    .insert({
      ...parsed.data,
      amount: parsed.data.amount ?? null,
      eligibility_criteria: parsed.data.eligibility_criteria || null,
      application_start_date: parsed.data.application_start_date || null,
      application_deadline: parsed.data.application_deadline || null,
      application_url: parsed.data.application_url || null,
    })
    .select('*, colleges(id, name)')
    .single();

  if (insErr || !data) {
    return NextResponse.json(
      { success: false, error: insErr?.message || 'Failed to create scholarship' },
      { status: 400 }
    );
  }

  await logActivity({
    adminId: session.userId,
    action: 'created',
    module: 'scholarships',
    entityId: data.id,
    entityLabel: data.name,
  });

  return NextResponse.json({ success: true, data }, { status: 201 });
}
