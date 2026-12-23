import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Breadcrumbs } from '@/components/colleges/Breadcrumbs';
import { CollegesHero } from '@/components/colleges/CollegesHero';
import { CollegeListingClient } from '@/components/colleges/CollegeListingClient';
import { TopCitiesSection } from '@/components/colleges/TopCitiesSection';
import { RecommendedCollegesSection } from '@/components/colleges/RecommendedCollegesSection';
import { CollegesLandingHero } from '@/components/colleges/landing/CollegesLandingHero';
import {
  TrustCredibilitySection,
  WhyChooseSection,
  WhenToChooseSection,
  HowItWorksSection,
  ExploreByCitySection,
} from '@/components/colleges/landing/LandingValueSections';
import {
  COLLEGE_LANDING_FAQS,
  CollegesFaqSection,
} from '@/components/colleges/landing/CollegesFaqSection';
import { CollegesFinalCta } from '@/components/colleges/landing/CollegesFinalCta';
import {
  ALLOWED_CITIES,
  buildCollegesUrl,
  hasActiveListingQuery,
  parseCollegeSearchParams,
} from '@/lib/colleges/filters';
import {
  getCollegeFilterOptions,
  getRecommendedColleges,
  getTopCollegesByCity,
  queryColleges,
} from '@/lib/colleges/queries';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  buildBreadcrumbSchema,
  buildCollegeCollectionSchema,
  buildFaqSchema,
  buildWebPageSchema,
} from '@/lib/seo/schema';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const rawParams = await searchParams;
  const isListing = hasActiveListingQuery(rawParams);

  if (!isListing) {
    return buildPageMetadata({
      title: 'Best Colleges in Uttar Pradesh | Explore Colleges – MMT Education',
      description:
        'Discover colleges in Noida and Greater Noida, Uttar Pradesh with MMT Education. Explore courses, fees, admissions, placements and important college information.',
      path: '/colleges',
      keywords: [
        'best college in Uttar Pradesh',
        'best colleges in Noida',
        'best colleges in Greater Noida',
        'best colleges in Delhi NCR',
        'top colleges UP fees placements',
        'MMT Education',
        'CampusGuide',
      ],
    });
  }

  const parsed = parseCollegeSearchParams(rawParams);
  const stateLabel =
    parsed.state ||
    (parsed.region === 'delhi-ncr' ? 'Delhi NCR' : 'Uttar Pradesh');
  const locLabel = parsed.city ? `${parsed.city}, ${stateLabel}` : stateLabel;
  const pageSuffix = parsed.page && parsed.page > 1 ? ` (Page ${parsed.page})` : '';

  const titleParts: string[] = [];
  if (parsed.stream) titleParts.push(parsed.stream);
  titleParts.push('Colleges in', locLabel);

  const title = `${titleParts.join(' ')}${pageSuffix} | MMT Education`;
  const description = `Explore verified${parsed.stream ? ` ${parsed.stream.toLowerCase()}` : ''} colleges in ${locLabel}, compare available courses, admission details, and tuition information on MMT Education${pageSuffix ? ` – page ${parsed.page}` : ''}.`;

  const hasSecondaryFilters = Boolean(
    parsed.q ||
      parsed.fee ||
      parsed.placement ||
      parsed.accreditation ||
      parsed.featured ||
      parsed.course ||
      (parsed.type && parsed.type.length > 0) ||
      (parsed.sort && parsed.sort !== 'featured') ||
      (parsed.page && parsed.page > 1)
  );

  // Canonicalize clean indexable combinations (e.g. region / state + stream / state + city)
  const canonicalParams = hasSecondaryFilters
    ? {
        region: parsed.region,
        state: parsed.state,
        city: parsed.city,
        stream: parsed.stream,
      }
    : parsed;
  const canonicalPath = buildCollegesUrl(canonicalParams, '/colleges', {
    forceListing: true,
  });

  return buildPageMetadata({
    title,
    description,
    path: canonicalPath,
    keywords: [
      'best college',
      'MMT Education',
      'CampusGuide',
      ...(parsed.region === 'delhi-ncr'
        ? ['best colleges in Delhi NCR', 'top colleges Delhi Gurgaon Noida']
        : []),
      ...(parsed.stream
        ? [
            `best ${parsed.stream.toLowerCase()} colleges in ${locLabel}`,
            `top ${parsed.stream} colleges in ${locLabel}`,
          ]
        : []),
      `best colleges in ${locLabel}`,
      `${locLabel} college fees and placements`,
    ],
    robots: {
      index: !hasSecondaryFilters,
      follow: true,
    },
  });
}

export default async function CollegesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const rawParams = await searchParams;
  const isListingMode = hasActiveListingQuery(rawParams);

  if (!isListingMode) {
    const [filterOptions, recommendedColleges] = await Promise.all([
      getCollegeFilterOptions(),
      getRecommendedColleges({ limit: 6 }),
    ]);

    const publishedCollegesCount = filterOptions.states.reduce(
      (sum, s) => sum + s.count,
      0
    );
    const availableCoursesCount = filterOptions.courses.length;
    const coveredCitiesCount = filterOptions.cities.length;

    const breadcrumbJsonLd = buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Colleges in Uttar Pradesh', path: '/colleges' },
    ]);

    const webPageJsonLd = buildWebPageSchema({
      name: 'Best Colleges in Uttar Pradesh | MMT Education',
      description:
        'Discover published colleges in Noida and Greater Noida, Uttar Pradesh with MMT Education. Compare courses, annual fees, admissions, and placements.',
      path: '/colleges',
      pageType: 'CollectionPage',
    });

    const faqJsonLd = buildFaqSchema(COLLEGE_LANDING_FAQS);

    return (
      <>
        <JsonLd data={breadcrumbJsonLd} />
        <JsonLd data={webPageJsonLd} />
        <JsonLd data={faqJsonLd} />
        <Navbar />
        <main>
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Colleges in Uttar Pradesh' },
            ]}
          />

          {/* Section 1: Hero Section */}
          <CollegesLandingHero filterOptions={filterOptions} />

          {/* Section 2: Trust Value / Credibility */}
          <TrustCredibilitySection
            publishedCollegesCount={publishedCollegesCount}
            availableCoursesCount={availableCoursesCount}
            coveredCitiesCount={coveredCitiesCount}
          />

          {/* Section 3: Why Choose CampusGuide? */}
          <WhyChooseSection />

          {/* Section 4: When Do You Need CampusGuide? */}
          <WhenToChooseSection />

          {/* Section 5: How CampusGuide Works */}
          <HowItWorksSection />

          {/* Section 6: Explore Colleges by Location */}
          <ExploreByCitySection filterOptions={filterOptions} />

          {/* Section 7: Recommended Colleges in Uttar Pradesh */}
          <RecommendedCollegesSection items={recommendedColleges} />

          {/* Section 8: Frequently Asked Questions */}
          <CollegesFaqSection />

          {/* Section 9: Final CTA */}
          <CollegesFinalCta />
        </main>
        <Footer />
      </>
    );
  }

  // Filtered College Listing Experience
  const parsedParams = parseCollegeSearchParams(rawParams);

  const [filterOptions, listingResult, greaterNoidaRes, noidaRes] =
    await Promise.all([
      getCollegeFilterOptions({
        region: parsedParams.region,
        state: parsedParams.state,
      }),
      queryColleges(parsedParams),
      getTopCollegesByCity(ALLOWED_CITIES[0], 6),
      getTopCollegesByCity(ALLOWED_CITIES[1], 6),
    ]);

  const stateLabel =
    parsedParams.state ||
    (parsedParams.region === 'delhi-ncr' ? 'Delhi NCR' : 'Uttar Pradesh');
  const rootListingHref =
    parsedParams.region === 'delhi-ncr'
      ? buildCollegesUrl({ region: 'delhi-ncr' })
      : '/colleges';
  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    { label: `Colleges in ${stateLabel}`, href: rootListingHref },
    ...(parsedParams.stream
      ? [
          {
            label: `${parsedParams.stream} Colleges`,
            href: parsedParams.city
              ? buildCollegesUrl({
                  region: parsedParams.region,
                  state: parsedParams.state,
                  stream: parsedParams.stream,
                })
              : undefined,
          },
        ]
      : []),
    ...(parsedParams.city
      ? [{ label: parsedParams.city }]
      : !parsedParams.stream
        ? [{ label: 'Explore Colleges' }]
        : []),
  ];

  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: `Colleges in ${stateLabel}`, path: rootListingHref },
    ...(parsedParams.stream
      ? [
          {
            name: `${parsedParams.stream} Colleges`,
            path: buildCollegesUrl({
              region: parsedParams.region,
              state: parsedParams.state,
              stream: parsedParams.stream,
            }),
          },
        ]
      : []),
    ...(parsedParams.city
      ? [
          {
            name: parsedParams.city,
            path: buildCollegesUrl({
              region: parsedParams.region,
              state: parsedParams.state,
              stream: parsedParams.stream,
              city: parsedParams.city,
            }),
          },
        ]
      : []),
  ]);

  const listingCanonicalPath = buildCollegesUrl(
    {
      region: parsedParams.region,
      state: parsedParams.state,
      city: parsedParams.city,
      stream: parsedParams.stream,
    },
    '/colleges',
    { forceListing: true }
  );

  const itemListJsonLd = buildCollegeCollectionSchema({
    name: `${parsedParams.stream ? `${parsedParams.stream} ` : ''}Colleges in ${
      parsedParams.city ? `${parsedParams.city}, ${stateLabel}` : stateLabel
    }`,
    description: `Browse ${listingResult.total} published ${
      parsedParams.stream ? `${parsedParams.stream} ` : ''
    }colleges in ${
      parsedParams.city ? `${parsedParams.city}, ${stateLabel}` : stateLabel
    } on MMT Education.`,
    path: listingCanonicalPath,
    items: listingResult.items,
    total: listingResult.total,
    page: listingResult.page,
    limit: listingResult.limit,
  });

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={itemListJsonLd} />
      <Navbar />
      <main>
        <Breadcrumbs items={breadcrumbItems} />

        {/* Listing Search Hero */}
        <CollegesHero
          initialParams={parsedParams}
          filterOptions={filterOptions}
          totalCount={listingResult.total}
        />

        {/* Best Colleges in Uttar Pradesh (Filterable Listing) */}
        <CollegeListingClient
          params={parsedParams}
          options={filterOptions}
          items={listingResult.items}
          total={listingResult.total}
          page={listingResult.page}
          limit={listingResult.limit}
          totalPages={listingResult.totalPages}
          error={listingResult.error}
        />

        {/* Top Colleges in Uttar Pradesh (Greater Noida & Noida) */}
        <TopCitiesSection
          buckets={[
            {
              city: 'Greater Noida',
              items: greaterNoidaRes.items,
              total: greaterNoidaRes.total,
            },
            {
              city: 'Noida',
              items: noidaRes.items,
              total: noidaRes.total,
            },
          ]}
        />
      </main>
      <Footer />
    </>
  );
}
