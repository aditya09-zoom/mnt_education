import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';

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

  const { data, error: updErr } = await supabase
    .from('courses')
    .update(body)
    .eq('id', id)
    .select()
    .single();

  if (updErr) {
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
  const { data, error: delErr } = await supabase
    .from('courses')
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
    module: 'courses',
    entityId: id,
    entityLabel: data?.name,
  });

  return NextResponse.json({ success: true });
}
