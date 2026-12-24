import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Breadcrumbs } from '@/components/colleges/Breadcrumbs';
import { CollegeImage } from '@/components/colleges/CollegeImage';
import {
  CompareToggleButton,
  WishlistButton,
} from '@/components/colleges/CollegeCardActions';
import { StickyCollegeRegistrar } from '@/components/student/StickyCollegeRegistrar';
import {
  CollegeSectionNav,
  type SectionNavItem,
} from '@/components/colleges/CollegeSectionNav';
import { getCollegeBySlug, getRecommendedColleges } from '@/lib/colleges/queries';
import { RecommendedCollegesSection } from '@/components/colleges/RecommendedCollegesSection';
import { SplitHeading } from '@/components/animations/SplitHeading';
import { LoadingLinkButton } from '@/components/LoadingButton';
import { JsonLd } from '@/components/seo/JsonLd';
import { RelatedPages } from '@/components/seo/RelatedPages';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { getCollegeDetailInternalLinks } from '@/lib/seo/internalLinks';
import {
  buildBreadcrumbSchema,
  buildCollegeDetailSchema,
  buildFaqSchema,
  buildWebPageSchema,
} from '@/lib/seo/schema';
import {
  formatCollegeType,
  formatDateReadable,
  formatFeeAmount,
  formatPackageINR,
  sanitizeRichHtml,
  stripHtml,
} from '@/lib/colleges/format';
import { ALLOWED_STATE, buildCollegesUrl } from '@/lib/colleges/filters';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const college = await getCollegeBySlug(slug);

  if (!college) {
    return {
      title: 'College Not Found | MMT Education CampusGuide',
      description: 'The requested college profile could not be found.',
      robots: { index: false, follow: true },
    };
  }

  const city = college.location?.city;
  const state = college.location?.state;
  const locationLabel = [city, state].filter(Boolean).join(', ');

  const defaultTitle = `${college.name}${city ? `, ${city}` : ''} – Courses, Fees, Admissions & Placements | MMT Education`;
  const title = college.seo?.meta_title || defaultTitle;

  const fallbackDesc =
    college.short_description ||
    stripHtml(college.about_college || college.full_description).slice(0, 155) ||
    `Explore ${college.name}${locationLabel ? ` in ${locationLabel}` : ''}: courses, annual fees, admissions, placements, rankings, and campus facilities on MMT Education.`;
  const description = college.seo?.meta_description || fallbackDesc;

  const canonical = college.seo?.canonical_url || `/colleges/${college.slug}`;
  const ogImage =
    college.seo?.og_image_url || college.cover_image_url || college.logo_url || undefined;

  const baseMeta = buildPageMetadata({
    title,
    description,
    path: `/colleges/${college.slug}`,
    keywords: [
      college.name,
      ...(city ? [`${college.name} ${city}`, `best colleges in ${city}`] : []),
      ...(state ? [`best colleges in ${state}`] : []),
      `${college.name} fees and placements`,
      `${college.name} courses and admissions`,
      ...college.courses.slice(0, 3).map((c) => `${college.name} ${c.name}`),
      'MMT Education',
    ],
    ogImage,
    robots: college.seo
      ? {
          index: college.seo.robots_index,
          follow: college.seo.robots_follow,
        }
      : undefined,
  });

  if (canonical.startsWith('http://') || canonical.startsWith('https://')) {
    return {
      ...baseMeta,
      alternates: { canonical },
      openGraph: {
        ...baseMeta.openGraph,
        url: canonical,
      },
    };
  }

  return baseMeta;
}

export default async function CollegeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const college = await getCollegeBySlug(slug);

  if (!college) {
    notFound();
  }

  const preferredStreams = [...new Set(college.courses.map((c) => c.stream).filter(Boolean))];
  const city = college.location?.city ?? null;
  const state = college.location?.state ?? null;
  const locationLine = [city, state].filter(Boolean).join(', ');

  const recommendedColleges = await getRecommendedColleges({
    excludeCollegeId: college.id,
    preferredStreams,
    preferredState: state,
    preferredCity: city,
    limit: 3,
  });

  const hasOverview = Boolean(
    college.about_college ||
      college.full_description ||
      college.short_description ||
      college.key_highlights ||
      college.mission ||
      college.vision ||
      college.established_year ||
      college.affiliated_university ||
      college.accreditation ||
      college.official_website ||
      college.location
  );
  const hasCoursesAndFees =
    college.courses.length > 0 || college.general_fees.length > 0;
  const hasAdmissions = college.admissions.length > 0;
  const hasPlacements = college.placements.length > 0;
  const hasRankings =
    college.rankings.length > 0 || Boolean(college.accreditation);
  const hasFacilities = college.facilities.length > 0;
  const hasGallery = college.gallery.length > 0;
  const hasFaqs = college.faqs.length > 0;

  const isMedicalCollege =
    (college.category ?? '').toLowerCase().includes('medical') ||
    college.courses.some((c) => c.stream.toLowerCase() === 'medical');
  const mbbsCourse = college.courses.find(
    (c) =>
      c.degree.toUpperCase() === 'MBBS' ||
      c.name.toUpperCase().includes('MBBS')
  );
  const mbbsSeats = college.medical_details?.mbbs_intake ?? mbbsCourse?.total_seats ?? null;
  const medDetails = college.medical_details;
  const hospitalFacility = college.facilities.find((f) =>
    f.name.toLowerCase().includes('hospital')
  );
  const hasMedicalSection = Boolean(
    isMedicalCollege &&
      (medDetails || hospitalFacility || mbbsSeats != null)
  );

  const sections: SectionNavItem[] = [
    ...(hasOverview ? [{ id: 'overview', label: 'Overview' }] : []),
    ...(hasCoursesAndFees ? [{ id: 'courses-fees', label: 'Courses & Fees' }] : []),
    ...(hasAdmissions ? [{ id: 'admissions', label: 'Admissions' }] : []),
    ...(hasMedicalSection ? [{ id: 'medical-hospital', label: 'Hospital & Clinical' }] : []),
    ...(hasPlacements ? [{ id: 'placements', label: 'Placements' }] : []),
    ...(hasRankings ? [{ id: 'rankings', label: 'Rankings' }] : []),
    ...(hasFacilities ? [{ id: 'facilities', label: 'Facilities' }] : []),
    ...(hasGallery ? [{ id: 'gallery', label: 'Gallery' }] : []),
    ...(hasFaqs ? [{ id: 'faqs', label: 'FAQs' }] : []),
    { id: 'reviews', label: 'Reviews' },
  ];

  const hasVerifiedRating =
    college.rating.review_count > 0 && college.rating.average_rating != null;

  const stateLabel = state || ALLOWED_STATE;
  const parentHubHref =
    stateLabel === ALLOWED_STATE
      ? '/colleges'
      : buildCollegesUrl({ state: stateLabel });

  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    { label: `Colleges in ${stateLabel}`, href: parentHubHref },
    ...(city
      ? [
          {
            label: city,
            href: buildCollegesUrl({ state: stateLabel, city }),
          },
        ]
      : []),
    { label: college.name },
  ];

  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: `Colleges in ${stateLabel}`, path: parentHubHref },
    ...(city
      ? [
          {
            name: city,
            path: buildCollegesUrl({
              state: stateLabel,
              city,
            }),
          },
        ]
      : []),
    {
      name: college.name,
      path: `/colleges/${college.slug}`,
    },
  ]);

  const webPageJsonLd = buildWebPageSchema({
    name: `${college.name}${city ? `, ${city}` : ''} – Courses, Fees, Admissions & Placements | MMT Education`,
    description:
      college.short_description ||
      stripHtml(college.about_college || college.full_description).slice(0, 155) ||
      `Explore ${college.name}${locationLine ? ` in ${locationLine}` : ''}: courses, fees, admissions, and placements.`,
    path: `/colleges/${college.slug}`,
  });

  const orgJsonLd = buildCollegeDetailSchema(college);
  const faqJsonLd = hasFaqs
    ? buildFaqSchema(
        college.faqs.map((f) => ({ question: f.question, answer: f.answer }))
      )
    : null;
  const internalSiloLinks = getCollegeDetailInternalLinks({
    collegeName: college.name,
    collegeSlug: college.slug,
    city,
    state,
    streams: preferredStreams,
  });

  const startingFeeText = formatFeeAmount(
    college.starting_annual_fee,
    college.fee_currency
  );
  const avgPkgText = formatPackageINR(college.latest_placement?.average_package);

  const nameWords = college.name.trim().split(/\s+/).filter(Boolean);
  const splitIdx = nameWords.length > 1 ? Math.ceil(nameWords.length / 2) : 1;
  const collegeGreenName = nameWords.slice(0, splitIdx).join(' ');
  const collegeBlackName = nameWords.slice(splitIdx).join(' ');

  return (
    <>
      <StickyCollegeRegistrar
        college={{
          id: college.id,
          name: college.name,
          slug: college.slug,
          applicationUrl: college.application_url,
          officialWebsite: college.official_website,
        }}
      />
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={webPageJsonLd} />
      <JsonLd data={orgJsonLd} />
      <JsonLd data={faqJsonLd} />
      <Navbar />
      <main className="bg-white pb-14">
        <Breadcrumbs items={breadcrumbItems} />

        {/* A. College Hero / Profile Header */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
            <div className="mb-5">
              <Link
                href={
                  isMedicalCollege
                    ? buildCollegesUrl({ state: stateLabel, stream: 'Medical' })
                    : parentHubHref
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-mmt-green hover:underline"
              >
                <span aria-hidden="true">←</span>
                {isMedicalCollege
                  ? `Back to Medical Colleges in ${stateLabel}`
                  : `Back to Colleges in ${stateLabel}`}
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center lg:gap-10">
              {/* Mobile-First Top / Desktop Right Side: Campus Hero Photograph */}
              <div className="order-1 lg:order-2 lg:col-span-5">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-200/90 bg-mmt-neutral shadow-[0_14px_34px_-12px_rgba(6,75,53,0.16)] sm:aspect-[4/3]">
                  <CollegeImage
                    src={college.cover_image_url}
                    alt={`Campus building of ${college.name}${city ? `, ${city}` : ''}.`}
                    collegeName={college.name}
                    variant="hero"
                    locationText={locationLine}
                    fallbackLogoSrc={college.logo_url}
                    priority
                    className="h-full w-full"
                  />
                  <span
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-mmt-green via-mmt-gold to-mmt-green/60"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {/* Mobile Second / Desktop Left Side: Logo, Identity, Intro & Desktop CTAs */}
              <div className="order-2 min-w-0 text-center sm:text-left lg:order-1 lg:col-span-7">
                <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                  <CollegeImage
                    src={college.logo_url}
                    alt={`${college.name} logo`}
                    collegeName={college.name}
                    variant="logo"
                    priority
                    className="h-16 w-16 rounded-2xl text-sm shadow-sm sm:h-20 sm:w-20"
                    imgClassName="p-1.5"
                  />

                  <div className="min-w-0 flex-1 text-center">
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <span className="rounded-md bg-mmt-tint px-2.5 py-0.5 text-xs font-bold text-mmt-green">
                        {formatCollegeType(college.college_type)}
                      </span>
                      {isMedicalCollege && (
                        <span className="rounded-md border border-mmt-green/25 bg-white px-2.5 py-0.5 text-xs font-bold text-mmt-green">
                          Medical
                        </span>
                      )}
                      {college.accreditation && (
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-mmt-neutral px-2.5 py-0.5 text-xs font-semibold text-mmt-black">
                          <span className="h-1.5 w-1.5 rounded-full bg-mmt-gold" aria-hidden="true" />
                          {college.accreditation}
                        </span>
                      )}
                      {college.established_year && (
                        <span className="inline-flex items-center rounded-md border border-slate-200 bg-white px-2.5 py-0.5 text-xs text-slate-600">
                          Est. {college.established_year}
                        </span>
                      )}
                      {hasVerifiedRating && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-mmt-gold/50 bg-mmt-neutral px-2.5 py-0.5 text-xs font-bold text-mmt-black">
                          <span className="text-mmt-gold" aria-hidden="true">★</span>
                          {college.rating.average_rating?.toFixed(1)} ({college.rating.review_count}{' '}
                          {college.rating.review_count === 1 ? 'Review' : 'Reviews'})
                        </span>
                      )}
                    </div>

                    <SplitHeading
                      as="h1"
                      greenText={collegeGreenName}
                      blackText={collegeBlackName}
                      align="left"
                      mobileCenter="sm"
                      immediate
                      className="mt-2.5 text-2xl sm:text-3xl lg:text-[2.1rem]"
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-slate-600 sm:justify-start">
                  {locationLine && (
                    <span className="inline-flex items-center gap-1.5 font-medium text-mmt-black">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-mmt-gold" aria-hidden="true" />
                      {locationLine}
                    </span>
                  )}
                  {college.affiliated_university && (
                    <span>{college.affiliated_university}</span>
                  )}
                  {college.official_website && (
                    <a
                      href={college.official_website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-mmt-green hover:underline"
                    >
                      Official Website <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>

                {college.short_description && (
                  <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                    {college.short_description}
                  </p>
                )}

                {/* Desktop Hero CTAs (on mobile/tablet these actions live in the Sticky Bottom Bar) */}
                <div className="mt-5 hidden flex-wrap items-center justify-center gap-2.5 sm:justify-start lg:flex">
                  {college.application_url ? (
                    <LoadingLinkButton
                      href={college.application_url}
                      external
                      variant="primary"
                      size="md"
                      rounded="full"
                      loadingText="Opening..."
                    >
                      Apply Now <span className="text-mmt-gold-soft" aria-hidden="true">↗</span>
                    </LoadingLinkButton>
                  ) : (
                    college.official_website && (
                      <LoadingLinkButton
                        href={college.official_website}
                        external
                        variant="primary"
                        size="md"
                        rounded="full"
                        loadingText="Opening..."
                      >
                        Visit Official Website <span className="text-mmt-gold-soft" aria-hidden="true">↗</span>
                      </LoadingLinkButton>
                    )
                  )}

                  <LoadingLinkButton
                    href={`/free-counselling?college=${encodeURIComponent(college.slug)}`}
                    variant="secondary"
                    size="md"
                    rounded="full"
                    loadingText="Opening..."
                    className="border-mmt-gold"
                  >
                    Admission Enquiry
                  </LoadingLinkButton>

                  <WishlistButton
                    collegeId={college.id}
                    collegeName={college.name}
                    variant="pill"
                  />

                  <CompareToggleButton
                    collegeId={college.id}
                    collegeName={college.name}
                    variant="detail"
                  />

                  {college.brochure_url && (
                    <LoadingLinkButton
                      href={college.brochure_url}
                      external
                      variant="ghost"
                      size="md"
                      rounded="full"
                      loadingText="Opening..."
                      className="border-slate-300 bg-white"
                    >
                      Download Brochure
                    </LoadingLinkButton>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Stats Strip (only render real available metrics) */}
            {(startingFeeText ||
              avgPkgText ||
              college.courses.length > 0 ||
              mbbsSeats != null ||
              medDetails?.hospital_beds != null) && (
              <dl className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-4">
                {college.courses.length > 0 && (
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Courses Offered</dt>
                    <dd className="mt-0.5 text-base font-bold text-navy">
                      {college.courses.length}{' '}
                      {college.courses.length === 1 ? 'Program' : 'Programs'}
                    </dd>
                  </div>
                )}
                {startingFeeText && (
                  <div>
                    <dt className="text-xs font-medium text-slate-500">
                      Starting Annual Fee
                    </dt>
                    <dd className="mt-0.5 text-base font-bold text-navy">
                      {startingFeeText} / yr
                    </dd>
                  </div>
                )}
                {avgPkgText ? (
                  <div>
                    <dt className="text-xs font-medium text-slate-500">
                      Avg. Placement Package
                    </dt>
                    <dd className="mt-0.5 text-base font-bold text-navy">{avgPkgText}</dd>
                  </div>
                ) : (
                  mbbsSeats != null && (
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        MBBS Seat Intake
                      </dt>
                      <dd className="mt-0.5 text-base font-bold text-navy">
                        {mbbsSeats} Seats / yr
                      </dd>
                    </div>
                  )
                )}
                {medDetails?.hospital_beds != null && !avgPkgText ? (
                  <div>
                    <dt className="text-xs font-medium text-slate-500">
                      Teaching Hospital
                    </dt>
                    <dd className="mt-0.5 text-base font-bold text-navy">
                      {medDetails.hospital_beds.toLocaleString('en-IN')}+ Beds
                    </dd>
                  </div>
                ) : (
                  college.latest_ranking && (
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        Latest Ranking
                      </dt>
                      <dd className="mt-0.5 text-base font-bold text-navy">
                        {college.latest_ranking.agency}{' '}
                        {college.latest_ranking.rank_position}
                      </dd>
                    </div>
                  )
                )}
              </dl>
            )}
          </div>
        </section>

        {/* B. Sticky Section Navigation Tabs */}
        <CollegeSectionNav sections={sections} />

        {/* Content Sections */}
        <div className="mx-auto mt-8 max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          {/* C. Overview */}
          {hasOverview && (
            <section
              id="overview"
              tabIndex={-1}
              aria-labelledby="overview-heading"
              className="scroll-mt-32 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <SplitHeading
                as="h2"
                id="overview-heading"
                greenText="College"
                blackText="Overview"
                align="left"
                className="text-xl sm:text-2xl"
              />

              <div className="mt-5 grid gap-6 lg:grid-cols-12">
                <div className="min-w-0 space-y-4 lg:col-span-8">
                  {college.short_description && (
                    <p className="text-base leading-relaxed text-slate-700">
                      {college.short_description}
                    </p>
                  )}

                  {college.about_college && (
                    <div
                      className="space-y-3 text-sm leading-relaxed text-slate-700 sm:text-base [&_li]:ml-5 [&_li]:list-disc [&_p]:mb-2"
                      dangerouslySetInnerHTML={{
                        __html: sanitizeRichHtml(college.about_college),
                      }}
                    />
                  )}

                  {college.full_description &&
                    college.full_description !== college.about_college && (
                      <div
                        className="space-y-3 text-sm leading-relaxed text-slate-700 sm:text-base [&_li]:ml-5 [&_li]:list-disc [&_p]:mb-2"
                        dangerouslySetInnerHTML={{
                          __html: sanitizeRichHtml(college.full_description),
                        }}
                      />
                    )}

                  {college.key_highlights && (
                    <div className="rounded-xl border border-slate-200 bg-tint/40 p-4">
                      <h3 className="text-sm font-bold uppercase tracking-wide text-navy">
                        Key Highlights
                      </h3>
                      <div
                        className="mt-2 space-y-1.5 text-sm leading-relaxed text-slate-700 [&_li]:ml-5 [&_li]:list-disc"
                        dangerouslySetInnerHTML={{
                          __html: sanitizeRichHtml(college.key_highlights),
                        }}
                      />
                    </div>
                  )}

                  {(college.mission || college.vision) && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {college.mission && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                          <h3 className="text-sm font-bold text-navy">Mission</h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                            {college.mission}
                          </p>
                        </div>
                      )}
                      {college.vision && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                          <h3 className="text-sm font-bold text-navy">Vision</h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                            {college.vision}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Important College Information Table */}
                <div className="min-w-0 lg:col-span-4">
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    <h3 className="border-b border-slate-200 pb-2.5 text-sm font-bold uppercase tracking-wide text-navy">
                      Important College Information
                    </h3>
                    <dl className="mt-3 space-y-3 text-sm">
                      {college.established_year && (
                        <div className="flex justify-between gap-3">
                          <dt className="text-slate-500">Established Year</dt>
                          <dd className="text-right font-semibold text-navy">
                            {college.established_year}
                          </dd>
                        </div>
                      )}
                      <div className="flex justify-between gap-3">
                        <dt className="text-slate-500">Ownership / Type</dt>
                        <dd className="text-right font-semibold text-navy">
                          {formatCollegeType(college.college_type)}
                        </dd>
                      </div>
                      {college.category && (
                        <div className="flex justify-between gap-3">
                          <dt className="text-slate-500">Category</dt>
                          <dd className="text-right font-semibold text-navy">
                            {college.category}
                          </dd>
                        </div>
                      )}
                      {college.affiliated_university && (
                        <div className="flex justify-between gap-3">
                          <dt className="text-slate-500">Affiliated University</dt>
                          <dd className="text-right font-semibold text-navy">
                            {college.affiliated_university}
                          </dd>
                        </div>
                      )}
                      {college.accreditation && (
                        <div className="flex justify-between gap-3">
                          <dt className="text-slate-500">Accreditation</dt>
                          <dd className="text-right font-semibold text-navy">
                            {college.accreditation}
                          </dd>
                        </div>
                      )}
                      {college.location && (
                        <div>
                          <dt className="text-slate-500">Campus Address</dt>
                          <dd className="mt-0.5 font-medium text-navy">
                            {[
                              college.location.full_address,
                              college.location.city,
                              college.location.state,
                              college.location.pin_code,
                            ]
                              .filter(Boolean)
                              .join(', ')}
                          </dd>
                          {college.location.google_maps_url && (
                            <a
                              href={college.location.google_maps_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                            >
                              View on Google Maps <span aria-hidden="true">↗</span>
                            </a>
                          )}
                        </div>
                      )}
                      {college.official_website && (
                        <div>
                          <dt className="text-slate-500">Official Website</dt>
                          <dd className="mt-0.5 break-all">
                            <a
                              href={college.official_website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-mmt-green hover:underline"
                            >
                              {college.official_website}
                            </a>
                          </dd>
                        </div>
                      )}
                      {college.contact_email && (
                        <div className="flex items-center justify-between gap-2">
                          <dt className="shrink-0 text-slate-500">Email</dt>
                          <dd className="min-w-0 truncate font-medium text-navy">
                            {college.contact_email}
                          </dd>
                        </div>
                      )}
                      {college.contact_phone && (
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-slate-500">Phone</dt>
                          <dd className="font-medium text-navy">
                            {college.contact_phone}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* D. Courses & Fees */}
          {hasCoursesAndFees && (
            <section
              id="courses-fees"
              tabIndex={-1}
              aria-labelledby="courses-fees-heading"
              className="scroll-mt-32 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <SplitHeading
                as="h2"
                id="courses-fees-heading"
                greenText="Courses"
                blackText="& Fees"
                align="left"
                className="text-xl sm:text-2xl"
              />

              {college.courses.length > 0 && (
                <div
                  tabIndex={0}
                  role="region"
                  aria-labelledby="courses-fees-heading"
                  className="mt-5 overflow-x-auto rounded-xl border border-slate-200"
                >
                  <table className="min-w-full border-separate border-spacing-0 text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-navy">
                      <tr>
                        <th className="border-b border-slate-200 px-4 py-3">Course</th>
                        <th className="border-b border-slate-200 px-4 py-3">Duration</th>
                        <th className="border-b border-slate-200 px-4 py-3">Eligibility</th>
                        <th className="border-b border-slate-200 px-4 py-3">Entrance Exam</th>
                        <th className="border-b border-slate-200 px-4 py-3">Seats / Mode</th>
                        <th className="border-b border-slate-200 px-4 py-3">Annual Fee</th>
                        <th className="border-b border-slate-200 px-4 py-3">Total Fee</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {college.courses.map((c) => {
                        const annualText = formatFeeAmount(c.annual_fee, c.currency);
                        const totalText = formatFeeAmount(c.total_fee, c.currency);
                        return (
                          <tr key={c.id} className="hover:bg-slate-50/60">
                            <th
                              scope="row"
                              className="px-4 py-3.5 font-bold text-navy"
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                <span>{c.name}</span>
                                {c.program_group && (
                                  <span className="rounded-full bg-mmt-tint px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-mmt-green">
                                    {c.program_group}
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 text-xs font-medium text-slate-500">
                                {[c.degree, c.specialization].filter(Boolean).join(' • ')}
                              </div>
                              {c.work_experience_required && (
                                <div className="mt-1 inline-flex items-center rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                                  Work Exp: {c.work_experience_required}
                                </div>
                              )}
                              {c.course_description && (
                                <p className="mt-1 max-w-xs text-[11px] font-normal leading-relaxed text-slate-500">
                                  {c.course_description}
                                </p>
                              )}
                              {c.application_url && (
                                <div className="mt-1.5">
                                  <a
                                    href={c.application_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                                  >
                                    Program Page ↗
                                  </a>
                                </div>
                              )}
                            </th>
                            <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                              {c.duration || '—'}
                            </td>
                            <td className="min-w-[11rem] px-4 py-3.5 text-slate-700">
                              {c.eligibility || '—'}
                            </td>
                            <td className="px-4 py-3.5 text-slate-700">
                              {c.entrance_exam || '—'}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                              <div>{c.total_seats != null ? `${c.total_seats} Seats` : '—'}</div>
                              {c.study_mode && (
                                <div className="text-xs text-slate-500">{c.study_mode}</div>
                              )}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-navy">
                              {annualText ?? '—'}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-navy">
                              <div>{totalText ?? '—'}</div>
                              {c.fee_notes && (
                                <div className="mt-0.5 max-w-[12rem] whitespace-normal text-[11px] font-normal text-slate-500">
                                  {c.fee_notes}
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {college.general_fees.length > 0 && (
                <div className="mt-4 space-y-2">
                  {college.general_fees.map((f) => (
                    <div
                      key={f.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
                    >
                      <span className="font-medium text-navy">
                        {f.fee_notes || 'General Fee Structure'}
                      </span>
                      <span className="font-bold text-navy">
                        {formatFeeAmount(f.annual_fee, f.currency)
                          ? `${formatFeeAmount(f.annual_fee, f.currency)} / yr`
                          : formatFeeAmount(f.total_fee, f.currency) ?? '—'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* E. Admissions */}
          {hasAdmissions && (
            <section
              id="admissions"
              tabIndex={-1}
              aria-labelledby="admissions-heading"
              className="scroll-mt-32 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <SplitHeading
                as="h2"
                id="admissions-heading"
                greenText="Admission"
                blackText="Details"
                align="left"
                className="text-xl sm:text-2xl"
              />

              <div className="mt-5 space-y-5">
                {college.admissions.map((adm) => {
                  const startDate = formatDateReadable(adm.application_start_date);
                  const endDate = formatDateReadable(adm.application_end_date);
                  return (
                    <div
                      key={adm.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/50 p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            {adm.academic_year && (
                              <span className="rounded-md bg-tint px-2.5 py-0.5 text-xs font-bold text-brand">
                                Academic Year {adm.academic_year}
                              </span>
                            )}
                            {(startDate || endDate) && (
                              <span className="text-xs font-medium text-slate-600">
                                {startDate ? `Opens: ${startDate}` : ''}
                                {startDate && endDate ? ' • ' : ''}
                                {endDate ? `Deadline: ${endDate}` : ''}
                              </span>
                            )}
                          </div>
                          {adm.notification_title && (
                            <h3 className="mt-2 text-lg font-bold text-navy">
                              {adm.notification_title}
                            </h3>
                          )}
                        </div>

                        {adm.application_url && (
                          <LoadingLinkButton
                            href={adm.application_url}
                            external
                            variant="primary"
                            size="sm"
                            rounded="full"
                            loadingText="Opening..."
                          >
                            Apply Now <span aria-hidden="true">↗</span>
                          </LoadingLinkButton>
                        )}
                      </div>

                      {adm.admission_process && (
                        <div className="mt-4">
                          <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                            Admission Process
                          </h4>
                          <div
                            className="mt-1.5 space-y-2 text-sm leading-relaxed text-slate-700 [&_li]:ml-5 [&_li]:list-disc"
                            dangerouslySetInnerHTML={{
                              __html: sanitizeRichHtml(adm.admission_process),
                            }}
                          />
                        </div>
                      )}

                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        {adm.eligibility_criteria && (
                          <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                              Eligibility Criteria
                            </h4>
                            <p className="mt-1 text-sm text-slate-700">
                              {adm.eligibility_criteria}
                            </p>
                          </div>
                        )}
                        {adm.entrance_exams.length > 0 && (
                          <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                              Accepted Entrance Examinations
                            </h4>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {adm.entrance_exams.map((exam) => (
                                <span
                                  key={exam}
                                  className="rounded-md bg-tint px-2.5 py-1 text-xs font-semibold text-brand"
                                >
                                  {exam}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {adm.counselling_details && (
                          <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                              Counselling Details
                            </h4>
                            <p className="mt-1 text-sm text-slate-700">
                              {adm.counselling_details}
                            </p>
                          </div>
                        )}
                        {adm.required_documents && (
                          <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                              Required Documents
                            </h4>
                            <p className="mt-1 text-sm text-slate-700">
                              {adm.required_documents}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* E2. Attached Teaching Hospital & Medical Clinical Details */}
          {hasMedicalSection && (
            <section
              id="medical-hospital"
              tabIndex={-1}
              aria-labelledby="medical-hospital-heading"
              className="scroll-mt-32 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <SplitHeading
                as="h2"
                id="medical-hospital-heading"
                greenText="Medical"
                blackText="& Hospital Details"
                align="left"
                className="text-xl sm:text-2xl"
              />

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(medDetails?.attached_hospital || hospitalFacility) && (
                  <div className="rounded-xl border border-slate-200 bg-mmt-neutral/60 p-4">
                    <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Attached Teaching Hospital
                    </div>
                    <p className="mt-1.5 text-sm font-bold text-navy">
                      {medDetails?.attached_hospital || hospitalFacility?.name}
                    </p>
                    {hospitalFacility?.description && !medDetails?.clinical_facilities && (
                      <p className="mt-1 text-xs text-slate-600">
                        {hospitalFacility.description}
                      </p>
                    )}
                  </div>
                )}

                {medDetails?.hospital_beds != null && (
                  <div className="rounded-xl border border-slate-200 bg-mmt-neutral/60 p-4">
                    <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Hospital Bed Capacity
                    </div>
                    <p className="mt-1.5 text-lg font-extrabold text-mmt-green">
                      {medDetails.hospital_beds.toLocaleString('en-IN')}+ Beds
                    </p>
                  </div>
                )}

                {(mbbsSeats != null || medDetails?.pg_seats != null) && (
                  <div className="rounded-xl border border-slate-200 bg-mmt-neutral/60 p-4">
                    <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Seat Intake
                    </div>
                    <p className="mt-1.5 text-sm font-bold text-navy">
                      {mbbsSeats != null ? `${mbbsSeats} MBBS Seats` : ''}
                      {mbbsSeats != null && medDetails?.pg_seats != null ? ' • ' : ''}
                      {medDetails?.pg_seats != null ? `${medDetails.pg_seats} PG Seats` : ''}
                    </p>
                  </div>
                )}

                {medDetails?.recognized_by && (
                  <div className="rounded-xl border border-slate-200 bg-mmt-neutral/60 p-4">
                    <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Regulatory Recognition
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-navy">
                      {medDetails.recognized_by}
                    </p>
                  </div>
                )}

                {medDetails?.counselling_authority && (
                  <div className="rounded-xl border border-slate-200 bg-mmt-neutral/60 p-4">
                    <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Counselling Authority
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-navy">
                      {medDetails.counselling_authority}
                    </p>
                  </div>
                )}

                {medDetails?.neet_requirement && (
                  <div className="rounded-xl border border-slate-200 bg-mmt-neutral/60 p-4">
                    <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      NEET Eligibility Requirement
                    </div>
                    <p className="mt-1.5 text-sm text-slate-700">
                      {medDetails.neet_requirement}
                    </p>
                  </div>
                )}
              </div>

              {(medDetails?.clinical_facilities ||
                medDetails?.internship_details ||
                medDetails?.counselling_process) && (
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {medDetails?.clinical_facilities && (
                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                      <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Clinical &amp; Diagnostic Facilities
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                        {medDetails.clinical_facilities}
                      </p>
                    </div>
                  )}
                  {medDetails?.internship_details && (
                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                      <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Compulsory Rotating Medical Internship (CRMI)
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                        {medDetails.internship_details}
                      </p>
                    </div>
                  )}
                  {medDetails?.counselling_process && (
                    <div className="rounded-xl border border-slate-200 bg-white p-4 md:col-span-2">
                      <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Counselling &amp; Seat Matrix Overview
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                        {medDetails.counselling_process}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {medDetails && medDetails.medical_departments.length > 0 && (
                <div className="mt-4 border-t border-slate-100 pt-4">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Medical Departments
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {medDetails.medical_departments.map((dept) => (
                      <span
                        key={dept}
                        className="rounded-lg border border-slate-200 bg-mmt-neutral px-3 py-1 text-xs font-medium text-navy"
                      >
                        {dept}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* F. Placements */}
          {hasPlacements && (
            <section
              id="placements"
              tabIndex={-1}
              aria-labelledby="placements-heading"
              className="scroll-mt-32 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <SplitHeading
                as="h2"
                id="placements-heading"
                greenText="Placement"
                blackText="Highlights"
                align="left"
                className="text-xl sm:text-2xl"
              />

              <div className="mt-5 space-y-5">
                {college.placements.map((plc) => {
                  const avg = formatPackageINR(plc.average_package);
                  const med = formatPackageINR(plc.median_package);
                  const high = formatPackageINR(plc.highest_package);
                  return (
                    <div
                      key={plc.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/50 p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-base font-bold text-navy">
                          {plc.placement_year
                            ? `Placement Record ${plc.placement_year}`
                            : 'Placement Highlights'}
                        </h3>
                        {plc.placement_report_url && (
                          <a
                            href={plc.placement_report_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                          >
                            View Placement Report <span aria-hidden="true">↗</span>
                          </a>
                        )}
                      </div>

                      <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                        {avg && (
                          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                            <dt className="text-xs text-slate-500">Average Package</dt>
                            <dd className="mt-1 text-lg font-extrabold text-navy">
                              {avg}
                            </dd>
                          </div>
                        )}
                        {med && (
                          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                            <dt className="text-xs text-slate-500">Median Package</dt>
                            <dd className="mt-1 text-lg font-extrabold text-navy">
                              {med}
                            </dd>
                          </div>
                        )}
                        {high && (
                          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                            <dt className="text-xs text-slate-500">Highest Package</dt>
                            <dd className="mt-1 text-lg font-extrabold text-navy">
                              {high}
                            </dd>
                          </div>
                        )}
                        {plc.placement_percentage != null && (
                          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                            <dt className="text-xs text-slate-500">Placement Rate</dt>
                            <dd className="mt-1 text-lg font-extrabold text-navy">
                              {plc.placement_percentage}%
                            </dd>
                          </div>
                        )}
                      </dl>

                      {plc.top_recruiters.length > 0 && (
                        <div className="mt-4">
                          <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                            Top Recruiters
                          </h4>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {plc.top_recruiters.map((rec) => (
                              <span
                                key={rec}
                                className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-navy"
                              >
                                {rec}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* G. Rankings */}
          {hasRankings && (
            <section
              id="rankings"
              tabIndex={-1}
              aria-labelledby="rankings-heading"
              className="scroll-mt-32 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <SplitHeading
                as="h2"
                id="rankings-heading"
                greenText="Rankings"
                blackText="& Accreditation"
                align="left"
                className="text-xl sm:text-2xl"
              />

              {college.accreditation && (
                <p className="mt-3 text-sm text-slate-700">
                  <strong className="text-navy">Recognitions &amp; Approvals:</strong>{' '}
                  {college.accreditation}
                </p>
              )}

              {college.rankings.length > 0 && (
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {college.rankings.map((rnk) => (
                    <div
                      key={rnk.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-brand">
                          {rnk.agency}
                        </span>
                        {rnk.ranking_year && (
                          <span className="rounded bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                            {rnk.ranking_year}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-lg font-extrabold text-navy">
                        {rnk.rank_position}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-600">
                        {rnk.nirf_ranking != null && (
                          <span className="rounded bg-tint px-2 py-0.5 font-semibold text-brand">
                            NIRF Rank #{rnk.nirf_ranking}
                          </span>
                        )}
                        {rnk.naac_grade && (
                          <span className="rounded bg-amber-50 px-2 py-0.5 font-semibold text-amber-800 ring-1 ring-amber-200">
                            NAAC {rnk.naac_grade}
                          </span>
                        )}
                        {rnk.accreditation && (
                          <span className="rounded bg-white px-2 py-0.5 font-medium text-slate-700 ring-1 ring-slate-200">
                            {rnk.accreditation}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* H. Facilities */}
          {hasFacilities && (
            <section
              id="facilities"
              tabIndex={-1}
              aria-labelledby="facilities-heading"
              className="scroll-mt-32 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <SplitHeading
                as="h2"
                id="facilities-heading"
                greenText="Campus"
                blackText="Facilities"
                align="left"
                className="text-xl sm:text-2xl"
              />
              <ul className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {college.facilities.map((fac) => (
                  <li
                    key={fac.id}
                    className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:gap-2.5 sm:p-3.5"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-0.5 text-sm font-bold text-mmt-green"
                    >
                      ✓
                    </span>
                    <div>
                      <p className="text-sm font-bold text-navy">{fac.name}</p>
                      {fac.description && (
                        <p className="mt-0.5 text-xs text-slate-600">
                          {fac.description}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* I. Gallery */}
          {hasGallery && (
            <section
              id="gallery"
              tabIndex={-1}
              aria-labelledby="gallery-heading"
              className="scroll-mt-32 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <SplitHeading
                as="h2"
                id="gallery-heading"
                greenText="Campus"
                blackText="Gallery"
                align="left"
                className="text-xl sm:text-2xl"
              />
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {college.gallery.map((item) => (
                  <figure
                    key={item.id}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                  >
                    <CollegeImage
                      src={item.image_url}
                      alt={item.title || item.caption || `${college.name} campus view`}
                      collegeName={college.name}
                      variant="gallery"
                      fallbackLogoSrc={college.logo_url}
                      className="aspect-[16/10] w-full"
                    />
                    {(item.title || item.caption) && (
                      <figcaption className="px-3.5 py-2.5 text-xs text-slate-600">
                        {item.title && (
                          <p className="font-bold text-navy">{item.title}</p>
                        )}
                        {item.caption && <p className="mt-0.5">{item.caption}</p>}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </section>
          )}

          {/* J. College FAQs */}
          {hasFaqs && (
            <section
              id="faqs"
              tabIndex={-1}
              aria-labelledby="college-detail-faqs-heading"
              className="scroll-mt-32 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <SplitHeading
                as="h2"
                id="college-detail-faqs-heading"
                greenText="Frequently Asked"
                blackText="Questions"
                align="left"
                className="text-xl sm:text-2xl"
              />
              <div className="mt-5 space-y-3">
                {college.faqs.map((faq) => (
                  <details
                    key={faq.id}
                    className="group rounded-xl border border-slate-200 bg-white transition hover:border-mmt-green/35"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 text-left text-sm font-bold text-mmt-black transition hover:text-mmt-green sm:text-base [&::-webkit-details-marker]:hidden">
                      <span>{faq.question}</span>
                      <span
                        aria-hidden="true"
                        className="shrink-0 text-base text-mmt-green transition-transform duration-200 group-open:rotate-180"
                      >
                        ▾
                      </span>
                    </summary>
                    <div className="border-t border-slate-100 px-4 py-3.5 text-sm leading-relaxed text-slate-600">
                      {faq.answer}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* K. Reviews */}
          <section
            id="reviews"
            tabIndex={-1}
            aria-labelledby="reviews-heading"
            className="scroll-mt-32 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <SplitHeading
                as="h2"
                id="reviews-heading"
                greenText="Student"
                blackText="Reviews"
                align="left"
                className="text-xl sm:text-2xl"
              />
              {hasVerifiedRating && (
                <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-sm font-bold text-amber-800">
                  <span className="text-gold" aria-hidden="true">★</span>
                  {college.rating.average_rating?.toFixed(1)} / 5 ({college.rating.review_count}{' '}
                  verified {college.rating.review_count === 1 ? 'review' : 'reviews'})
                </div>
              )}
            </div>

            {college.reviews.length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
                <p className="text-sm font-semibold text-navy">
                  No approved student reviews yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Verified student reviews for {college.name} will appear here once
                  submitted and approved.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {college.reviews.map((rv) => (
                  <article
                    key={rv.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-navy">
                        {rv.review_title}
                      </h3>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800 ring-1 ring-amber-200">
                        <span className="text-gold" aria-hidden="true">★</span>
                        {rv.rating.toFixed(1)} / 5
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">
                      {rv.review_content}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-3 text-xs text-slate-500">
                      {rv.course_name && <span>Program: {rv.course_name}</span>}
                      {rv.academic_year && <span>Batch: {rv.academic_year}</span>}
                      {formatDateReadable(rv.created_at) && (
                        <span>{formatDateReadable(rv.created_at)}</span>
                      )}
                    </div>
                    {rv.admin_response && (
                      <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-700">
                        <strong className="text-navy">Official Response:</strong>{' '}
                        {rv.admin_response}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        <RelatedPages
          links={internalSiloLinks}
          greenHeading="Explore Related Hubs"
          blackHeading="& Admission Silos"
        />

        <RecommendedCollegesSection
          items={recommendedColleges}
          headingGreen={isMedicalCollege ? 'Related Medical' : 'Related Colleges'}
          headingBlack={
            isMedicalCollege
              ? `Colleges in ${city || stateLabel} & NCR`
              : state && state !== ALLOWED_STATE
                ? `in ${city || state} & Delhi NCR`
                : 'in Noida & Greater Noida'
          }
          description={
            isMedicalCollege
              ? `Explore other verified medical colleges offering MBBS, MD/MS programs across ${city || stateLabel}, Uttar Pradesh, and Delhi NCR.`
              : state && state !== ALLOWED_STATE
                ? `Explore other published colleges in ${city || state} and across Delhi NCR.`
                : preferredStreams.includes('Engineering')
                  ? 'Explore other published B.Tech & Engineering colleges in Noida, Greater Noida, and Uttar Pradesh.'
                  : 'Explore other published colleges in Noida and Greater Noida, Uttar Pradesh.'
          }
          className="mt-10 border-t border-slate-200 bg-white py-12"
        />
      </main>
      <Footer />
    </>
  );
}
