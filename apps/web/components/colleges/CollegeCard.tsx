import Link from 'next/link';
import type { CollegeListItem } from '@/lib/colleges/types';
import { formatCollegeType, formatFeeAmount, formatPackageINR } from '@/lib/colleges/format';
import { LoadingLinkButton } from '@/components/LoadingButton';
import { CompareToggleButton, WishlistButton } from './CollegeCardActions';
import { CollegeImage } from './CollegeImage';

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
  const isMedical =
    (college.category ?? '').toLowerCase().includes('medical') ||
    college.courses.some((c) => c.stream.toLowerCase() === 'medical');
  const mbbsCourse = college.courses.find(
    (c) =>
      c.degree.toUpperCase().includes('MBBS') ||
      c.name.toUpperCase().includes('MBBS')
  );
  const mbbsSeats = mbbsCourse?.total_seats ?? null;
  const neetLabel =
    mbbsCourse?.entrance_exam ||
    college.courses.map((c) => c.entrance_exam).find(Boolean) ||
    null;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-mmt-green/35 hover:shadow-md">
      {/* Campus Photograph Banner (uniform aspect & fallback placeholder) */}
      <div className="relative h-44 w-full overflow-hidden border-b border-slate-100 bg-mmt-neutral">
        <CollegeImage
          src={college.cover_image_url}
          alt={`Campus building of ${college.name}${college.location?.city ? `, ${college.location.city}` : ''}.`}
          collegeName={college.name}
          variant="campus"
          fallbackLogoSrc={college.logo_url}
          className="h-full w-full"
          imgClassName="transition duration-300 group-hover:scale-[1.02]"
        />
        {college.is_featured && (
          <span className="absolute left-3 top-3 rounded-full border border-mmt-gold/60 bg-mmt-green/95 px-2.5 py-0.5 text-[11px] font-semibold text-mmt-gold-soft backdrop-blur-sm">
            Featured
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        {/* Top Row: Official College Logo + Title + Rating */}
        <div className="flex items-start gap-3.5">
          <CollegeImage
            src={college.logo_url}
            alt={`${college.name} logo`}
            collegeName={college.name}
            variant="logo"
            className="h-14 w-14 rounded-xl text-xs shadow-xs"
            imgClassName="p-1.5"
          />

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
          <span className="rounded-md bg-mmt-tint px-2.5 py-0.5 text-xs font-semibold text-mmt-green">
            {formatCollegeType(college.college_type)}
          </span>
          {isMedical && (
            <span className="rounded-md border border-mmt-green/25 bg-white px-2 py-0.5 text-xs font-semibold text-mmt-green">
              Medical
            </span>
          )}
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
        {(startingFeeText || avgPkgText || (isMedical && (mbbsSeats != null || neetLabel))) && (
          <dl
            className={`mt-4 grid gap-3 rounded-xl border border-slate-100 bg-mmt-neutral p-3 ${
              startingFeeText && (avgPkgText || (isMedical && (mbbsSeats != null || neetLabel)))
                ? 'grid-cols-2'
                : 'grid-cols-1'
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
            {avgPkgText ? (
              <div>
                <dt className="text-[11px] font-medium text-slate-500">
                  Avg. Package
                  {college.latest_placement?.placement_year
                    ? ` (${college.latest_placement.placement_year})`
                    : ''}
                </dt>
                <dd className="mt-0.5 text-sm font-bold text-mmt-black">{avgPkgText}</dd>
              </div>
            ) : (
              isMedical &&
              (mbbsSeats != null || neetLabel) && (
                <div>
                  <dt className="text-[11px] font-medium text-slate-500">
                    {mbbsSeats != null ? 'MBBS Annual Intake' : 'Entrance Exam'}
                  </dt>
                  <dd className="mt-0.5 text-sm font-bold text-mmt-black">
                    {mbbsSeats != null ? `${mbbsSeats} Seats` : neetLabel}
                  </dd>
                </div>
              )
            )}
          </dl>
        )}

        {/* Actions */}
        <div className="mt-auto space-y-2.5 pt-4">
          {/* Row 1: Full-width View College Details button */}
          <LoadingLinkButton
            href={`/colleges/${college.slug}`}
            variant="primary"
            size="md"
            rounded="full"
            fullWidth
            loadingText="Opening..."
            className="min-h-[44px] whitespace-nowrap px-5 py-2 text-sm"
          >
            <span>View College Details</span>
            <span className="text-mmt-gold-soft" aria-hidden="true">
              →
            </span>
          </LoadingLinkButton>

          {/* Row 2 (Desktop): Equal 2-column Compare + Apply buttons */}
          <div className="hidden lg:grid lg:grid-cols-2 lg:gap-2.5">
            <CompareToggleButton
              collegeId={college.id}
              collegeName={college.name}
              variant="card"
              className="h-[42px] min-h-[42px] w-full justify-center whitespace-nowrap px-3 !text-xs"
            />

            <LoadingLinkButton
              href={
                college.application_url ||
                college.official_website ||
                `/free-counselling?college=${encodeURIComponent(college.slug)}`
              }
              external={Boolean(college.application_url || college.official_website)}
              variant="secondary"
              size="sm"
              rounded="full"
              fullWidth
              loadingText="Opening..."
              aria-label={`Apply to ${college.name}`}
              className="h-[42px] min-h-[42px] w-full justify-center whitespace-nowrap border-mmt-gold/55 bg-mmt-neutral px-3 py-2 !text-xs font-semibold text-mmt-green hover:border-mmt-green hover:bg-mmt-green hover:text-white"
            >
              <span>Apply</span>
              <span aria-hidden="true">↗</span>
            </LoadingLinkButton>
          </div>
        </div>
      </div>
    </article>
  );
}
