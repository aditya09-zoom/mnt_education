import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { collegeScholarshipSchema } from '@shared/schemas';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminApi(['scholarships:write', 'colleges:write']);
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = collegeScholarshipSchema.partial().safeParse({
    ...body,
    amount: body.amount === '' ? null : body.amount,
  });
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }

  const updatePayload: Record<string, unknown> = { ...parsed.data };
  if ('eligibility_criteria' in parsed.data) {
    updatePayload.eligibility_criteria = parsed.data.eligibility_criteria || null;
  }
  if ('application_start_date' in parsed.data) {
    updatePayload.application_start_date = parsed.data.application_start_date || null;
  }
  if ('application_deadline' in parsed.data) {
    updatePayload.application_deadline = parsed.data.application_deadline || null;
  }
  if ('application_url' in parsed.data) {
    updatePayload.application_url = parsed.data.application_url || null;
  }

  const supabase = await createServerSupabaseClient();
  const { data, error: updErr } = await supabase
    .from('college_scholarships')
    .update(updatePayload)
    .eq('id', id)
    .select('*, colleges(id, name)')
    .single();

  if (updErr || !data) {
    return NextResponse.json(
      { success: false, error: updErr?.message || 'Update failed' },
      { status: 400 }
    );
  }

  await logActivity({
    adminId: session.userId,
    action: 'updated',
    module: 'scholarships',
    entityId: id,
    entityLabel: data.name,
  });

  return NextResponse.json({ success: true, data });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminApi(['scholarships:write', 'colleges:write']);
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data, error: delErr } = await supabase
    .from('college_scholarships')
    .delete()
    .eq('id', id)
    .select('name')
    .maybeSingle();

  if (delErr) {
    return NextResponse.json({ success: false, error: delErr.message }, { status: 400 });
  }

  await logActivity({
    adminId: session.userId,
    action: 'deleted',
    module: 'scholarships',
    entityId: id,
    entityLabel: data?.name,
  });

  return NextResponse.json({ success: true });
}
