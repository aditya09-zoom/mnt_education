import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { syncCollegeChildRelations } from '@/lib/colleges/persistence';
import { findDuplicateCollege, isUniqueViolationError } from '@/lib/validation/duplicates';
import { collegeBasicSchema } from '@shared/schemas';

export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi('colleges:read');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { searchParams } = req.nextUrl;
  const search = searchParams.get('search') || '';
  const state = searchParams.get('state') || '';
  const city = searchParams.get('city') || '';
  const collegeType = searchParams.get('collegeType') || '';
  const category = searchParams.get('category') || '';
  const courseSlug = searchParams.get('courseSlug') || '';
  const status = searchParams.get('status') || '';
  const featured = searchParams.get('featured') || '';
  const sortBy = searchParams.get('sortBy') || 'updated_at';
  const sortDir = searchParams.get('sortDir') === 'asc';
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 15)));
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const supabase = await createServerSupabaseClient();
  const hasLocFilter = Boolean(city || state);
  const locJoin = hasLocFilter
    ? 'college_locations!inner (city, state)'
    : 'college_locations (city, state)';

  let courseCollegeIds: string[] | null = null;
  if (courseSlug) {
    const { data: ccMatch } = await supabase
      .from('college_courses')
      .select('college_id, courses!inner(slug)')
      .eq('courses.slug', courseSlug);
    courseCollegeIds = [...new Set((ccMatch ?? []).map((r) => String(r.college_id)))];
    if (courseCollegeIds.length === 0) {
      return NextResponse.json({
        success: true,
        data: [],
        meta: { page, limit, total: 0, totalPages: 0 },
      });
    }
  }

  let query = supabase
    .from('colleges')
    .select(
      `
      id, name, slug, code, logo_url, cover_image_url, brochure_url, is_featured, featured_rank, college_type, category,
      established_year, status, verification_status, updated_at, created_at,
      ${locJoin},
      college_courses (id, degree, courses (id, name, slug, degree, stream)),
      college_fees (annual_fee, currency)
    `,
      { count: 'exact' }
    )
    .is('deleted_at', null);

  if (courseCollegeIds) {
    query = query.in('id', courseCollegeIds);
  }

  if (search) {
    query = query.or(`name.ilike.%${search}%,code.ilike.%${search}%,slug.ilike.%${search}%`);
  }
  if (collegeType) query = query.eq('college_type', collegeType);
  if (category) {
    if (category.toLowerCase() === 'other') {
      query = query
        .not('category', 'ilike', '%Engineering%')
        .not('category', 'ilike', '%Medical%')
        .not('category', 'ilike', '%Law%')
        .not('category', 'ilike', '%Management%');
    } else {
      query = query.ilike('category', `%${category}%`);
    }
  }
  if (status) query = query.eq('status', status);
  if (featured === 'true') query = query.eq('is_featured', true);
  if (featured === 'false') query = query.eq('is_featured', false);
  if (state) query = query.ilike('college_locations.state', state);
  if (city) query = query.ilike('college_locations.city', city);

  const allowedSorts = new Set([
    'name',
    'established_year',
    'status',
    'updated_at',
    'created_at',
    'featured_rank',
  ]);
  const safeSort = allowedSorts.has(sortBy) ? sortBy : 'updated_at';
  query = query.order(safeSort, { ascending: sortDir }).range(from, to);

  const { data, count, error: dbError } = await query;
  if (dbError) {
    return NextResponse.json({ success: false, error: dbError.message }, { status: 500 });
  }

  const rows = (data ?? []) as Array<Record<string, unknown>>;
  const collegeIds = rows.map((r) => String(r.id));

  // Fetch approved review stats for returned page if view exists
  const ratingMap = new Map<string, { average_rating: number | null; review_count: number }>();
  if (collegeIds.length > 0) {
    const { data: statsRows } = await supabase
      .from('college_rating_stats')
      .select('college_id, average_rating, review_count')
      .in('college_id', collegeIds);

    for (const s of statsRows ?? []) {
      ratingMap.set(String(s.college_id), {
        average_rating: s.average_rating != null ? Number(s.average_rating) : null,
        review_count: Number(s.review_count ?? 0),
      });
    }
  }

  const enriched = rows.map((r) => {
    const fees = Array.isArray(r.college_fees)
      ? (r.college_fees as Array<{ annual_fee: number | null }>)
      : [];
    const annualAmounts = fees
      .map((f) => (f.annual_fee != null ? Number(f.annual_fee) : null))
      .filter((v): v is number => v !== null && Number.isFinite(v));
    const startingAnnualFee =
      annualAmounts.length > 0 ? Math.min(...annualAmounts) : null;
    const ratingStats = ratingMap.get(String(r.id));

    return {
      ...r,
      starting_annual_fee: startingAnnualFee,
      average_rating: ratingStats?.average_rating ?? null,
      review_count: ratingStats?.review_count ?? 0,
    };
  });

  return NextResponse.json({
    success: true,
    data: enriched,
    meta: {
      page,
      limit,
      total: count ?? 0,
      totalPages: Math.ceil((count ?? 0) / limit),
    },
  });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAdminApi('colleges:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  try {
    const body = await req.json();
    const parsed = collegeBasicSchema.safeParse(body.basic);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Validation failed' },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabaseClient();
    const duplicateError = await findDuplicateCollege(supabase, {
      name: parsed.data.name,
      slug: parsed.data.slug,
    });
    if (duplicateError) {
      return NextResponse.json({ success: false, error: duplicateError }, { status: 409 });
    }

    const targetStatus = body.status || 'DRAFT';

    // 1. Insert core college
    const { data: college, error: collegeErr } = await supabase
      .from('colleges')
      .insert({
        ...parsed.data,
        official_website: parsed.data.official_website || null,
        contact_email: parsed.data.contact_email || null,
        brochure_url: parsed.data.brochure_url || null,
        is_featured: Boolean(parsed.data.is_featured),
        featured_rank: parsed.data.is_featured ? (parsed.data.featured_rank ?? null) : null,
        short_description: body.overview?.short_description || null,
        full_description: body.overview?.full_description || null,
        about_college: body.overview?.about_college || null,
        key_highlights: body.overview?.key_highlights || null,
        mission: body.overview?.mission || null,
        vision: body.overview?.vision || null,
        information_source: body.verification?.information_source || null,
        source_url: body.verification?.source_url || null,
        last_verified_at: body.verification?.last_verified_at || null,
        verification_status: body.verification?.verification_status || 'PENDING',
        internal_notes: body.verification?.internal_notes || null,
        status: targetStatus,
        created_by: session.userId,
      })
      .select()
      .single();

    if (collegeErr || !college) {
      if (isUniqueViolationError(collegeErr)) {
        return NextResponse.json(
          {
            success: false,
            error: `Data already present: College "${parsed.data.name}" or slug "${parsed.data.slug}" already exists.`,
          },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { success: false, error: collegeErr?.message || 'Failed to create college' },
        { status: 400 }
      );
    }

    const childErr = await syncCollegeChildRelations(
      supabase,
      college.id,
      body,
      parsed.data.slug,
      targetStatus
    );

    if (childErr) {
      return NextResponse.json(
        { success: false, error: `College saved, but related records failed: ${childErr}` },
        { status: 400 }
      );
    }

    await logActivity({
      adminId: session.userId,
      action: 'created',
      module: 'colleges',
      entityId: college.id,
      entityLabel: college.name,
    });

    return NextResponse.json({ success: true, data: college }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Server error' },
      { status: 500 }
    );
  }
}
