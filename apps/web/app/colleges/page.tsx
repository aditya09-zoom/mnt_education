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

export const dynamic = 'force-dynamic';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const rawParams = await searchParams;
  const isListing = hasActiveListingQuery(rawParams);

  if (!isListing) {
    const title = 'Best Colleges in Uttar Pradesh | Explore Colleges – CampusGuide';
    const description =
      'Discover colleges in Noida and Greater Noida, Uttar Pradesh with MNT Education CampusGuide. Explore courses, fees, admissions, placements and important college information.';
    const canonical = `${APP_URL}/colleges`;

    return {
      title,
      description,
      keywords: [
        'mnt education',
        'MNT Education',
        'CampusGuide',
        'best colleges in Uttar Pradesh',
        'colleges in Noida',
        'colleges in Greater Noida',
      ],
      alternates: { canonical },
      openGraph: {
        title,
        description,
        url: canonical,
        siteName: 'MNT Education – CampusGuide',
        type: 'website',
      },
    };
  }

  const parsed = parseCollegeSearchParams(rawParams);
  const parts: string[] = ['Best'];
  if (parsed.stream) parts.push(parsed.stream);
  parts.push('Colleges in');
  if (parsed.city) {
    parts.push(`${parsed.city}, Uttar Pradesh`);
  } else {
    parts.push('Uttar Pradesh');
  }

  const title = `${parts.join(' ')} – Rankings, Fees, Courses & Admissions | CampusGuide`;
  const description = `Browse and filter published${parsed.stream ? ` ${parsed.stream}` : ''} colleges in ${parsed.city ? `${parsed.city}, ` : 'Noida and Greater Noida, '}Uttar Pradesh with MNT Education CampusGuide. Compare courses, annual fees, admissions, and placements.`;
  const canonicalPath = buildCollegesUrl(parsed, '/colleges', { forceListing: true });
  const canonical = `${APP_URL}${canonicalPath}`;

  return {
    title,
    description,
    keywords: ['mnt education', 'MNT Education', 'CampusGuide', 'Uttar Pradesh colleges'],
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'MNT Education – CampusGuide',
      type: 'website',
    },
  };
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
      ],
    };

    const faqJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: COLLEGE_LANDING_FAQS.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    };

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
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
      getCollegeFilterOptions(),
      queryColleges(parsedParams),
      getTopCollegesByCity(ALLOWED_CITIES[0], 6),
      getTopCollegesByCity(ALLOWED_CITIES[1], 6),
    ]);

  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    { label: 'Colleges in Uttar Pradesh', href: '/colleges' },
    ...(parsedParams.city
      ? [{ label: parsedParams.city }]
      : [{ label: 'Explore Colleges' }]),
  ];

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${APP_URL}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Colleges in Uttar Pradesh',
        item: `${APP_URL}/colleges`,
      },
      ...(parsedParams.city
        ? [
            {
              '@type': 'ListItem',
              position: 3,
              name: parsedParams.city,
              item: `${APP_URL}/colleges?state=Uttar+Pradesh&city=${encodeURIComponent(
                parsedParams.city
              )}`,
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Navbar />
      <main>
        <Breadcrumbs items={breadcrumbItems} />

        {/* Listing Search Hero */}
        <CollegesHero
          initialParams={parsedParams}
          filterOptions={filterOptions}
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
