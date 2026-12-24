import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi('media:read');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { searchParams } = req.nextUrl;
  const search = searchParams.get('search') || '';
  const folder = searchParams.get('folder') || '';
  const mimeType = searchParams.get('mimeType') || '';
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 20)));
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from('media')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (search) query = query.ilike('file_name', `%${search}%`);
  if (folder) query = query.eq('folder', folder);
  if (mimeType) query = query.ilike('mime_type', `%${mimeType}%`);

  const { data, count, error: dbError } = await query;
  if (dbError) {
    return NextResponse.json({ success: false, error: dbError.message }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    data: data ?? [],
    meta: {
      page,
      limit,
      total: count ?? 0,
      totalPages: Math.ceil((count ?? 0) / limit),
    },
  });
}

export async function DELETE(req: NextRequest) {
  const { session, error } = await requireAdminApi('media:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ success: false, error: 'Media ID required' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  const { data: item, error: fetchError } = await supabase
    .from('media')
    .select('*')
    .eq('id', id)
    .single();

  if (fetchError || !item) {
    return NextResponse.json({ success: false, error: 'Media item not found' }, { status: 404 });
  }

  await supabase.storage.from(item.bucket).remove([item.storage_path]);
  const { error: delError } = await supabase.from('media').delete().eq('id', id);

  if (delError) {
    return NextResponse.json({ success: false, error: delError.message }, { status: 500 });
  }

  await logActivity({
    adminId: session.userId,
    action: 'deleted',
    module: 'media',
    entityId: id,
    entityLabel: item.file_name,
  });

  return NextResponse.json({ success: true });
}
