import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Breadcrumbs } from '@/components/colleges/Breadcrumbs';
import { SplitHeading } from '@/components/animations/SplitHeading';
import TextType from '@/components/animations/TextType';
import { BlogListingClient } from '@/components/blogs/BlogListingClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { queryPublishedBlogs } from '@/lib/blogs/queries';
import { toCanonicalUrl } from '@/lib/seo/canonical';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbSchema, buildWebPageSchema } from '@/lib/seo/schema';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const raw = await searchParams;
  const page = typeof raw.page === 'string' ? Math.max(1, Number(raw.page) || 1) : 1;

  const title =
    page > 1
      ? `Education Blog & College Guides (Page ${page}) | MMT Education`
      : 'Education Blog & College Admission Guides | MMT Education';
  const description =
    'Read verified student guides on Greater Noida and Noida colleges, B.Tech & MBA admissions, college fee comparisons, and career planning after 12th on MMT Education.';

  return buildPageMetadata({
    title,
    description,
    path: '/blog',
    keywords: [
      'best college guides India',
      'best colleges in Greater Noida Noida',
      'best colleges in Delhi NCR',
      'B.Tech MBA BCA BBA admissions 2026 2027',
      'how to choose best college after 12th',
      'college fees vs placement comparison',
      'MMT Education blog',
    ],
    robots: {
      index: page <= 1,
      follow: true,
    },
  });
}

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const page = typeof raw.page === 'string' ? Math.max(1, Number(raw.page) || 1) : 1;

  const result = await queryPublishedBlogs({
    page,
    limit: 50,
  });

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Education Blog', path: '/blog' },
  ]);

  const webPageSchema = buildWebPageSchema({
    name: 'MMT Education Blog — College Guides, Admissions & Career Guidance',
    description:
      'Original education articles, admission checklists, course comparisons, and Noida/Greater Noida campus guides for students.',
    path: '/blog',
    pageType: 'CollectionPage',
  });

  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'MMT Education Blog',
    url: toCanonicalUrl('/blog'),
    description:
      'College discovery, admission timelines, fee comparison, and post-12th career guidance across Greater Noida, Noida, Delhi NCR, and Uttar Pradesh.',
  };

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={webPageSchema} />
      <JsonLd data={blogSchema} />
      <Navbar />
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Blog' },
        ]}
      />
      <main className="bg-white">
        {/* Visual Editorial Blog Hero Section */}
        <section
          aria-labelledby="blog-hero-heading"
          className="relative overflow-hidden border-b border-slate-200/80 bg-white text-mmt-black"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
            {/* Left Copy & CTAs */}
            <div className="text-center lg:col-span-7 lg:text-left">
              <span className="inline-flex items-center gap-2 rounded-full border border-mmt-gold/40 bg-mmt-neutral px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-mmt-green">
                <span className="h-1.5 w-1.5 rounded-full bg-mmt-gold" aria-hidden="true" />
                MMT Education Editorial Hub
              </span>

              <SplitHeading
                as="h1"
                id="blog-hero-heading"
                greenText="Explore Education Insights"
                blackText="& College Guides"
                align="left"
                mobileCenter
                immediate
                showGoldLine
                className="mt-4 text-3xl leading-[1.14] sm:text-4xl lg:text-[3rem]"
              />

              <p className="mt-5 min-h-[3.25rem] text-base font-semibold leading-snug text-mmt-black sm:min-h-[2rem] sm:text-xl">
                <TextType
                  prefix="Read Verified Guides On "
                  prefixClassName="text-mmt-black font-semibold"
                  text={[
                    "Greater Noida Colleges",
                    "B.Tech & MBA Admissions",
                    "Fees & Placements",
                    "Career Planning After 12th",
                  ]}
                  typingSpeed={65}
                  deletingSpeed={35}
                  pauseDuration={1800}
                  typeEffect="rise"
                  cursorStyle="bar"
                  cursorColor="#064B35"
                  startOnVisible
                  loop
                  className="font-bold text-mmt-green"
                />
              </p>

              <p className="mx-auto mt-3 max-w-xl text-pretty text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0">
                Research-backed admission guides, Greater Noida and Noida campus
                breakdowns, transparent fee-vs-placement comparisons, and practical
                career advice after Class 12.
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-3 lg:justify-start">
                <Link
                  href="/colleges"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-mmt-green bg-mmt-green px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:border-mmt-gold/70 hover:bg-mmt-forest hover:shadow-md"
                >
                  <span>Browse Colleges</span>
                  <span className="text-mmt-gold-soft" aria-hidden="true">→</span>
                </Link>
                <Link
                  href="/free-counselling"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-mmt-green bg-white px-5 py-2.5 text-sm font-semibold text-mmt-green transition hover:border-mmt-gold hover:bg-mmt-tint/50"
                >
                  <span>Get Free Counselling</span>
                </Link>
              </div>
            </div>

            {/* Right Hero Visual */}
            <div className="lg:col-span-5">
              <Image
                src="/images/blog/blog-hero-campus-guide.webp"
                alt="Indian university students discussing college admission guides in a sunlit library lounge"
                width={1200}
                height={750}
                priority
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="h-auto w-full rounded-3xl object-cover shadow-md"
              />
            </div>
          </div>
        </section>

        {/* Featured Blog & Article Grid */}
        <BlogListingClient
          items={result.items}
          featured={result.featured}
          page={result.page}
          totalPages={result.totalPages}
          error={result.error}
        />
      </main>
      <Footer />
    </>
  );
}
