import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  MapPin,
  Building2,
  Award,
  Globe,
  Download,
  ExternalLink,
  Calendar,
  BookOpen,
  Briefcase,
  Trophy,
  CheckCircle2,
  ImageIcon,
  Star,
  MessageSquare,
  Mail,
  Phone,
  GraduationCap,
  FileText,
  ArrowLeft,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Breadcrumbs } from '@/components/colleges/Breadcrumbs';
import {
  CollegeSectionNav,
  type SectionNavItem,
} from '@/components/colleges/CollegeSectionNav';
import { getCollegeBySlug, getRecommendedColleges } from '@/lib/colleges/queries';
import { RecommendedCollegesSection } from '@/components/colleges/RecommendedCollegesSection';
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

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const college = await getCollegeBySlug(slug);

  if (!college) {
    return {
      title: 'College Not Found | CampusGuide',
      description: 'The requested college profile could not be found.',
    };
  }

  const city = college.location?.city;
  const state = college.location?.state;
  const locationLabel = [city, state].filter(Boolean).join(', ');

  const defaultTitle = `${college.name}${city ? `, ${city}` : ''} – Courses, Fees, Admissions & Placements | CampusGuide`;
  const title = college.seo?.meta_title || defaultTitle;

  const fallbackDesc =
    college.short_description ||
    stripHtml(college.about_college || college.full_description).slice(0, 155) ||
    `Explore ${college.name}${locationLabel ? ` in ${locationLabel}` : ''}: courses, annual fees, admissions, placements, rankings, and campus facilities on CampusGuide.`;
  const description = college.seo?.meta_description || fallbackDesc;

  const canonical = college.seo?.canonical_url || `${APP_URL}/colleges/${college.slug}`;
  const ogImage =
    college.seo?.og_image_url || college.cover_image_url || college.logo_url || undefined;

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    robots: college.seo
      ? {
          index: college.seo.robots_index,
          follow: college.seo.robots_follow,
        }
      : undefined,
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'CampusGuide',
      type: 'website',
      ...(ogImage ? { images: [{ url: ogImage, alt: college.name }] } : {}),
    },
  };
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

  const recommendedColleges = await getRecommendedColleges({
    excludeCollegeId: college.id,
    limit: 3,
  });

  const city = college.location?.city ?? null;
  const state = college.location?.state ?? null;
  const locationLine = [city, state].filter(Boolean).join(', ');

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

  const sections: SectionNavItem[] = [
    ...(hasOverview ? [{ id: 'overview', label: 'Overview' }] : []),
    ...(hasCoursesAndFees ? [{ id: 'courses-fees', label: 'Courses & Fees' }] : []),
    ...(hasAdmissions ? [{ id: 'admissions', label: 'Admissions' }] : []),
    ...(hasPlacements ? [{ id: 'placements', label: 'Placements' }] : []),
    ...(hasRankings ? [{ id: 'rankings', label: 'Rankings' }] : []),
    ...(hasFacilities ? [{ id: 'facilities', label: 'Facilities' }] : []),
    ...(hasGallery ? [{ id: 'gallery', label: 'Gallery' }] : []),
    { id: 'reviews', label: 'Reviews' },
  ];

  const hasVerifiedRating =
    college.rating.review_count > 0 && college.rating.average_rating != null;

  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    { label: 'Colleges in Uttar Pradesh', href: '/colleges' },
    ...(city
      ? [
          {
            label: city,
            href: buildCollegesUrl({ state: state || ALLOWED_STATE, city }),
          },
        ]
      : []),
    { label: college.name },
  ];

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${APP_URL}/` },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Colleges in Uttar Pradesh',
        item: `${APP_URL}/colleges`,
      },
      ...(city
        ? [
            {
              '@type': 'ListItem',
              position: 3,
              name: city,
              item: `${APP_URL}${buildCollegesUrl({
                state: state || ALLOWED_STATE,
                city,
              })}`,
            },
          ]
        : []),
      {
        '@type': 'ListItem',
        position: city ? 4 : 3,
        name: college.name,
        item: `${APP_URL}/colleges/${college.slug}`,
      },
    ],
  };

  const orgJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'CollegeOrUniversity',
    name: college.name,
    url: `${APP_URL}/colleges/${college.slug}`,
    ...(college.official_website ? { sameAs: [college.official_website] } : {}),
    ...(college.logo_url ? { logo: college.logo_url } : {}),
    ...(college.established_year
      ? { foundingDate: String(college.established_year) }
      : {}),
    ...(college.location
      ? {
          address: {
            '@type': 'PostalAddress',
            ...(college.location.full_address
              ? { streetAddress: college.location.full_address }
              : {}),
            addressLocality: college.location.city,
            addressRegion: college.location.state,
            ...(college.location.pin_code
              ? { postalCode: college.location.pin_code }
              : {}),
            addressCountry: college.location.country || 'India',
          },
        }
      : {}),
    ...(hasVerifiedRating
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: college.rating.average_rating,
            reviewCount: college.rating.review_count,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
  };

  const startingFeeText = formatFeeAmount(
    college.starting_annual_fee,
    college.fee_currency
  );
  const avgPkgText = formatPackageINR(college.latest_placement?.average_package);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <Navbar />
      <main className="bg-slate-50/50 pb-14">
        <Breadcrumbs items={breadcrumbItems} />

        {/* A. College Hero / Profile Header */}
        <section className="border-b border-slate-200 bg-white">
          {college.cover_image_url && (
            <div className="relative h-44 w-full overflow-hidden bg-slate-100 sm:h-56">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={college.cover_image_url}
                alt={`${college.name} campus`}
                fetchPriority="high"
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
            <div className="mb-4">
              <Link
                href="/colleges"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
              >
                <ArrowLeft size={13} aria-hidden="true" />
                Back to Colleges in Uttar Pradesh
              </Link>
            </div>

            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              {/* Left: Logo & Core Identity */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                {college.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={college.logo_url}
                    alt={`${college.name} logo`}
                    className="h-20 w-20 shrink-0 rounded-2xl border border-slate-200 bg-white object-contain p-1.5 shadow-sm"
                  />
                ) : (
                  <div className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl border border-slate-200 bg-tint text-brand">
                    <Building2 size={32} aria-hidden="true" />
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-tint px-2.5 py-0.5 text-xs font-bold text-brand">
                      {formatCollegeType(college.college_type)}
                    </span>
                    {college.accreditation && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        <Award size={12} className="text-brand" aria-hidden="true" />
                        {college.accreditation}
                      </span>
                    )}
                    {college.established_year && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-0.5 text-xs text-slate-600">
                        <Calendar size={12} className="text-slate-400" aria-hidden="true" />
                        Est. {college.established_year}
                      </span>
                    )}
                    {hasVerifiedRating && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                        <Star size={12} className="fill-gold text-gold" aria-hidden="true" />
                        {college.rating.average_rating?.toFixed(1)} ({college.rating.review_count}{' '}
                        {college.rating.review_count === 1 ? 'Review' : 'Reviews'})
                      </span>
                    )}
                  </div>

                  <h1 className="mt-2.5 text-balance text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
                    {college.name}
                  </h1>

                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-slate-600">
                    {locationLine && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin size={15} className="shrink-0 text-brand" aria-hidden="true" />
                        {locationLine}
                      </span>
                    )}
                    {college.affiliated_university && (
                      <span className="inline-flex items-center gap-1.5">
                        <GraduationCap
                          size={15}
                          className="shrink-0 text-brand"
                          aria-hidden="true"
                        />
                        {college.affiliated_university}
                      </span>
                    )}
                    {college.official_website && (
                      <a
                        href={college.official_website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-brand hover:underline"
                      >
                        <Globe size={14} aria-hidden="true" />
                        Official Website
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">
                {college.brochure_url && (
                  <a
                    href={college.brochure_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-navy transition hover:border-brand hover:text-brand"
                  >
                    <Download size={16} aria-hidden="true" />
                    Download Brochure
                  </a>
                )}

                {college.application_url && (
                  <a
                    href={college.application_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand"
                  >
                    Apply Now
                    <ExternalLink size={15} aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>

            {/* Quick Stats Strip (only render real available metrics) */}
            {(startingFeeText || avgPkgText || college.courses.length > 0) && (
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
                {avgPkgText && (
                  <div>
                    <dt className="text-xs font-medium text-slate-500">
                      Avg. Placement Package
                    </dt>
                    <dd className="mt-0.5 text-base font-bold text-navy">{avgPkgText}</dd>
                  </div>
                )}
                {college.latest_ranking && (
                  <div>
                    <dt className="text-xs font-medium text-slate-500">
                      Latest Ranking
                    </dt>
                    <dd className="mt-0.5 text-base font-bold text-navy">
                      {college.latest_ranking.agency}{' '}
                      {college.latest_ranking.rank_position}
                    </dd>
                  </div>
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
              <h2
                id="overview-heading"
                className="text-xl font-extrabold text-navy sm:text-2xl"
              >
                Overview
              </h2>

              <div className="mt-5 grid gap-6 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-8">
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
                <div className="lg:col-span-4">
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
                              View on Google Maps
                              <ExternalLink size={11} aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      )}
                      {college.official_website && (
                        <div>
                          <dt className="text-slate-500">Official Website</dt>
                          <dd className="mt-0.5 truncate">
                            <a
                              href={college.official_website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-brand hover:underline"
                            >
                              {college.official_website}
                            </a>
                          </dd>
                        </div>
                      )}
                      {college.contact_email && (
                        <div className="flex items-center justify-between gap-2">
                          <dt className="flex items-center gap-1 text-slate-500">
                            <Mail size={13} aria-hidden="true" /> Email
                          </dt>
                          <dd className="truncate font-medium text-navy">
                            {college.contact_email}
                          </dd>
                        </div>
                      )}
                      {college.contact_phone && (
                        <div className="flex items-center justify-between gap-2">
                          <dt className="flex items-center gap-1 text-slate-500">
                            <Phone size={13} aria-hidden="true" /> Phone
                          </dt>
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
              <div className="flex items-center gap-2">
                <BookOpen size={20} className="text-brand" aria-hidden="true" />
                <h2
                  id="courses-fees-heading"
                  className="text-xl font-extrabold text-navy sm:text-2xl"
                >
                  Courses &amp; Fees
                </h2>
              </div>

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
                              <div>{c.name}</div>
                              <div className="mt-0.5 text-xs font-medium text-slate-500">
                                {[c.degree, c.specialization].filter(Boolean).join(' • ')}
                              </div>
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
              <div className="flex items-center gap-2">
                <FileText size={20} className="text-brand" aria-hidden="true" />
                <h2
                  id="admissions-heading"
                  className="text-xl font-extrabold text-navy sm:text-2xl"
                >
                  Admissions
                </h2>
              </div>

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
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                                <Calendar size={12} aria-hidden="true" />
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
                          <a
                            href={adm.application_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-navy px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand sm:text-sm"
                          >
                            Apply Now
                            <ExternalLink size={14} aria-hidden="true" />
                          </a>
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

          {/* F. Placements */}
          {hasPlacements && (
            <section
              id="placements"
              tabIndex={-1}
              aria-labelledby="placements-heading"
              className="scroll-mt-32 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center gap-2">
                <Briefcase size={20} className="text-brand" aria-hidden="true" />
                <h2
                  id="placements-heading"
                  className="text-xl font-extrabold text-navy sm:text-2xl"
                >
                  Placements
                </h2>
              </div>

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
                            View Placement Report
                            <ExternalLink size={12} aria-hidden="true" />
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
              <div className="flex items-center gap-2">
                <Trophy size={20} className="text-gold" aria-hidden="true" />
                <h2
                  id="rankings-heading"
                  className="text-xl font-extrabold text-navy sm:text-2xl"
                >
                  Rankings &amp; Accreditation
                </h2>
              </div>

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
              <h2
                id="facilities-heading"
                className="text-xl font-extrabold text-navy sm:text-2xl"
              >
                Campus Facilities
              </h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {college.facilities.map((fac) => (
                  <li
                    key={fac.id}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
                  >
                    <CheckCircle2
                      size={17}
                      className="mt-0.5 shrink-0 text-brand"
                      aria-hidden="true"
                    />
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
              <div className="flex items-center gap-2">
                <ImageIcon size={20} className="text-brand" aria-hidden="true" />
                <h2
                  id="gallery-heading"
                  className="text-xl font-extrabold text-navy sm:text-2xl"
                >
                  Campus Gallery
                </h2>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {college.gallery.map((item) => (
                  <figure
                    key={item.id}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image_url}
                      alt={item.title || item.caption || `${college.name} campus view`}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover"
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

          {/* J. Reviews */}
          <section
            id="reviews"
            tabIndex={-1}
            aria-labelledby="reviews-heading"
            className="scroll-mt-32 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <MessageSquare size={20} className="text-brand" aria-hidden="true" />
                <h2
                  id="reviews-heading"
                  className="text-xl font-extrabold text-navy sm:text-2xl"
                >
                  Student Reviews
                </h2>
              </div>
              {hasVerifiedRating && (
                <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-sm font-bold text-amber-800">
                  <Star size={14} className="fill-gold text-gold" aria-hidden="true" />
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
                        <Star size={11} className="fill-gold text-gold" aria-hidden="true" />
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

        <RecommendedCollegesSection
          items={recommendedColleges}
          description="Explore other published colleges in Noida and Greater Noida, Uttar Pradesh."
          className="mt-10 border-t border-slate-200 bg-white py-12"
        />
      </main>
      <Footer />
    </>
  );
}
