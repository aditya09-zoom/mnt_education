import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Edit, ExternalLink, FileDown, MapPin, Star } from 'lucide-react';
import { requireAdmin } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { AdminCollegeImage } from '@/components/ui/AdminCollegeImage';
import { isMissingTableError } from '@/lib/colleges/persistence';
import { formatCurrencyINR, formatDateShort } from '@shared/utils';

export const dynamic = 'force-dynamic';

export default async function CollegeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin('colleges:read');
  const { id } = await params;

  const supabase = await createServerSupabaseClient();
  const { data: college, error } = await supabase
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
      college_gallery (*),
      college_scholarships (id, name, scholarship_type, status)
    `
    )
    .eq('id', id)
    .is('deleted_at', null)
    .single();

  if (error || !college) {
    notFound();
  }

  const [{ data: ratingStats }, medicalRes] = await Promise.all([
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

  const loc = Array.isArray(college.college_locations)
    ? college.college_locations[0]
    : college.college_locations;

  const courses = Array.isArray(college.college_courses) ? college.college_courses : [];
  const fees = Array.isArray(college.college_fees) ? college.college_fees : [];
  const admissions = Array.isArray(college.college_admissions) ? college.college_admissions : [];
  const placements = Array.isArray(college.college_placements) ? college.college_placements : [];
  const rankings = Array.isArray(college.college_rankings) ? college.college_rankings : [];
  const facilities = Array.isArray(college.college_facilities) ? college.college_facilities : [];
  const gallery = (Array.isArray(college.college_gallery) ? college.college_gallery : []).sort(
    (a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order
  );
  const scholarships = Array.isArray(college.college_scholarships)
    ? college.college_scholarships
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={college.name}
        description={
          loc ? `${loc.city}, ${loc.state}, ${loc.country}` : 'Location not set'
        }
        breadcrumbs={[
          { label: 'Colleges', href: '/admin/colleges' },
          { label: college.name },
        ]}
        actions={
          <div className="flex items-center gap-2">
            {college.brochure_url && (
              <a
                href={college.brochure_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-navy hover:bg-brand-bg"
              >
                <FileDown className="h-3.5 w-3.5" /> Brochure
              </a>
            )}
            <Link
              href={`/admin/colleges/${college.id}/edit`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Edit className="h-3.5 w-3.5" /> Edit College
            </Link>
          </div>
        }
      />

      {/* Core Overview Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-brand-border bg-white p-5 shadow-card space-y-4">
          <div className="flex items-center gap-3.5 pb-1">
            <AdminCollegeImage
              src={college.logo_url}
              alt={`${college.name} logo`}
              collegeName={college.name}
              variant="logo"
              className="h-14 w-14 rounded-xl"
            />
            <div className="min-w-0">
              <p className="text-sm font-bold text-brand-navy truncate">{college.name}</p>
              <p className="text-xs text-brand-secondary">
                {college.logo_url ? 'Official college logo configured' : 'No college logo uploaded yet'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={college.status} />
            <StatusBadge status={college.verification_status} />
            {college.category && (
              <span className="rounded-full bg-brand-light-blue border border-brand-blue/20 px-2.5 py-0.5 text-xs font-semibold text-brand-blue">
                {college.category}
              </span>
            )}
            {college.is_featured && (
              <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                Featured{college.featured_rank != null ? ` #${college.featured_rank}` : ''}
              </span>
            )}
            {ratingStats && ratingStats.review_count > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                {Number(ratingStats.average_rating).toFixed(1)} ({ratingStats.review_count} approved reviews)
              </span>
            )}
          </div>

          <p className="text-sm text-brand-secondary">
            {college.short_description || 'No short description added yet.'}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs">
            <div>
              <span className="text-brand-secondary block">Type / Ownership</span>
              <span className="font-semibold text-brand-navy">
                {college.college_type?.replace(/_/g, ' ')}
              </span>
            </div>
            {medicalDetails?.mbbs_intake != null && (
              <div>
                <span className="text-brand-secondary block">MBBS Seats / Hospital</span>
                <span className="font-semibold text-brand-navy">
                  {medicalDetails.mbbs_intake} Seats
                  {medicalDetails.hospital_beds ? ` • ${medicalDetails.hospital_beds} Beds` : ''}
                </span>
              </div>
            )}
            <div>
              <span className="text-brand-secondary block">Established</span>
              <span className="font-semibold text-brand-navy">
                {college.established_year || '—'}
              </span>
            </div>
            <div>
              <span className="text-brand-secondary block">Accreditation</span>
              <span className="font-semibold text-brand-navy">
                {college.accreditation || '—'}
              </span>
            </div>
            <div>
              <span className="text-brand-secondary block">Affiliated University</span>
              <span className="font-semibold text-brand-navy">
                {college.affiliated_university || '—'}
              </span>
            </div>
            <div>
              <span className="text-brand-secondary block">Slug</span>
              <span className="font-semibold text-brand-navy">{college.slug}</span>
            </div>
            <div>
              <span className="text-brand-secondary block">Last Updated</span>
              <span className="font-semibold text-brand-navy">
                {formatDateShort(college.updated_at)}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card space-y-3 text-xs">
          <h3 className="text-sm font-semibold text-brand-navy flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-brand-blue" /> Location & Contact
          </h3>
          <p className="text-brand-secondary">{loc?.full_address || 'No full address'}</p>
          <p className="text-brand-navy font-medium">
            {[loc?.city, loc?.state, loc?.pin_code].filter(Boolean).join(', ') || '—'}
          </p>
          <div className="pt-2 space-y-2 border-t border-brand-border">
            <span className="text-brand-secondary block font-medium">Campus / Hero Image</span>
            {college.cover_image_url ? (
              <AdminCollegeImage
                src={college.cover_image_url}
                alt={`Campus of ${college.name}`}
                collegeName={college.name}
                variant="campus"
                className="h-28 w-full rounded-lg"
              />
            ) : (
              <div className="rounded-lg border border-dashed border-amber-300 bg-amber-50/70 px-3 py-2.5 text-amber-800">
                Missing hero photograph —{' '}
                <Link
                  href={`/admin/colleges/${college.id}/edit`}
                  className="font-semibold underline"
                >
                  upload in Edit College
                </Link>
              </div>
            )}
          </div>
          <div className="pt-2 space-y-1 border-t border-brand-border">
            <p>
              <span className="text-brand-secondary">Email:</span>{' '}
              {college.contact_email || '—'}
            </p>
            <p>
              <span className="text-brand-secondary">Phone:</span>{' '}
              {college.contact_phone || '—'}
            </p>
            {college.official_website && (
              <a
                href={college.official_website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-brand-blue hover:underline pt-1"
              >
                Official Website <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Courses & Fees */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card space-y-3">
          <h3 className="text-sm font-semibold text-brand-navy">
            Courses Offered ({courses.length})
          </h3>
          {courses.length === 0 ? (
            <p className="text-xs text-brand-secondary">No courses associated yet.</p>
          ) : (
            <div className="divide-y divide-brand-border text-xs">
              {courses.map((cc: Record<string, unknown>) => {
                const course = cc.courses as { name?: string; degree?: string } | null;
                return (
                  <div key={String(cc.id)} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-brand-navy">
                        {course?.name || String(cc.degree || 'Course')}
                        {cc.specialization ? ` — ${cc.specialization}` : ''}
                      </p>
                      <p className="text-brand-secondary">
                        {[cc.duration, cc.study_mode, cc.total_seats != null ? `${cc.total_seats} seats` : null]
                          .filter(Boolean)
                          .join(' • ') || '—'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card space-y-3">
          <h3 className="text-sm font-semibold text-brand-navy">
            Fee Records ({fees.length})
          </h3>
          {fees.length === 0 ? (
            <p className="text-xs text-brand-secondary">No fee records added yet.</p>
          ) : (
            <div className="divide-y divide-brand-border text-xs">
              {fees.map((f: Record<string, unknown>) => (
                <div key={String(f.id)} className="py-2.5 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-brand-navy">
                      Annual: {formatCurrencyINR(f.annual_fee != null ? Number(f.annual_fee) : null)} • Total:{' '}
                      {formatCurrencyINR(f.total_fee != null ? Number(f.total_fee) : null)}
                    </p>
                    {Boolean(f.fee_notes) && (
                      <p className="text-brand-secondary">{String(f.fee_notes)}</p>
                    )}
                  </div>
                  <span className="text-brand-secondary">{String(f.currency || 'INR')}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Admissions, Placements, Rankings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card space-y-3">
          <h3 className="text-sm font-semibold text-brand-navy">
            Admissions ({admissions.length})
          </h3>
          {admissions.length === 0 ? (
            <p className="text-xs text-brand-secondary">No admission cycles.</p>
          ) : (
            <div className="space-y-2.5 text-xs">
              {admissions.map((a: Record<string, unknown>) => (
                <div key={String(a.id)} className="rounded-lg bg-brand-bg/50 p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-brand-navy">
                      {String(a.academic_year || a.notification_title || 'Admission Cycle')}
                    </span>
                    <StatusBadge status={String(a.status || 'DRAFT')} />
                  </div>
                  <p className="text-brand-secondary">
                    Window: {formatDateShort(a.application_start_date as string)} –{' '}
                    {formatDateShort(a.application_end_date as string)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card space-y-3">
          <h3 className="text-sm font-semibold text-brand-navy">
            Placements ({placements.length})
          </h3>
          {placements.length === 0 ? (
            <p className="text-xs text-brand-secondary">No placement records.</p>
          ) : (
            <div className="space-y-2.5 text-xs">
              {placements.map((p: Record<string, unknown>) => (
                <div key={String(p.id)} className="rounded-lg bg-brand-bg/50 p-3 space-y-1">
                  <p className="font-semibold text-brand-navy">
                    Year {String(p.placement_year || '—')}
                  </p>
                  <p className="text-brand-secondary">
                    Avg: {formatCurrencyINR(p.average_package != null ? Number(p.average_package) : null)} • High:{' '}
                    {formatCurrencyINR(p.highest_package != null ? Number(p.highest_package) : null)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card space-y-3">
          <h3 className="text-sm font-semibold text-brand-navy">
            Rankings ({rankings.length})
          </h3>
          {rankings.length === 0 ? (
            <p className="text-xs text-brand-secondary">No rankings added.</p>
          ) : (
            <div className="space-y-2.5 text-xs">
              {rankings.map((r: Record<string, unknown>) => (
                <div key={String(r.id)} className="rounded-lg bg-brand-bg/50 p-3 space-y-1">
                  <p className="font-semibold text-brand-navy">
                    {String(r.agency)} — #{String(r.rank_position)}{' '}
                    {r.ranking_year ? `(${r.ranking_year})` : ''}
                  </p>
                  <p className="text-brand-secondary">
                    NAAC: {String(r.naac_grade || '—')} • NIRF: {String(r.nirf_ranking ?? '—')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Facilities, Scholarships, Gallery */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card space-y-3">
          <h3 className="text-sm font-semibold text-brand-navy">
            Facilities ({facilities.length}) & Scholarships ({scholarships.length})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {facilities.map((f: { id: string; name: string }) => (
              <span
                key={f.id}
                className="rounded-full bg-brand-light-blue px-2.5 py-0.5 text-xs font-medium text-brand-blue"
              >
                {f.name}
              </span>
            ))}
          </div>
          {scholarships.length > 0 && (
            <div className="pt-2 border-t border-brand-border space-y-1.5 text-xs">
              {scholarships.map((s: { id: string; name: string; status: string }) => (
                <div key={s.id} className="flex items-center justify-between">
                  <span className="font-medium text-brand-navy">{s.name}</span>
                  <StatusBadge status={s.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card space-y-3">
          <h3 className="text-sm font-semibold text-brand-navy">
            Gallery ({gallery.length})
          </h3>
          {gallery.length === 0 ? (
            <p className="text-xs text-brand-secondary">No gallery images uploaded.</p>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {gallery.slice(0, 6).map((g: { id: string; image_url: string; title?: string | null; caption?: string | null }) => (
                <div key={g.id} className="space-y-1">
                  <AdminCollegeImage
                    src={g.image_url}
                    alt={g.title || g.caption || 'Campus image'}
                    collegeName={college.name}
                    variant="gallery"
                    className="h-20 w-full rounded-lg"
                  />
                  {g.title && (
                    <p className="text-[11px] font-medium text-brand-navy truncate">
                      {g.title}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
