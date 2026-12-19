import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';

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
    return NextResponse.json({ success: false, error: updErr.message }, { status: 400 });
  }
  return NextResponse.json({ success: true, data });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminApi('blogs:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { error: delErr } = await supabase
    .from('blogs')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);

  if (delErr) {
    return NextResponse.json({ success: false, error: delErr.message }, { status: 400 });
  }
  return NextResponse.json({ success: true });
}
