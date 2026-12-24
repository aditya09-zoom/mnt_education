import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { safeSoftOrPendingDelete } from '@/lib/undo';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminApi('enquiries:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { id } = await params;
  const body = await req.json();
  const supabase = await createServerSupabaseClient();

  if (body.note) {
    const { error: noteErr } = await supabase.from('enquiry_notes').insert({
      enquiry_id: id,
      admin_id: session.userId,
      note: body.note,
    });
    if (noteErr) {
      return NextResponse.json({ success: false, error: noteErr.message }, { status: 400 });
    }
  }

  if (body.followup_scheduled_at) {
    const { error: fuErr } = await supabase.from('enquiry_followups').insert({
      enquiry_id: id,
      admin_id: session.userId,
      scheduled_at: body.followup_scheduled_at,
      outcome: body.followup_outcome || null,
    });
    if (fuErr) {
      return NextResponse.json({ success: false, error: fuErr.message }, { status: 400 });
    }
  }

  const updates: Record<string, unknown> = {};
  if (body.lead_status) updates.lead_status = body.lead_status;
  if ('assigned_counsellor_id' in body) {
    updates.assigned_counsellor_id = body.assigned_counsellor_id || null;
  }
  if ('follow_up_date' in body) {
    updates.follow_up_date = body.follow_up_date || null;
  }

  if (Object.keys(updates).length > 0) {
    const { error: updErr } = await supabase
      .from('enquiries')
      .update(updates)
      .eq('id', id);
    if (updErr) {
      return NextResponse.json({ success: false, error: updErr.message }, { status: 400 });
    }
  }

  await logActivity({
    adminId: session.userId,
    action: 'updated',
    module: 'enquiries',
    entityId: id,
  });

  return NextResponse.json({ success: true });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminApi('enquiries:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const res = await safeSoftOrPendingDelete({
    supabase,
    module: 'enquiries',
    id,
    adminId: session.userId,
  });

  if (!res.ok) {
    return NextResponse.json({ success: false, error: res.error }, { status: res.status || 400 });
  }

  return NextResponse.json({ success: true, mode: res.mode, deleteToken: res.deleteToken });
}
