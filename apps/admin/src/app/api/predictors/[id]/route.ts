import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { safeSoftOrPendingDelete } from '@/lib/undo';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminApi('predictors:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { id } = await params;
  const body = await req.json();
  const supabase = await createServerSupabaseClient();
  const { data, error: updErr } = await supabase
    .from('cutoff_data')
    .update(body)
    .eq('id', id)
    .select()
    .single();

  if (updErr) {
    return NextResponse.json({ success: false, error: updErr.message }, { status: 400 });
  }
  return NextResponse.json({ success: true, data });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminApi('predictors:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const res = await safeSoftOrPendingDelete({
    supabase,
    module: 'predictors',
    id,
    adminId: session.userId,
  });

  if (!res.ok) {
    return NextResponse.json({ success: false, error: res.error }, { status: res.status || 400 });
  }
  return NextResponse.json({ success: true, mode: res.mode, deleteToken: res.deleteToken });
}
