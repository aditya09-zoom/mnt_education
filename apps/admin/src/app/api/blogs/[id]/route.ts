import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { safeSoftOrPendingDelete } from '@/lib/undo';
import { findDuplicateByNameOrSlug, isUniqueViolationError } from '@/lib/validation/duplicates';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminApi('blogs:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { id } = await params;
  const body = await req.json();
  const supabase = await createServerSupabaseClient();

  if (body.title && body.slug) {
    const duplicateError = await findDuplicateByNameOrSlug(supabase, {
      table: 'blogs',
      nameColumn: 'title',
      nameValue: String(body.title),
      slugValue: String(body.slug),
      label: 'Blog',
      excludeId: id,
    });
    if (duplicateError) {
      return NextResponse.json({ success: false, error: duplicateError }, { status: 409 });
    }
  }

  const updatePayload = { ...body };
  if (body.status === 'PUBLISHED' && !body.published_at) {
    updatePayload.published_at = new Date().toISOString();
  }

  const { data, error: updErr } = await supabase
    .from('blogs')
    .update(updatePayload)
    .eq('id', id)
    .select()
    .single();

  if (updErr) {
    if (isUniqueViolationError(updErr)) {
      return NextResponse.json(
        { success: false, error: 'Data already present: Blog with this title or slug already exists.' },
        { status: 409 }
      );
    }
    return NextResponse.json({ success: false, error: updErr.message }, { status: 400 });
  }
  return NextResponse.json({ success: true, data });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminApi('blogs:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const res = await safeSoftOrPendingDelete({
    supabase,
    module: 'blogs',
    id,
    adminId: session.userId,
  });

  if (!res.ok) {
    return NextResponse.json({ success: false, error: res.error }, { status: res.status || 400 });
  }

  return NextResponse.json({ success: true, mode: res.mode, deleteToken: res.deleteToken });
}
