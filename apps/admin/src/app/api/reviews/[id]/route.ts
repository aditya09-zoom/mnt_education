import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { collegeReviewModerationSchema } from '@shared/schemas';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminApi(['reviews:write', 'colleges:write']);
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = collegeReviewModerationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  const { data, error: updErr } = await supabase
    .from('college_reviews')
    .update({
      status: parsed.data.status,
      admin_response: parsed.data.admin_response || null,
    })
    .eq('id', id)
    .select('*, colleges(id, name), profiles(id, full_name, email), courses(id, name)')
    .single();

  if (updErr || !data) {
    return NextResponse.json(
      { success: false, error: updErr?.message || 'Review update failed' },
      { status: 400 }
    );
  }

  await logActivity({
    adminId: session.userId,
    action: `moderated (${parsed.data.status.toLowerCase()})`,
    module: 'reviews',
    entityId: id,
    entityLabel: data.review_title,
  });

  return NextResponse.json({ success: true, data });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminApi(['reviews:write', 'colleges:write']);
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data, error: delErr } = await supabase
    .from('college_reviews')
    .delete()
    .eq('id', id)
    .select('review_title')
    .maybeSingle();

  if (delErr) {
    return NextResponse.json({ success: false, error: delErr.message }, { status: 400 });
  }

  await logActivity({
    adminId: session.userId,
    action: 'deleted',
    module: 'reviews',
    entityId: id,
    entityLabel: data?.review_title,
  });

  return NextResponse.json({ success: true });
}
