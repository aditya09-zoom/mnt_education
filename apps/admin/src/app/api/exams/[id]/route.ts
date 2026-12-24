import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { safeSoftOrPendingDelete } from '@/lib/undo';
import { findDuplicateByNameOrSlug, isUniqueViolationError } from '@/lib/validation/duplicates';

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

  if (examFields.name && examFields.slug) {
    const duplicateError = await findDuplicateByNameOrSlug(supabase, {
      table: 'exams',
      nameColumn: 'name',
      nameValue: String(examFields.name),
      slugValue: String(examFields.slug),
      label: 'Exam',
      excludeId: id,
    });
    if (duplicateError) {
      return NextResponse.json({ success: false, error: duplicateError }, { status: 409 });
    }
  }

  const { data, error: updErr } = await supabase
    .from('exams')
    .update(examFields)
    .eq('id', id)
    .select()
    .single();

  if (updErr) {
    if (isUniqueViolationError(updErr)) {
      return NextResponse.json(
        { success: false, error: 'Data already present: Exam with this name or slug already exists.' },
        { status: 409 }
      );
    }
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
  const res = await safeSoftOrPendingDelete({
    supabase,
    module: 'exams',
    id,
    adminId: session.userId,
  });

  if (!res.ok) {
    return NextResponse.json({ success: false, error: res.error }, { status: res.status || 400 });
  }

  return NextResponse.json({ success: true, mode: res.mode, deleteToken: res.deleteToken });
}
