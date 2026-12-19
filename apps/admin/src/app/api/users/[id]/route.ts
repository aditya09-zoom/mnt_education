import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminApi('users:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { id } = await params;
  const { status } = await req.json();
  const supabase = await createServerSupabaseClient();

  const { data, error: updErr } = await supabase
    .from('profiles')
    .update({ status })
    .eq('id', id)
    .select()
    .single();

  if (updErr) {
    return NextResponse.json({ success: false, error: updErr.message }, { status: 400 });
  }

  await logActivity({
    adminId: session.userId,
    action: `set status ${status}`,
    module: 'users',
    entityId: id,
    entityLabel: data.email,
  });

  return NextResponse.json({ success: true, data });
}
