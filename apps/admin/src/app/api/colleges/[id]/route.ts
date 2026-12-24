import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { syncCollegeChildRelations, isMissingTableError } from '@/lib/colleges/persistence';
import { safeSoftOrPendingDelete } from '@/lib/undo';
import { findDuplicateCollege, isUniqueViolationError } from '@/lib/validation/duplicates';
import { collegeBasicSchema } from '@shared/schemas';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminApi('colleges:read');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  const { data: college, error: dbError } = await supabase
    .from('colleges')
    .select(
      `
      *,
      college_locations (*),
      college_courses (*, courses (id, name, degree)),
      college_fees (*),
      college_admissions (*),
      college_placements (*),
      college_rankings (*),
      college_facilities (*),
      college_gallery (*)
    `
    )
    .eq('id', id)
    .is('deleted_at', null)
    .single();

  if (dbError || !college) {
    return NextResponse.json({ success: false, error: 'College not found' }, { status: 404 });
  }

  const [seoRes, ratingRes, medicalRes] = await Promise.all([
    supabase
      .from('seo_metadata')
      .select('*')
      .eq('entity_type', 'college')
      .eq('entity_id', id)
      .maybeSingle(),
    supabase
      .from('college_rating_stats')
      .select('average_rating, review_count')
      .eq('college_id', id)
      .maybeSingle(),
    supabase
      .from('college_medical_details')
      .select('*')
      .eq('college_id', id)
      .maybeSingle(),
  ]);

  const medicalDetails =
    medicalRes.error && isMissingTableError(medicalRes.error)
      ? null
      : (medicalRes.data ?? null);

  return NextResponse.json({
    success: true,
    data: {
      ...college,
      medical_details: medicalDetails,
      seo: seoRes.data ?? null,
      rating_stats: ratingRes.data ?? { average_rating: null, review_count: 0 },
    },
  });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminApi('colleges:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { id } = await params;
  const body = await req.json();
  const supabase = await createServerSupabaseClient();

  // Quick status toggle support
  if (body.statusOnly) {
    const { data, error: updErr } = await supabase
      .from('colleges')
      .update({ status: body.status })
      .eq('id', id)
      .select()
      .single();

    if (updErr) {
      return NextResponse.json({ success: false, error: updErr.message }, { status: 400 });
    }
    await logActivity({
      adminId: session.userId,
      action: body.status === 'PUBLISHED' ? 'published' : 'updated status',
      module: 'colleges',
      entityId: id,
      entityLabel: data.name,
    });
    return NextResponse.json({ success: true, data });
  }

  let collegeSlug = '';
  let targetStatus = body.status || 'DRAFT';
  let collegeName = '';

  if (body.basic) {
    const parsed = collegeBasicSchema.safeParse(body.basic);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Validation failed' },
        { status: 400 }
      );
    }

    const duplicateError = await findDuplicateCollege(supabase, {
      name: parsed.data.name,
      slug: parsed.data.slug,
      excludeId: id,
    });
    if (duplicateError) {
      return NextResponse.json({ success: false, error: duplicateError }, { status: 409 });
    }

    const updateFields: Record<string, unknown> = {
      ...parsed.data,
      official_website: parsed.data.official_website || null,
      contact_email: parsed.data.contact_email || null,
      brochure_url: parsed.data.brochure_url || null,
      is_featured: Boolean(parsed.data.is_featured),
      featured_rank: parsed.data.is_featured ? (parsed.data.featured_rank ?? null) : null,
      status: targetStatus,
    };

    if (body.overview) {
      updateFields.short_description = body.overview.short_description || null;
      updateFields.full_description = body.overview.full_description || null;
      updateFields.about_college = body.overview.about_college || null;
      updateFields.key_highlights = body.overview.key_highlights || null;
      updateFields.mission = body.overview.mission || null;
      updateFields.vision = body.overview.vision || null;
    }

    if (body.verification) {
      updateFields.information_source = body.verification.information_source || null;
      updateFields.source_url = body.verification.source_url || null;
      updateFields.last_verified_at = body.verification.last_verified_at || null;
      updateFields.verification_status = body.verification.verification_status || 'PENDING';
      updateFields.internal_notes = body.verification.internal_notes || null;
    }

    const { data: college, error: updErr } = await supabase
      .from('colleges')
      .update(updateFields)
      .eq('id', id)
      .select()
      .single();

    if (updErr || !college) {
      return NextResponse.json(
        { success: false, error: updErr?.message || 'Update failed' },
        { status: 400 }
      );
    }
    collegeSlug = college.slug;
    targetStatus = college.status;
    collegeName = college.name;
  } else {
    const { data: existing, error: existErr } = await supabase
      .from('colleges')
      .select('id, name, slug, status')
      .eq('id', id)
      .is('deleted_at', null)
      .single();
    if (existErr || !existing) {
      return NextResponse.json({ success: false, error: 'College not found' }, { status: 404 });
    }
    collegeSlug = existing.slug;
    targetStatus = body.status || existing.status;
    collegeName = existing.name;
  }

  const childErr = await syncCollegeChildRelations(
    supabase,
    id,
    body,
    collegeSlug,
    targetStatus
  );

  if (childErr) {
    return NextResponse.json({ success: false, error: childErr }, { status: 400 });
  }

  await logActivity({
    adminId: session.userId,
    action: 'updated',
    module: 'colleges',
    entityId: id,
    entityLabel: collegeName,
  });

  return NextResponse.json({ success: true, data: { id, name: collegeName, slug: collegeSlug, status: targetStatus } });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminApi('colleges:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const res = await safeSoftOrPendingDelete({
    supabase,
    module: 'colleges',
    id,
    adminId: session.userId,
  });

  if (!res.ok) {
    return NextResponse.json({ success: false, error: res.error }, { status: res.status || 400 });
  }

  return NextResponse.json({ success: true, mode: res.mode, deleteToken: res.deleteToken });
}
