import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  const { session, error } = await requireAdminApi('colleges:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { action, ids } = (await req.json()) as {
    action: 'publish' | 'unpublish' | 'delete' | 'duplicate';
    ids: string[];
  };

  if (!Array.isArray(ids) || ids.length === 0) {
    return NextResponse.json({ success: false, error: 'No colleges selected' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();

  if (action === 'publish' || action === 'unpublish') {
    const nextStatus = action === 'publish' ? 'PUBLISHED' : 'DRAFT';
    const { error: updErr } = await supabase
      .from('colleges')
      .update({ status: nextStatus })
      .in('id', ids);

    if (updErr) {
      return NextResponse.json({ success: false, error: updErr.message }, { status: 400 });
    }
  } else if (action === 'delete') {
    const { error: delErr } = await supabase
      .from('colleges')
      .update({ deleted_at: new Date().toISOString() })
      .in('id', ids);

    if (delErr) {
      return NextResponse.json({ success: false, error: delErr.message }, { status: 400 });
    }
  } else if (action === 'duplicate' && ids.length === 1) {
    const { data: source } = await supabase
      .from('colleges')
      .select('*')
      .eq('id', ids[0])
      .single();

    if (!source) {
      return NextResponse.json({ success: false, error: 'Source college not found' }, { status: 404 });
    }

    const { id: _id, created_at: _c, updated_at: _u, ...rest } = source;
    const suffix = Math.random().toString(36).slice(2, 6);
    const { data: copy, error: copyErr } = await supabase
      .from('colleges')
      .insert({
        ...rest,
        name: `${source.name} (Copy)`,
        slug: `${source.slug}-copy-${suffix}`,
        code: source.code ? `${source.code}-${suffix}` : null,
        status: 'DRAFT',
        created_by: session.userId,
      })
      .select()
      .single();

    if (copyErr) {
      return NextResponse.json({ success: false, error: copyErr.message }, { status: 400 });
    }
    return NextResponse.json({ success: true, data: copy });
  }

  await logActivity({
    adminId: session.userId,
    action: `bulk ${action}`,
    module: 'colleges',
    metadata: { count: ids.length },
  });

  return NextResponse.json({ success: true, count: ids.length, ids });
}
