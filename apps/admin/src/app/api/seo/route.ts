import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function GET() {
  const { error } = await requireAdminApi('seo:read');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error: dbErr } = await supabase
    .from('seo_metadata')
    .select('*')
    .order('updated_at', { ascending: false });

  if (dbErr) {
    return NextResponse.json({ success: false, error: dbErr.message }, { status: 500 });
  }
  return NextResponse.json({ success: true, data: data ?? [] });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAdminApi('seo:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const body = await req.json();
  if (!body.entity_type || !body.page_key) {
    return NextResponse.json(
      { success: false, error: 'Entity type and page key are required' },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  const { data, error: upsertErr } = await supabase
    .from('seo_metadata')
    .upsert(
      {
        entity_type: body.entity_type,
        page_key: body.page_key,
        meta_title: body.meta_title || null,
        meta_description: body.meta_description || null,
        focus_keyword: body.focus_keyword || null,
        canonical_url: body.canonical_url || null,
        og_image_url: body.og_image_url || null,
        robots_index: body.robots_index !== false,
        robots_follow: body.robots_follow !== false,
        include_in_sitemap: body.include_in_sitemap !== false,
      },
      { onConflict: 'entity_type,page_key' }
    )
    .select()
    .single();

  if (upsertErr) {
    return NextResponse.json({ success: false, error: upsertErr.message }, { status: 400 });
  }

  await logActivity({
    adminId: session.userId,
    action: 'updated',
    module: 'seo',
    entityLabel: `${body.entity_type}:${body.page_key}`,
  });

  return NextResponse.json({ success: true, data });
}
