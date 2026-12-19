import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminApi('exams:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { id } = await params;
  const body = await req.json();
  const { dates, ...examFields } = body;
  const supabase = await createServerSupabaseClient();

  const { data, error: updErr } = await supabase
    .from('exams')
    .update(examFields)
    .eq('id', id)
    .select()
    .single();

  if (updErr) {
    return NextResponse.json({ success: false, error: updErr.message }, { status: 400 });
  }

  if (Array.isArray(dates)) {
    await supabase.from('exam_dates').delete().eq('exam_id', id);
    if (dates.length > 0) {
      await supabase.from('exam_dates').insert(
        dates.map((d: { title: string; event_type: string; event_date?: string }) => ({
          exam_id: id,
          title: d.title,
          event_type: d.event_type,
          event_date: d.event_date || null,
        }))
      );
    }
  }

  await logActivity({
    adminId: session.userId,
    action: 'updated',
    module: 'exams',
    entityId: id,
    entityLabel: data.name,
  });

  return NextResponse.json({ success: true, data });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminApi('exams:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data, error: delErr } = await supabase
    .from('exams')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
    .select('name')
    .single();

  if (delErr) {
    return NextResponse.json({ success: false, error: delErr.message }, { status: 400 });
  }

  await logActivity({
    adminId: session.userId,
    action: 'deleted',
    module: 'exams',
    entityId: id,
    entityLabel: data?.name,
  });

  return NextResponse.json({ success: true });
}
