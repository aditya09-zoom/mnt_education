import Link from 'next/link';
import type { CollegeListItem } from '@/lib/colleges/types';
import { formatCollegeType, formatFeeAmount, formatPackageINR } from '@/lib/colleges/format';
import { CompareToggleButton, WishlistButton } from './CollegeCardActions';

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
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-mmt-green/35 hover:shadow-md">
      {/* Optional Cover Banner */}
      {college.cover_image_url && (
        <div className="relative h-44 w-full overflow-hidden bg-mmt-neutral">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={college.cover_image_url}
            alt={`Campus building of ${college.name}${college.location?.city ? `, ${college.location.city}` : ''}.`}
            loading="lazy"
            className="h-full w-full object-cover object-center transition duration-300 group-hover:scale-[1.02]"
          />
          {college.is_featured && (
            <span className="absolute left-3 top-3 rounded-full border border-mmt-gold/60 bg-mmt-green/95 px-2.5 py-0.5 text-[11px] font-semibold text-mmt-gold-soft backdrop-blur-sm">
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
              width={56}
              height={56}
              loading="lazy"
              className="h-14 w-14 shrink-0 rounded-xl border border-slate-200 bg-white object-contain p-1"
            />
          ) : (
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl border border-slate-200 bg-mmt-tint text-xs font-extrabold text-mmt-green">
              {college.name.slice(0, 2).toUpperCase()}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-bold leading-snug text-mmt-green sm:text-lg">
                  <Link
                    href={`/colleges/${college.slug}`}
                    className="hover:text-mmt-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green"
                  >
                    {college.name}
                  </Link>
                </h3>

                {hasVerifiedRating && (
                  <span
                    className="mt-1 inline-flex shrink-0 items-center gap-1 rounded-full border border-mmt-gold/40 bg-mmt-neutral px-2.5 py-0.5 text-xs font-bold text-mmt-black"
                    aria-label={`Rated ${college.rating.average_rating?.toFixed(1)} out of 5 from ${college.rating.review_count} verified reviews`}
                  >
                    <span className="text-mmt-gold" aria-hidden="true">
                      ★
                    </span>
                    {college.rating.average_rating?.toFixed(1)}
                    <span className="font-normal text-slate-600">
                      ({college.rating.review_count})
                    </span>
                  </span>
                )}
              </div>

              <span className="hidden lg:inline-flex">
                <WishlistButton
                  collegeId={college.id}
                  collegeName={college.name}
                  variant="icon"
                />
              </span>
            </div>

            {locationText && (
              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600 sm:text-sm">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-mmt-gold" aria-hidden="true" />
                <span className="truncate">{locationText}</span>
              </p>
            )}
          </div>
        </div>

        {/* Metadata Badges */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {!college.cover_image_url && college.is_featured && (
            <span className="rounded-md border border-mmt-gold/50 bg-mmt-green px-2 py-0.5 text-[11px] font-semibold text-mmt-gold-soft">
              Featured
            </span>
          )}
          <span className="rounded-md bg-mmt-tint px-2.5 py-0.5 text-xs font-semibold text-mmt-green">
            {formatCollegeType(college.college_type)}
          </span>
          {college.accreditation && (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-mmt-neutral px-2 py-0.5 text-xs font-medium text-mmt-black">
              <span className="h-1.5 w-1.5 rounded-full bg-mmt-gold" aria-hidden="true" />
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
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Courses Offered
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {visibleCourses.map((c) => (
                <span
                  key={c.id}
                  className="rounded-lg border border-slate-200 bg-mmt-neutral/70 px-2.5 py-1 text-xs font-medium text-mmt-black"
                >
                  {c.degree || c.name}
                  {c.specialization ? ` (${c.specialization})` : ''}
                </span>
              ))}
              {remainingCourses > 0 && (
                <span className="rounded-lg bg-mmt-tint px-2.5 py-1 text-xs font-semibold text-mmt-green">
                  +{remainingCourses} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Key Metrics Row */}
        {(startingFeeText || avgPkgText) && (
          <dl
            className={`mt-4 grid gap-3 rounded-xl border border-slate-100 bg-mmt-neutral p-3 ${
              startingFeeText && avgPkgText ? 'grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {startingFeeText && (
              <div>
                <dt className="text-[11px] font-medium text-slate-500">
                  Starting Annual Fee
                </dt>
                <dd className="mt-0.5 text-sm font-bold text-mmt-black">
                  {startingFeeText}
                  <span className="text-xs font-normal text-slate-500"> / yr</span>
                </dd>
              </div>
            )}
            {avgPkgText && (
              <div>
                <dt className="text-[11px] font-medium text-slate-500">
                  Avg. Package
                  {college.latest_placement?.placement_year
                    ? ` (${college.latest_placement.placement_year})`
                    : ''}
                </dt>
                <dd className="mt-0.5 text-sm font-bold text-mmt-black">{avgPkgText}</dd>
              </div>
            )}
          </dl>
        )}

        {/* Actions */}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          <Link
            href={`/colleges/${college.slug}`}
            className="inline-flex min-h-[44px] w-full flex-1 items-center justify-center gap-1.5 rounded-full border border-mmt-green bg-mmt-green px-5 py-2 text-sm font-semibold text-white transition hover:border-mmt-gold/70 hover:bg-mmt-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green lg:min-h-[42px] lg:w-auto"
          >
            <span>View College Details</span>
            <span className="text-mmt-gold-soft" aria-hidden="true">
              →
            </span>
          </Link>

          <span className="hidden lg:inline-flex">
            <CompareToggleButton
              collegeId={college.id}
              collegeName={college.name}
              variant="card"
            />
          </span>

          {college.brochure_url && (
            <a
              href={college.brochure_url}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-mmt-green/35 bg-white px-3.5 py-2 text-xs font-semibold text-mmt-green transition hover:border-mmt-gold hover:bg-mmt-tint/50 lg:inline-flex"
              aria-label={`Download brochure for ${college.name}`}
            >
              Brochure
            </a>
          )}

          {college.application_url && (
            <a
              href={college.application_url}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-[42px] items-center justify-center gap-1 rounded-full border border-mmt-gold/50 bg-mmt-neutral px-3.5 py-2 text-xs font-semibold text-mmt-green transition hover:bg-mmt-green hover:text-white lg:inline-flex"
              aria-label={`Apply to ${college.name}`}
            >
              Apply <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
