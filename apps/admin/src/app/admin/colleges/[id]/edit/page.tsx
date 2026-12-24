import React from 'react';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { PageHeader } from '@/components/ui/PageHeader';
import { isMissingTableError } from '@/lib/colleges/persistence';
import { CollegeForm, type CollegeFormInitialData } from '@/modules/colleges/CollegeForm';

export const dynamic = 'force-dynamic';

export default async function EditCollegePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin('colleges:write');
  const { id } = await params;

  const supabase = await createServerSupabaseClient();
  const { data: college, error } = await supabase
    .from('colleges')
    .select(
      `
      *,
      college_locations (*),
      college_courses (*),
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

  if (error || !college) {
    notFound();
  }

  const [{ data: seo }, medicalRes] = await Promise.all([
    supabase
      .from('seo_metadata')
      .select('*')
      .eq('entity_type', 'college')
      .eq('entity_id', id)
      .maybeSingle(),
    supabase
      .from('college_medical_details')
      .select('*')
      .eq('college_id', id)
      .maybeSingle(),
  ]);
  const med =
    medicalRes.error && isMissingTableError(medicalRes.error)
      ? null
      : (medicalRes.data ?? null);

  const loc = Array.isArray(college.college_locations)
    ? college.college_locations[0]
    : college.college_locations;

  const rawCourses = Array.isArray(college.college_courses) ? college.college_courses : [];
  const rawFees = Array.isArray(college.college_fees) ? college.college_fees : [];
  const rawAdmissions = Array.isArray(college.college_admissions) ? college.college_admissions : [];
  const rawPlacements = Array.isArray(college.college_placements) ? college.college_placements : [];
  const rawRankings = Array.isArray(college.college_rankings) ? college.college_rankings : [];

  const initialData: CollegeFormInitialData = {
    id: college.id,
    status: college.status,
    basic: {
      name: college.name ?? '',
      slug: college.slug ?? '',
      code: college.code ?? '',
      logo_url: college.logo_url ?? '',
      cover_image_url: college.cover_image_url ?? '',
      college_type: college.college_type ?? 'PRIVATE',
      category: college.category ?? '',
      established_year: college.established_year ? String(college.established_year) : '',
      official_website: college.official_website ?? '',
      contact_email: college.contact_email ?? '',
      contact_phone: college.contact_phone ?? '',
      affiliated_university: college.affiliated_university ?? '',
      accreditation: college.accreditation ?? '',
      is_featured: Boolean(college.is_featured),
      featured_rank: college.featured_rank != null ? String(college.featured_rank) : '',
      brochure_url: college.brochure_url ?? '',
    },
    location: {
      country: loc?.country ?? 'India',
      state: loc?.state ?? '',
      city: loc?.city ?? '',
      full_address: loc?.full_address ?? '',
      pin_code: loc?.pin_code ?? '',
      latitude: loc?.latitude != null ? String(loc.latitude) : '',
      longitude: loc?.longitude != null ? String(loc.longitude) : '',
      google_maps_url: loc?.google_maps_url ?? '',
    },
    overview: {
      short_description: college.short_description ?? '',
      full_description: college.full_description ?? '',
      about_college: college.about_college ?? '',
      key_highlights: college.key_highlights ?? '',
      mission: college.mission ?? '',
      vision: college.vision ?? '',
    },
    courses: rawCourses.map((cc: Record<string, unknown>) => ({
      id: String(cc.id ?? ''),
      course_id: String(cc.course_id ?? ''),
      degree: String(cc.degree ?? ''),
      specialization: String(cc.specialization ?? ''),
      duration: String(cc.duration ?? ''),
      eligibility: String(cc.eligibility ?? ''),
      entrance_exam: String(cc.entrance_exam ?? ''),
      total_seats: cc.total_seats != null ? String(cc.total_seats) : '',
      study_mode: String(cc.study_mode ?? ''),
      program_group: String(cc.program_group ?? ''),
      work_experience_required: String(cc.work_experience_required ?? ''),
      course_description: String(cc.course_description ?? ''),
      application_url: String(cc.application_url ?? ''),
      academic_year: String(cc.academic_year ?? ''),
    })),
    fees: rawFees.map((f: Record<string, unknown>) => ({
      id: String(f.id ?? ''),
      college_course_id: f.college_course_id ? String(f.college_course_id) : '',
      annual_fee: f.annual_fee != null ? String(f.annual_fee) : '',
      total_fee: f.total_fee != null ? String(f.total_fee) : '',
      currency: String(f.currency ?? 'INR'),
      fee_notes: String(f.fee_notes ?? ''),
      academic_year: String(f.academic_year ?? ''),
    })),
    admissions: rawAdmissions.map((adm: Record<string, unknown>) => ({
      id: String(adm.id ?? ''),
      academic_year: String(adm.academic_year ?? ''),
      notification_title: String(adm.notification_title ?? ''),
      admission_process: String(adm.admission_process ?? ''),
      eligibility_criteria: String(adm.eligibility_criteria ?? ''),
      entrance_exams: Array.isArray(adm.entrance_exams)
        ? adm.entrance_exams.join(', ')
        : '',
      application_start_date: String(adm.application_start_date ?? ''),
      application_end_date: String(adm.application_end_date ?? ''),
      application_url: String(adm.application_url ?? ''),
      counselling_details: String(adm.counselling_details ?? ''),
      required_documents: String(adm.required_documents ?? ''),
      status: String(adm.status ?? 'DRAFT'),
    })),
    placements: rawPlacements.map((plc: Record<string, unknown>) => ({
      id: String(plc.id ?? ''),
      average_package: plc.average_package != null ? String(plc.average_package) : '',
      median_package: plc.median_package != null ? String(plc.median_package) : '',
      highest_package: plc.highest_package != null ? String(plc.highest_package) : '',
      placement_percentage:
        plc.placement_percentage != null ? String(plc.placement_percentage) : '',
      top_recruiters: Array.isArray(plc.top_recruiters)
        ? plc.top_recruiters.join(', ')
        : '',
      placement_year: plc.placement_year != null ? String(plc.placement_year) : '',
      placement_report_url: String(plc.placement_report_url ?? ''),
    })),
    rankings: rawRankings.map((rnk: Record<string, unknown>) => ({
      id: String(rnk.id ?? ''),
      agency: String(rnk.agency ?? 'NIRF'),
      rank_position: String(rnk.rank_position ?? ''),
      ranking_year: rnk.ranking_year != null ? String(rnk.ranking_year) : '',
      accreditation: String(rnk.accreditation ?? ''),
      naac_grade: String(rnk.naac_grade ?? ''),
      nirf_ranking: rnk.nirf_ranking != null ? String(rnk.nirf_ranking) : '',
    })),
    facilities: (college.college_facilities ?? []).map((f: { name: string }) => f.name),
    medical_details: {
      medical_course_types: Array.isArray(med?.medical_course_types)
        ? med.medical_course_types.map(String)
        : [],
      mbbs_intake: med?.mbbs_intake != null ? String(med.mbbs_intake) : '',
      pg_seats: med?.pg_seats != null ? String(med.pg_seats) : '',
      neet_requirement: med?.neet_requirement ? String(med.neet_requirement) : '',
      counselling_authority: med?.counselling_authority ? String(med.counselling_authority) : '',
      counselling_process: med?.counselling_process ? String(med.counselling_process) : '',
      internship_details: med?.internship_details ? String(med.internship_details) : '',
      attached_hospital: med?.attached_hospital ? String(med.attached_hospital) : '',
      hospital_beds: med?.hospital_beds != null ? String(med.hospital_beds) : '',
      clinical_facilities: med?.clinical_facilities ? String(med.clinical_facilities) : '',
      medical_departments: Array.isArray(med?.medical_departments)
        ? med.medical_departments.map(String).join(', ')
        : '',
      recognized_by: med?.recognized_by ? String(med.recognized_by) : '',
    },
    gallery: (college.college_gallery ?? [])
      .sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order)
      .map((g: { id?: string; image_url: string; title?: string | null; caption?: string | null; sort_order?: number }) => ({
        id: g.id ? String(g.id) : undefined,
        image_url: g.image_url,
        title: g.title ?? '',
        caption: g.caption ?? '',
        sort_order: String(g.sort_order ?? 0),
      })),
    seo: {
      meta_title: seo?.meta_title ?? '',
      meta_description: seo?.meta_description ?? '',
      focus_keyword: seo?.focus_keyword ?? '',
      canonical_url: seo?.canonical_url ?? '',
      og_image_url: seo?.og_image_url ?? '',
      seo_slug: seo?.seo_slug ?? '',
    },
    verification: {
      information_source: college.information_source ?? '',
      source_url: college.source_url ?? '',
      last_verified_at: college.last_verified_at
        ? String(college.last_verified_at).slice(0, 10)
        : '',
      verification_status: college.verification_status ?? 'PENDING',
      internal_notes: college.internal_notes ?? '',
    },
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Edit: ${college.name}`}
        description="Update college profile, courses, fees, admissions, placements, rankings, gallery, and verification."
        breadcrumbs={[
          { label: 'Colleges', href: '/admin/colleges' },
          { label: college.name, href: `/admin/colleges/${college.id}` },
          { label: 'Edit' },
        ]}
      />
      <CollegeForm mode="edit" initialData={initialData} />
    </div>
  );
}
