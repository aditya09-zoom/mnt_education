import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { safeSoftOrPendingDelete } from '@/lib/undo';
import { findDuplicateByNameOrSlug, isUniqueViolationError } from '@/lib/validation/duplicates';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminApi('courses:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { id } = await params;
  const body = await req.json();
  const supabase = await createServerSupabaseClient();

  if (body.name && body.slug) {
    const duplicateError = await findDuplicateByNameOrSlug(supabase, {
      table: 'courses',
      nameColumn: 'name',
      nameValue: String(body.name),
      slugValue: String(body.slug),
      label: 'Course',
      excludeId: id,
    });
    if (duplicateError) {
      return NextResponse.json({ success: false, error: duplicateError }, { status: 409 });
    }
  }

  const { data, error: updErr } = await supabase
    .from('courses')
    .update(body)
    .eq('id', id)
    .select()
    .single();

  if (updErr) {
    if (isUniqueViolationError(updErr)) {
      return NextResponse.json(
        { success: false, error: 'Data already present: Course with this name or slug already exists.' },
        { status: 409 }
      );
    }
    return NextResponse.json({ success: false, error: updErr.message }, { status: 400 });
  }

  await logActivity({
    adminId: session.userId,
    action: 'updated',
    module: 'courses',
    entityId: id,
    entityLabel: data.name,
  });

  return NextResponse.json({ success: true, data });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminApi('courses:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const res = await safeSoftOrPendingDelete({
    supabase,
    module: 'courses',
    id,
    adminId: session.userId,
  });

  if (!res.ok) {
    return NextResponse.json({ success: false, error: res.error }, { status: res.status || 400 });
  }

  return NextResponse.json({ success: true, mode: res.mode, deleteToken: res.deleteToken });
}
