import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { syncCollegeChildRelations } from '@/lib/colleges/persistence';
import { collegeBasicSchema } from '@shared/schemas';

export interface BulkCollegeImportRecord {
  basic: Record<string, unknown>;
  location?: {
    country?: string;
    state?: string;
    city?: string;
    full_address?: string | null;
    pin_code?: string | null;
    google_maps_url?: string | null;
  };
  overview?: Record<string, unknown>;
  courses?: Array<Record<string, unknown>>;
  fees?: Array<Record<string, unknown>>;
  admissions?: Array<Record<string, unknown>>;
  placements?: Array<Record<string, unknown>>;
  rankings?: Array<Record<string, unknown>>;
  facilities?: string[];
  gallery?: Array<Record<string, unknown>>;
  faqs?: Array<{ question: string; answer: string; category?: string }>;
  seo?: Record<string, unknown>;
  verification?: Record<string, unknown>;
  status?: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';
}

export interface RowValidationResult {
  index: number;
  name: string;
  slug: string;
  city: string;
  state: string;
  logoUrl: string | null;
  valid: boolean;
  isDuplicate: boolean;
  duplicateReason: string | null;
  errors: string[];
}

function isValidImageUrl(url: unknown): boolean {
  if (url == null || url === '') return true;
  if (typeof url !== 'string') return false;
  if (url.startsWith('/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAdminApi('colleges:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  try {
    const body = (await req.json()) as {
      mode?: 'preview' | 'commit';
      records?: BulkCollegeImportRecord[];
      allowUpdateExisting?: boolean;
    };

    const mode = body.mode === 'commit' ? 'commit' : 'preview';
    const records = Array.isArray(body.records) ? body.records : [];
    const allowUpdateExisting = Boolean(body.allowUpdateExisting);

    if (records.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Provide at least one college record to import.' },
        { status: 400 }
      );
    }

    if (records.length > 50) {
      return NextResponse.json(
        { success: false, error: 'Bulk import supports up to 50 records per batch.' },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabaseClient();

    // Fetch existing colleges for duplicate slug/name detection
    const { data: existingRows, error: existingErr } = await supabase
      .from('colleges')
      .select('id, name, slug')
      .is('deleted_at', null);

    if (existingErr) {
      return NextResponse.json({ success: false, error: existingErr.message }, { status: 500 });
    }

    const existingBySlug = new Map<string, string>();
    const existingByName = new Map<string, string>();
    for (const row of existingRows ?? []) {
      existingBySlug.set(String(row.slug).toLowerCase(), String(row.id));
      existingByName.set(String(row.name).trim().toLowerCase(), String(row.id));
    }

    const seenSlugs = new Set<string>();
    const seenNames = new Set<string>();
    const validations: RowValidationResult[] = [];

    for (let i = 0; i < records.length; i++) {
      const rec = records[i];
      const errors: string[] = [];
      const basic = rec?.basic ?? {};
      const parsed = collegeBasicSchema.safeParse(basic);

      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          errors.push(`${issue.path.join('.') || 'basic'}: ${issue.message}`);
        }
      }

      const name = String(basic.name ?? '').trim();
      const slug = String(basic.slug ?? '').trim().toLowerCase();
      const city = String(rec?.location?.city ?? '').trim();
      const state = String(rec?.location?.state ?? '').trim();
      const logoUrl = basic.logo_url ? String(basic.logo_url).trim() : null;

      if (!city || !state) {
        errors.push('location: Both city and state are required.');
      }

      if (!isValidImageUrl(logoUrl)) {
        errors.push('basic.logo_url: Invalid logo URL.');
      }

      if (!isValidImageUrl(basic.cover_image_url)) {
        errors.push('basic.cover_image_url: Invalid cover image URL.');
      }

      let isDuplicate = false;
      let duplicateReason: string | null = null;

      if (slug && seenSlugs.has(slug)) {
        isDuplicate = true;
        duplicateReason = `Duplicate slug "${slug}" within batch.`;
      } else if (name && seenNames.has(name.toLowerCase())) {
        isDuplicate = true;
        duplicateReason = `Duplicate name "${name}" within batch.`;
      } else if (slug && existingBySlug.has(slug)) {
        isDuplicate = true;
        duplicateReason = `Slug "${slug}" already exists in database.`;
      } else if (name && existingByName.has(name.toLowerCase())) {
        isDuplicate = true;
        duplicateReason = `College "${name}" already exists in database.`;
      }

      if (slug) seenSlugs.add(slug);
      if (name) seenNames.add(name.toLowerCase());

      validations.push({
        index: i,
        name: name || `Row #${i + 1}`,
        slug,
        city,
        state,
        logoUrl,
        valid: errors.length === 0,
        isDuplicate,
        duplicateReason,
        errors,
      });
    }

    if (mode === 'preview') {
      return NextResponse.json({
        success: true,
        mode: 'preview',
        summary: {
          total: validations.length,
          valid: validations.filter((v) => v.valid && !v.isDuplicate).length,
          duplicates: validations.filter((v) => v.isDuplicate).length,
          invalid: validations.filter((v) => !v.valid).length,
        },
        rows: validations,
      });
    }

    // Commit valid records
    const succeeded: Array<{ index: number; id: string; name: string; slug: string; action: 'created' | 'updated' }> = [];
    const failed: Array<{ index: number; name: string; slug: string; errors: string[] }> = [];

    for (let i = 0; i < records.length; i++) {
      const rec = records[i];
      const check = validations[i];

      if (!check.valid) {
        failed.push({ index: i, name: check.name, slug: check.slug, errors: check.errors });
        continue;
      }

      if (check.isDuplicate && !allowUpdateExisting) {
        failed.push({
          index: i,
          name: check.name,
          slug: check.slug,
          errors: [check.duplicateReason || 'Duplicate college record skipped.'],
        });
        continue;
      }

      const parsed = collegeBasicSchema.parse(rec.basic);
      const targetStatus = rec.status || 'PUBLISHED';
      const existingId = existingBySlug.get(parsed.slug.toLowerCase()) || null;

      const corePayload = {
        ...parsed,
        official_website: parsed.official_website || null,
        contact_email: parsed.contact_email || null,
        brochure_url: parsed.brochure_url || null,
        is_featured: Boolean(parsed.is_featured),
        featured_rank: parsed.is_featured ? (parsed.featured_rank ?? null) : null,
        short_description: (rec.overview?.short_description as string) || null,
        full_description: (rec.overview?.full_description as string) || null,
        about_college: (rec.overview?.about_college as string) || null,
        key_highlights: (rec.overview?.key_highlights as string) || null,
        mission: (rec.overview?.mission as string) || null,
        vision: (rec.overview?.vision as string) || null,
        information_source: (rec.verification?.information_source as string) || null,
        source_url: (rec.verification?.source_url as string) || null,
        last_verified_at: (rec.verification?.last_verified_at as string) || null,
        verification_status: (rec.verification?.verification_status as string) || 'VERIFIED',
        internal_notes: (rec.verification?.internal_notes as string) || null,
        status: targetStatus,
      };

      let collegeId: string | null = existingId;
      let actionType: 'created' | 'updated' = 'created';

      if (existingId && allowUpdateExisting) {
        actionType = 'updated';
        const { error: updErr } = await supabase
          .from('colleges')
          .update(corePayload)
          .eq('id', existingId);
        if (updErr) {
          failed.push({ index: i, name: check.name, slug: check.slug, errors: [updErr.message] });
          continue;
        }
      } else {
        const { data: created, error: insErr } = await supabase
          .from('colleges')
          .insert({
            ...corePayload,
            created_by: session.userId === 'demo-admin' ? null : session.userId,
          })
          .select('id')
          .single();
        if (insErr || !created) {
          failed.push({
            index: i,
            name: check.name,
            slug: check.slug,
            errors: [insErr?.message || 'Insert failed'],
          });
          continue;
        }
        collegeId = created.id;
        existingBySlug.set(parsed.slug.toLowerCase(), created.id);
      }

      const childErr = await syncCollegeChildRelations(
        supabase,
        collegeId!,
        rec as unknown as Record<string, unknown>,
        parsed.slug,
        targetStatus
      );

      if (childErr) {
        failed.push({
          index: i,
          name: check.name,
          slug: check.slug,
          errors: [`Saved core college, but child relations failed: ${childErr}`],
        });
        continue;
      }

      if (Array.isArray(rec.faqs) && rec.faqs.length > 0) {
        await supabase.from('faqs').delete().eq('college_id', collegeId!);
        await supabase.from('faqs').insert(
          rec.faqs.map((f, fIdx) => ({
            college_id: collegeId!,
            question: f.question,
            answer: f.answer,
            category: f.category || 'Admissions & Academics',
            display_order: fIdx,
            is_active: true,
          }))
        );
      }

      succeeded.push({
        index: i,
        id: collegeId!,
        name: parsed.name,
        slug: parsed.slug,
        action: actionType,
      });
    }

    await logActivity({
      adminId: session.userId,
      action: 'bulk import',
      module: 'colleges',
      metadata: { succeeded: succeeded.length, failed: failed.length },
    });

    return NextResponse.json({
      success: true,
      mode: 'commit',
      succeeded,
      failed,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Import failed' },
      { status: 500 }
    );
  }
}
