import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { findDuplicateByNameOrSlug, isUniqueViolationError } from '@/lib/validation/duplicates';

export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi('blogs:read');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const search = req.nextUrl.searchParams.get('search') || '';
  const status = req.nextUrl.searchParams.get('status') || '';
  const page = Math.max(1, Number(req.nextUrl.searchParams.get('page') || 1));
  const limit = Math.min(100, Math.max(1, Number(req.nextUrl.searchParams.get('limit') || 20)));
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from('blogs')
    .select('*, blog_categories(id, name)', { count: 'exact' })
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (search) query = query.ilike('title', `%${search}%`);
  if (status) query = query.eq('status', status);

  const { data, count, error: dbErr } = await query;
  if (dbErr) {
    return NextResponse.json({ success: false, error: dbErr.message }, { status: 500 });
  }

  const { data: categories } = await supabase.from('blog_categories').select('*').order('name');

  const total = count ?? 0;
  return NextResponse.json({
    success: true,
    data: data ?? [],
    categories: categories ?? [],
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAdminApi('blogs:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const body = await req.json();
  if (!body.title || !body.slug || !body.content) {
    return NextResponse.json(
      { success: false, error: 'Title, slug, and content are required' },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  const duplicateError = await findDuplicateByNameOrSlug(supabase, {
    table: 'blogs',
    nameColumn: 'title',
    nameValue: String(body.title),
    slugValue: String(body.slug),
    label: 'Blog',
  });
  if (duplicateError) {
    return NextResponse.json({ success: false, error: duplicateError }, { status: 409 });
  }

  const { data, error: insErr } = await supabase
    .from('blogs')
    .insert({
      title: body.title,
      slug: body.slug,
      short_description: body.short_description || null,
      featured_image_url: body.featured_image_url || null,
      author_id: session.userId,
      author_name: body.author_name || session.fullName,
      category_id: body.category_id || null,
      tags: Array.isArray(body.tags) ? body.tags : [],
      content: body.content,
      seo_title: body.seo_title || null,
      seo_description: body.seo_description || null,
      canonical_url: body.canonical_url || null,
      status: body.status || 'DRAFT',
      published_at: body.status === 'PUBLISHED' ? new Date().toISOString() : null,
      scheduled_at: body.scheduled_at || null,
    })
    .select()
    .single();

  if (insErr) {
    if (isUniqueViolationError(insErr)) {
      return NextResponse.json(
        { success: false, error: `Data already present: Blog "${body.title}" already exists.` },
        { status: 409 }
      );
    }
    return NextResponse.json({ success: false, error: insErr.message }, { status: 400 });
  }

  await logActivity({
    adminId: session.userId,
    action: 'created',
    module: 'blogs',
    entityId: data.id,
    entityLabel: data.title,
  });

  return NextResponse.json({ success: true, data }, { status: 201 });
}
