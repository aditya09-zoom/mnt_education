import type { SupabaseClient } from '@supabase/supabase-js';

export interface CoursePayloadItem {
  id?: string;
  course_id?: string;
  course_slug?: string;
  degree?: string | null;
  specialization?: string | null;
  duration?: string | null;
  eligibility?: string | null;
  entrance_exam?: string | null;
  total_seats?: string | number | null;
  study_mode?: string | null;
  program_group?: string | null;
  work_experience_required?: string | null;
  course_description?: string | null;
  application_url?: string | null;
  academic_year?: string | null;
  annual_fee?: string | number | null;
  total_fee?: string | number | null;
}

export interface FeePayloadItem {
  id?: string;
  college_course_id?: string | null;
  course_index?: number | null;
  annual_fee?: string | number | null;
  total_fee?: string | number | null;
  currency?: string | null;
  fee_notes?: string | null;
  academic_year?: string | null;
}

export interface AdmissionPayloadItem {
  id?: string;
  academic_year?: string | null;
  notification_title?: string | null;
  admission_process?: string | null;
  eligibility_criteria?: string | null;
  entrance_exams?: string[] | string | null;
  application_start_date?: string | null;
  application_end_date?: string | null;
  application_url?: string | null;
  counselling_details?: string | null;
  required_documents?: string | null;
  status?: string | null;
}

export interface PlacementPayloadItem {
  id?: string;
  placement_year?: string | number | null;
  average_package?: string | number | null;
  median_package?: string | number | null;
  highest_package?: string | number | null;
  placement_percentage?: string | number | null;
  top_recruiters?: string[] | string | null;
  placement_report_url?: string | null;
}

export interface RankingPayloadItem {
  id?: string;
  agency?: string | null;
  rank_position?: string | null;
  ranking_year?: string | number | null;
  accreditation?: string | null;
  naac_grade?: string | null;
  nirf_ranking?: string | number | null;
}

export interface GalleryPayloadItem {
  id?: string;
  image_url: string;
  title?: string | null;
  caption?: string | null;
  sort_order?: string | number | null;
}

export interface MedicalDetailsPayloadItem {
  medical_course_types?: string[] | string | null;
  mbbs_intake?: string | number | null;
  pg_seats?: string | number | null;
  neet_requirement?: string | null;
  counselling_authority?: string | null;
  counselling_process?: string | null;
  internship_details?: string | null;
  attached_hospital?: string | null;
  hospital_beds?: string | number | null;
  clinical_facilities?: string | null;
  medical_departments?: string[] | string | null;
  recognized_by?: string | null;
}

export function isMissingTableError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  if (error.code === '42P01' || error.code === 'PGRST205') return true;
  const msg = (error.message ?? '').toLowerCase();
  return msg.includes('does not exist') || msg.includes('could not find the table');
}

export function isMissingColumnError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  if (error.code === '42703' || error.code === 'PGRST204') return true;
  const msg = (error.message ?? '').toLowerCase();
  return msg.includes('column') && (msg.includes('does not exist') || msg.includes('could not find'));
}

function toNum(v: unknown): number | null {
  if (v === '' || v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function toStrArray(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((s) => String(s).trim()).filter(Boolean);
  if (typeof v === 'string') {
    return v
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function hasAnyValue(obj: Record<string, unknown>): boolean {
  return Object.entries(obj).some(([k, v]) => {
    if (k === 'id' || k === 'status') return false;
    if (Array.isArray(v)) return v.length > 0;
    return Boolean(v);
  });
}

/**
 * Safely synchronizes college_courses and college_fees without cascading
 * destructive deletes onto existing fee records.
 */
export async function syncCoursesAndFees(
  supabase: SupabaseClient,
  collegeId: string,
  coursesInput: unknown,
  feesInput: unknown
): Promise<string | null> {
  const indexToCourseId = new Map<number, string>();

  if (Array.isArray(coursesInput)) {
    const rawItems = coursesInput as CoursePayloadItem[];
    const slugSet = [...new Set(rawItems.map((c) => c.course_slug).filter(Boolean) as string[])];
    const slugToCourseId = new Map<string, string>();
    if (slugSet.length > 0) {
      const { data: courseLookup } = await supabase
        .from('courses')
        .select('id, slug')
        .in('slug', slugSet);
      for (const row of courseLookup ?? []) {
        slugToCourseId.set(String(row.slug), String(row.id));
      }
    }

    const items = rawItems
      .map((c) => ({
        ...c,
        course_id: c.course_id || (c.course_slug ? slugToCourseId.get(c.course_slug) || '' : ''),
      }))
      .filter((c) => Boolean(c.course_id));

    const { data: existingRows, error: fetchErr } = await supabase
      .from('college_courses')
      .select('id')
      .eq('college_id', collegeId);

    if (fetchErr) return fetchErr.message;

    const existingIds = new Set((existingRows ?? []).map((r) => String(r.id)));
    const keptIds = new Set<string>();

    for (let idx = 0; idx < items.length; idx++) {
      const item = items[idx];
      const coreCoursePayload = {
        college_id: collegeId,
        course_id: item.course_id,
        degree: item.degree || null,
        specialization: item.specialization || null,
        duration: item.duration || null,
        eligibility: item.eligibility || null,
        entrance_exam: item.entrance_exam || null,
        total_seats: toNum(item.total_seats),
        study_mode: item.study_mode || null,
      };
      const extendedCoursePayload = {
        ...coreCoursePayload,
        program_group: item.program_group || null,
        work_experience_required: item.work_experience_required || null,
        course_description: item.course_description || null,
        application_url: item.application_url || null,
        academic_year: item.academic_year || null,
      };

      if (item.id && existingIds.has(item.id)) {
        let { error: updErr } = await supabase
          .from('college_courses')
          .update(extendedCoursePayload)
          .eq('id', item.id)
          .eq('college_id', collegeId);
        if (updErr && isMissingColumnError(updErr)) {
          ({ error: updErr } = await supabase
            .from('college_courses')
            .update(coreCoursePayload)
            .eq('id', item.id)
            .eq('college_id', collegeId));
        }
        if (updErr) return updErr.message;
        keptIds.add(item.id);
        indexToCourseId.set(idx, item.id);
      } else {
        let { data: inserted, error: insErr } = await supabase
          .from('college_courses')
          .insert(extendedCoursePayload)
          .select('id')
          .single();
        if (insErr && isMissingColumnError(insErr)) {
          ({ data: inserted, error: insErr } = await supabase
            .from('college_courses')
            .insert(coreCoursePayload)
            .select('id')
            .single());
        }
        if (insErr || !inserted) return insErr?.message || 'Failed to save college course';
        keptIds.add(inserted.id);
        indexToCourseId.set(idx, inserted.id);
      }
    }

    const toDelete = [...existingIds].filter((id) => !keptIds.has(id));
    if (toDelete.length > 0) {
      const { error: delErr } = await supabase
        .from('college_courses')
        .delete()
        .in('id', toDelete)
        .eq('college_id', collegeId);
      if (delErr) return delErr.message;
    }

    // Legacy inline fees support when explicit fees array is omitted
    if (!Array.isArray(feesInput)) {
      for (let idx = 0; idx < items.length; idx++) {
        const item = items[idx];
        const ccId = indexToCourseId.get(idx);
        const annual = toNum(item.annual_fee);
        const total = toNum(item.total_fee);
        if (ccId && (annual !== null || total !== null)) {
          const { data: existingFee } = await supabase
            .from('college_fees')
            .select('id')
            .eq('college_id', collegeId)
            .eq('college_course_id', ccId)
            .limit(1)
            .maybeSingle();

          if (existingFee?.id) {
            await supabase
              .from('college_fees')
              .update({ annual_fee: annual, total_fee: total })
              .eq('id', existingFee.id);
          } else {
            await supabase.from('college_fees').insert({
              college_id: collegeId,
              college_course_id: ccId,
              annual_fee: annual,
              total_fee: total,
            });
          }
        }
      }
    }
  }

  if (Array.isArray(feesInput)) {
    const feeItems = (feesInput as FeePayloadItem[]).filter(
      (f) =>
        toNum(f.annual_fee) !== null ||
        toNum(f.total_fee) !== null ||
        Boolean(f.fee_notes?.trim())
    );

    const { data: existingFees, error: feeFetchErr } = await supabase
      .from('college_fees')
      .select('id')
      .eq('college_id', collegeId);
    if (feeFetchErr) return feeFetchErr.message;

    const existingFeeIds = new Set((existingFees ?? []).map((r) => String(r.id)));
    const keptFeeIds = new Set<string>();

    for (const f of feeItems) {
      const resolvedCourseId =
        f.college_course_id ||
        (f.course_index != null ? indexToCourseId.get(f.course_index) ?? null : null);

      const coreFeePayload = {
        college_id: collegeId,
        college_course_id: resolvedCourseId,
        annual_fee: toNum(f.annual_fee),
        total_fee: toNum(f.total_fee),
        currency: (f.currency || 'INR').trim() || 'INR',
        fee_notes: f.fee_notes || null,
      };
      const extendedFeePayload = {
        ...coreFeePayload,
        academic_year: f.academic_year || null,
      };

      if (f.id && existingFeeIds.has(f.id)) {
        let { error: updErr } = await supabase
          .from('college_fees')
          .update(extendedFeePayload)
          .eq('id', f.id)
          .eq('college_id', collegeId);
        if (updErr && isMissingColumnError(updErr)) {
          ({ error: updErr } = await supabase
            .from('college_fees')
            .update(coreFeePayload)
            .eq('id', f.id)
            .eq('college_id', collegeId));
        }
        if (updErr) return updErr.message;
        keptFeeIds.add(f.id);
      } else {
        let { data: inserted, error: insErr } = await supabase
          .from('college_fees')
          .insert(extendedFeePayload)
          .select('id')
          .single();
        if (insErr && isMissingColumnError(insErr)) {
          ({ data: inserted, error: insErr } = await supabase
            .from('college_fees')
            .insert(coreFeePayload)
            .select('id')
            .single());
        }
        if (insErr || !inserted) return insErr?.message || 'Failed to save fee record';
        keptFeeIds.add(inserted.id);
      }
    }

    const feesToDelete = [...existingFeeIds].filter((id) => !keptFeeIds.has(id));
    if (feesToDelete.length > 0) {
      const { error: delErr } = await supabase
        .from('college_fees')
        .delete()
        .in('id', feesToDelete)
        .eq('college_id', collegeId);
      if (delErr) return delErr.message;
    }
  }

  return null;
}

async function syncMultiChildRows<T extends { id?: string }>(
  supabase: SupabaseClient,
  table: string,
  collegeId: string,
  rawItems: T[],
  mapRow: (item: T) => Record<string, unknown>
): Promise<string | null> {
  const { data: existingRows, error: fetchErr } = await supabase
    .from(table)
    .select('id')
    .eq('college_id', collegeId);
  if (fetchErr) return fetchErr.message;

  const existingIds = new Set((existingRows ?? []).map((r) => String(r.id)));
  const keptIds = new Set<string>();

  for (const item of rawItems) {
    const payload = { college_id: collegeId, ...mapRow(item) };
    if (item.id && existingIds.has(item.id)) {
      const { error: updErr } = await supabase
        .from(table)
        .update(payload)
        .eq('id', item.id)
        .eq('college_id', collegeId);
      if (updErr) return updErr.message;
      keptIds.add(item.id);
    } else {
      const { data: inserted, error: insErr } = await supabase
        .from(table)
        .insert(payload)
        .select('id')
        .single();
      if (insErr || !inserted) return insErr?.message || `Failed to save ${table}`;
      keptIds.add(inserted.id);
    }
  }

  const toDelete = [...existingIds].filter((id) => !keptIds.has(id));
  if (toDelete.length > 0) {
    const { error: delErr } = await supabase
      .from(table)
      .delete()
      .in('id', toDelete)
      .eq('college_id', collegeId);
    if (delErr) return delErr.message;
  }

  return null;
}

export async function syncCollegeChildRelations(
  supabase: SupabaseClient,
  collegeId: string,
  body: Record<string, unknown>,
  fallbackSlug: string,
  collegeStatus: string
): Promise<string | null> {
  // 1. Location (1:1 upsert)
  const loc = body.location as Record<string, unknown> | undefined;
  if (loc && loc.state && loc.city) {
    const { error } = await supabase.from('college_locations').upsert(
      {
        college_id: collegeId,
        country: (loc.country as string) || 'India',
        state: String(loc.state),
        city: String(loc.city),
        full_address: (loc.full_address as string) || null,
        pin_code: (loc.pin_code as string) || null,
        latitude: toNum(loc.latitude),
        longitude: toNum(loc.longitude),
        google_maps_url: (loc.google_maps_url as string) || null,
      },
      { onConflict: 'college_id' }
    );
    if (error) return error.message;
  }

  // 2. Courses & Fees (safe diff/update without cascading fee loss)
  const coursesErr = await syncCoursesAndFees(supabase, collegeId, body.courses, body.fees);
  if (coursesErr) return coursesErr;

  // 3. Admissions (multi-record or legacy single object)
  const rawAdmissions = Array.isArray(body.admissions)
    ? (body.admissions as AdmissionPayloadItem[])
    : body.admission && hasAnyValue(body.admission as Record<string, unknown>)
      ? [body.admission as AdmissionPayloadItem]
      : null;

  if (rawAdmissions !== null) {
    const filtered = rawAdmissions.filter((a) =>
      hasAnyValue(a as unknown as Record<string, unknown>)
    );
    const err = await syncMultiChildRows(
      supabase,
      'college_admissions',
      collegeId,
      filtered,
      (a) => ({
        academic_year: a.academic_year || null,
        notification_title: a.notification_title || null,
        admission_process: a.admission_process || null,
        eligibility_criteria: a.eligibility_criteria || null,
        entrance_exams: toStrArray(a.entrance_exams),
        application_start_date: a.application_start_date || null,
        application_end_date: a.application_end_date || null,
        application_url: a.application_url || null,
        counselling_details: a.counselling_details || null,
        required_documents: a.required_documents || null,
        status: a.status || collegeStatus || 'DRAFT',
      })
    );
    if (err) return err;
  }

  // 4. Placements (multi-record or legacy single object)
  const rawPlacements = Array.isArray(body.placements)
    ? (body.placements as PlacementPayloadItem[])
    : body.placements && hasAnyValue(body.placements as Record<string, unknown>)
      ? [body.placements as PlacementPayloadItem]
      : null;

  if (rawPlacements !== null) {
    const filtered = rawPlacements.filter((p) =>
      hasAnyValue(p as unknown as Record<string, unknown>)
    );
    const err = await syncMultiChildRows(
      supabase,
      'college_placements',
      collegeId,
      filtered,
      (p) => ({
        placement_year: toNum(p.placement_year),
        average_package: toNum(p.average_package),
        median_package: toNum(p.median_package),
        highest_package: toNum(p.highest_package),
        placement_percentage: toNum(p.placement_percentage),
        top_recruiters: toStrArray(p.top_recruiters),
        placement_report_url: p.placement_report_url || null,
      })
    );
    if (err) return err;
  }

  // 5. Rankings (multi-record or legacy single object)
  const rawRankings = Array.isArray(body.rankings)
    ? (body.rankings as RankingPayloadItem[])
    : body.rankings &&
        ((body.rankings as RankingPayloadItem).agency ||
          (body.rankings as RankingPayloadItem).naac_grade ||
          (body.rankings as RankingPayloadItem).nirf_ranking)
      ? [body.rankings as RankingPayloadItem]
      : null;

  if (rawRankings !== null) {
    const filtered = rawRankings.filter(
      (r) =>
        Boolean(r.agency?.trim()) ||
        Boolean(r.rank_position?.trim()) ||
        Boolean(r.naac_grade?.trim()) ||
        toNum(r.nirf_ranking) !== null
    );
    const err = await syncMultiChildRows(
      supabase,
      'college_rankings',
      collegeId,
      filtered,
      (r) => ({
        agency: (r.agency || 'NIRF').trim() || 'NIRF',
        rank_position:
          (r.rank_position || '').trim() ||
          (r.nirf_ranking != null ? String(r.nirf_ranking) : 'Ranked'),
        ranking_year: toNum(r.ranking_year),
        accreditation: r.accreditation || null,
        naac_grade: r.naac_grade || null,
        nirf_ranking: toNum(r.nirf_ranking),
      })
    );
    if (err) return err;
  }

  // 6. Facilities
  if (Array.isArray(body.facilities)) {
    const { error: delErr } = await supabase
      .from('college_facilities')
      .delete()
      .eq('college_id', collegeId);
    if (delErr) return delErr.message;

    if (body.facilities.length > 0) {
      const { error: insErr } = await supabase.from('college_facilities').insert(
        body.facilities.map((name: string) => ({
          college_id: collegeId,
          name,
          is_available: true,
        }))
      );
      if (insErr) return insErr.message;
    }
  }

  // 7. Gallery
  if (Array.isArray(body.gallery)) {
    const galleryItems = (body.gallery as GalleryPayloadItem[]).filter((g) =>
      Boolean(g.image_url)
    );
    const err = await syncMultiChildRows(
      supabase,
      'college_gallery',
      collegeId,
      galleryItems,
      (g) => ({
        image_url: g.image_url,
        title: g.title || null,
        caption: g.caption || null,
        sort_order: toNum(g.sort_order) ?? 0,
      })
    );
    if (err) return err;
  }

  // 8. SEO Metadata
  const seo = body.seo as Record<string, unknown> | undefined;
  if (seo && hasAnyValue(seo)) {
    const { error } = await supabase.from('seo_metadata').upsert(
      {
        entity_type: 'college',
        entity_id: collegeId,
        meta_title: (seo.meta_title as string) || null,
        meta_description: (seo.meta_description as string) || null,
        focus_keyword: (seo.focus_keyword as string) || null,
        canonical_url: (seo.canonical_url as string) || null,
        og_image_url: (seo.og_image_url as string) || null,
        seo_slug: (seo.seo_slug as string) || fallbackSlug,
      },
      { onConflict: 'entity_type,entity_id' }
    );
    if (error) return error.message;
  }

  // 9. Optional Medical Details (1:1 upsert, safely skipped if migration not yet applied)
  const med = body.medical_details as MedicalDetailsPayloadItem | undefined;
  if (med && hasAnyValue(med as unknown as Record<string, unknown>)) {
    const { error: medErr } = await supabase.from('college_medical_details').upsert(
      {
        college_id: collegeId,
        medical_course_types: toStrArray(med.medical_course_types),
        mbbs_intake: toNum(med.mbbs_intake),
        pg_seats: toNum(med.pg_seats),
        neet_requirement: med.neet_requirement || null,
        counselling_authority: med.counselling_authority || null,
        counselling_process: med.counselling_process || null,
        internship_details: med.internship_details || null,
        attached_hospital: med.attached_hospital || null,
        hospital_beds: toNum(med.hospital_beds),
        clinical_facilities: med.clinical_facilities || null,
        medical_departments: toStrArray(med.medical_departments),
        recognized_by: med.recognized_by || null,
      },
      { onConflict: 'college_id' }
    );
    if (medErr && !isMissingTableError(medErr)) {
      return medErr.message;
    }
  }

  return null;
}
