import Link from 'next/link';
import {
  MapPin,
  Building2,
  Award,
  BookOpen,
  IndianRupee,
  Briefcase,
  Star,
  ArrowRight,
  ExternalLink,
  Download,
} from 'lucide-react';
import type { CollegeListItem } from '@/lib/colleges/types';
import { formatCollegeType, formatFeeAmount, formatPackageINR } from '@/lib/colleges/format';

export function CollegeCard({ college }: { college: CollegeListItem }) {
  const locationText = college.location
    ? [college.location.city, college.location.state].filter(Boolean).join(', ')
    : null;

  const startingFeeText = formatFeeAmount(
    college.starting_annual_fee,
    college.fee_currency
  );
  const avgPkgText = formatPackageINR(college.latest_placement?.average_package);
  const hasVerifiedRating =
    college.rating.review_count > 0 && college.rating.average_rating != null;

  const visibleCourses = college.courses.slice(0, 3);
  const remainingCourses = Math.max(0, college.courses.length - visibleCourses.length);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition hover:border-brand/30 hover:shadow-md">
      {/* Optional Cover Banner */}
      {college.cover_image_url && (
        <div className="relative h-36 w-full overflow-hidden bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={college.cover_image_url}
            alt={`${college.name} campus`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
          />
          {college.is_featured && (
            <span className="absolute left-3 top-3 rounded-full bg-navy/90 px-2.5 py-0.5 text-[11px] font-semibold text-gold backdrop-blur-sm">
              Featured
            </span>
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        {/* Top Row: Logo + Title + Rating */}
        <div className="flex items-start gap-3.5">
          {college.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={college.logo_url}
              alt={`${college.name} logo`}
              loading="lazy"
              className="h-14 w-14 shrink-0 rounded-xl border border-slate-200 bg-white object-contain p-1"
            />
          ) : (
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl border border-slate-200 bg-tint text-brand">
              <Building2 size={24} aria-hidden="true" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h3 className="text-base font-bold leading-snug text-navy sm:text-lg">
                <Link
                  href={`/colleges/${college.slug}`}
                  className="hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
                >
                  {college.name}
                </Link>
              </h3>

              {hasVerifiedRating && (
                <span
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800"
                  aria-label={`Rated ${college.rating.average_rating?.toFixed(1)} out of 5 from ${college.rating.review_count} verified reviews`}
                >
                  <Star size={12} className="fill-gold text-gold" aria-hidden="true" />
                  {college.rating.average_rating?.toFixed(1)}
                  <span className="font-normal text-amber-700">
                    ({college.rating.review_count})
                  </span>
                </span>
              )}
            </div>

            {locationText && (
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-600 sm:text-sm">
                <MapPin size={13} className="shrink-0 text-brand" aria-hidden="true" />
                <span className="truncate">{locationText}</span>
              </p>
            )}
          </div>
        </div>

        {/* Metadata Badges: Type, Accreditation, Featured (when no cover) */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {!college.cover_image_url && college.is_featured && (
            <span className="rounded-md bg-navy px-2 py-0.5 text-[11px] font-semibold text-gold">
              Featured
            </span>
          )}
          <span className="rounded-md bg-tint px-2.5 py-0.5 text-xs font-semibold text-brand">
            {formatCollegeType(college.college_type)}
          </span>
          {college.accreditation && (
            <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700">
              <Award size={12} className="text-brand" aria-hidden="true" />
              {college.accreditation}
            </span>
          )}
          {college.established_year && (
            <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-600">
              Est. {college.established_year}
            </span>
          )}
        </div>

        {/* Available Courses */}
        {visibleCourses.length > 0 && (
          <div className="mt-4 border-t border-slate-100 pt-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <BookOpen size={13} className="text-brand" aria-hidden="true" />
              <span>Courses Offered</span>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {visibleCourses.map((c) => (
                <span
                  key={c.id}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-1 text-xs font-medium text-navy"
                >
                  {c.degree || c.name}
                  {c.specialization ? ` (${c.specialization})` : ''}
                </span>
              ))}
              {remainingCourses > 0 && (
                <span className="rounded-lg bg-tint px-2.5 py-1 text-xs font-semibold text-brand">
                  +{remainingCourses} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Key Metrics Row (Fees & Placements — hide unavailable fields cleanly) */}
        {(startingFeeText || avgPkgText) && (
          <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3">
            {startingFeeText && (
              <div>
                <dt className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                  <IndianRupee size={11} className="text-brand" aria-hidden="true" />
                  Starting Annual Fee
                </dt>
                <dd className="mt-0.5 text-sm font-bold text-navy">
                  {startingFeeText}
                  <span className="text-xs font-normal text-slate-500"> / yr</span>
                </dd>
              </div>
            )}
            {avgPkgText && (
              <div>
                <dt className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                  <Briefcase size={11} className="text-brand" aria-hidden="true" />
                  Avg. Package
                  {college.latest_placement?.placement_year
                    ? ` (${college.latest_placement.placement_year})`
                    : ''}
                </dt>
                <dd className="mt-0.5 text-sm font-bold text-navy">{avgPkgText}</dd>
              </div>
            )}
          </dl>
        )}

        {/* Actions */}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          <Link
            href={`/colleges/${college.slug}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
          >
            View College Details
            <ArrowRight size={15} aria-hidden="true" />
          </Link>

          {college.brochure_url && (
            <a
              href={college.brochure_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-navy transition hover:border-brand hover:text-brand"
              aria-label={`Download brochure for ${college.name}`}
            >
              <Download size={14} aria-hidden="true" />
              Brochure
            </a>
          )}

          {college.application_url && (
            <a
              href={college.application_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-brand/25 bg-tint px-3 py-2.5 text-xs font-semibold text-brand transition hover:bg-brand hover:text-white"
              aria-label={`Apply to ${college.name}`}
            >
              Apply
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
