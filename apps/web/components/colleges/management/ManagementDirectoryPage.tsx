import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Breadcrumbs, type BreadcrumbItem } from '@/components/colleges/Breadcrumbs';
import { CollegesHero } from '@/components/colleges/CollegesHero';
import { CollegeListingClient } from '@/components/colleges/CollegeListingClient';
import { SplitHeading } from '@/components/animations/SplitHeading';
import { JsonLd } from '@/components/seo/JsonLd';
import { parseCollegeSearchParams } from '@/lib/colleges/filters';
import {
  MANAGEMENT_HUB_FAQS,
  MANAGEMENT_PROGRAMS,
  MANAGEMENT_STATES,
} from '@/lib/colleges/management';
import { getCollegeFilterOptions, queryColleges } from '@/lib/colleges/queries';
import {
  buildBreadcrumbSchema,
  buildCollegeCollectionSchema,
  buildFaqSchema,
} from '@/lib/seo/schema';

export interface ManagementDirectoryProps {
  basePath: string;
  routeTitle: string;
  greenHeading: string;
  blackHeading: string;
  badgeLabel: string;
  description: string;
  breadcrumbItems: BreadcrumbItem[];
  lockedCourseSlug?: 'mba-pgdm' | 'bba' | 'executive-mba';
  lockedStateName?: string;
  rawSearchParams: Record<string, string | string[] | undefined>;
  showProgramCards?: boolean;
  showStateExplorer?: boolean;
}

export async function ManagementDirectoryPage({
  basePath,
  routeTitle,
  greenHeading,
  blackHeading,
  badgeLabel,
  description,
  breadcrumbItems,
  lockedCourseSlug,
  lockedStateName,
  rawSearchParams,
  showProgramCards = true,
  showStateExplorer = true,
}: ManagementDirectoryProps) {
  const parsed = parseCollegeSearchParams(rawSearchParams);

  const effectiveParams = {
    ...parsed,
    stream: 'Management',
    course: lockedCourseSlug ?? parsed.course,
    state: lockedStateName ?? parsed.state,
  };

  const [filterOptions, listingResult] = await Promise.all([
    getCollegeFilterOptions({
      region: effectiveParams.region,
      state: effectiveParams.state,
    }),
    queryColleges(effectiveParams),
  ]);

  const scopedFilterOptions = {
    ...filterOptions,
    streams: filterOptions.streams.filter(
      (s) => s.value.toLowerCase() === 'management'
    ),
    courses: filterOptions.courses.filter(
      (c) => c.stream.toLowerCase() === 'management'
    ),
  };

  const breadcrumbSchema = buildBreadcrumbSchema(
    breadcrumbItems.map((b) => ({
      name: b.label,
      path: b.href || basePath,
    }))
  );

  const collectionSchema = buildCollegeCollectionSchema({
    name: routeTitle,
    description,
    path: basePath,
    items: listingResult.items,
    total: listingResult.total,
    page: listingResult.page,
    limit: listingResult.limit,
  });

  const faqSchema = buildFaqSchema(MANAGEMENT_HUB_FAQS);

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={collectionSchema} />
      <JsonLd data={faqSchema} />
      <Navbar />
      <main>
        <Breadcrumbs items={breadcrumbItems} />

        <CollegesHero
          initialParams={effectiveParams}
          filterOptions={scopedFilterOptions}
          totalCount={listingResult.total}
          basePath={basePath}
          panIndiaDefault
          customBadgeLabel={badgeLabel}
          customGreenHeading={greenHeading}
          customBlackHeading={blackHeading}
          customDescription={description}
          lockedStream="Management"
          lockedCourse={lockedCourseSlug}
        />

        {showProgramCards && (
          <section
            aria-labelledby="management-programs-heading"
            className="border-b border-slate-200/80 bg-white py-8 sm:py-10"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col items-center justify-center gap-3 text-center">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-mmt-green">
                    Choose Your Management Track
                  </span>
                  <SplitHeading
                    as="h2"
                    id="management-programs-heading"
                    greenText="Explore MBA, BBA"
                    blackText="& Executive MBA Colleges"
                    showGoldLine
                    className="mt-1.5 text-xl sm:text-2xl"
                  />
                </div>
                <Link
                  href="/compare"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-mmt-green/25 bg-mmt-tint px-4 py-2 text-xs font-semibold text-mmt-green transition hover:bg-mmt-green hover:text-white"
                >
                  Compare Business Schools ↗
                </Link>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-3">
                {MANAGEMENT_PROGRAMS.map((prog) => {
                  const isActive = lockedCourseSlug === prog.courseSlug;
                  return (
                    <Link
                      key={prog.id}
                      href={prog.href}
                      className={`group flex flex-col justify-between rounded-2xl border p-5 transition ${
                        isActive
                          ? 'border-mmt-green bg-mmt-tint/50 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-mmt-green/60 hover:shadow-md'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center rounded-full border border-mmt-gold/40 bg-mmt-neutral px-2.5 py-0.5 text-[11px] font-bold text-mmt-green">
                            {prog.programGroup}
                          </span>
                          <span className="text-xs font-semibold text-slate-500">
                            {prog.duration}
                          </span>
                        </div>
                        <h3 className="mt-3 text-lg font-extrabold text-mmt-black group-hover:text-mmt-green">
                          {prog.title}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                          {prog.description}
                        </p>
                      </div>

                      <div className="mt-4 border-t border-slate-100 pt-3">
                        <p className="text-[11px] font-semibold text-slate-500">
                          Key Exams: <span className="text-mmt-black">{prog.examsLabel}</span>
                        </p>
                        <div className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-mmt-green">
                          <span>Browse {prog.shortTitle} Colleges</span>
                          <span aria-hidden="true">→</span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        <CollegeListingClient
          params={effectiveParams}
          options={scopedFilterOptions}
          items={listingResult.items}
          total={listingResult.total}
          page={listingResult.page}
          limit={listingResult.limit}
          totalPages={listingResult.totalPages}
          error={listingResult.error}
          basePath={basePath}
          panIndiaDefault
          lockedStream="Management"
          lockedCourse={lockedCourseSlug}
          lockedState={lockedStateName}
          customSectionTitle={
            lockedCourseSlug === 'mba-pgdm'
              ? 'MBA & PGDM Colleges Directory'
              : lockedCourseSlug === 'bba'
                ? 'BBA, BMS & Integrated IPM Colleges Directory'
                : lockedCourseSlug === 'executive-mba'
                  ? 'Executive MBA Colleges Directory'
                  : lockedStateName
                    ? `Management Colleges in ${lockedStateName}`
                    : 'All Management Colleges in India'
          }
          customSectionSubtitle={description}
        />

        {showStateExplorer && (
          <section
            aria-labelledby="management-states-heading"
            className="border-t border-slate-200 bg-mmt-neutral/40 py-10 sm:py-12"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="text-center">
                <SplitHeading
                  as="h2"
                  id="management-states-heading"
                  greenText="Browse Management Colleges"
                  blackText="Across Indian States"
                  align="center"
                  className="text-xl sm:text-2xl"
                />
                <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
                  Discover verified MBA, BBA, and Executive MBA campuses by state across India.
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {MANAGEMENT_STATES.slice(0, 12).map((st) => {
                  const isCurrent =
                    lockedStateName?.toLowerCase() === st.state.toLowerCase();
                  return (
                    <Link
                      key={st.slug}
                      href={`/management-colleges/${st.slug}`}
                      className={`rounded-xl border p-4 transition ${
                        isCurrent
                          ? 'border-mmt-green bg-mmt-tint/50'
                          : 'border-slate-200 bg-white hover:border-mmt-green/60 hover:shadow-sm'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-extrabold text-mmt-black">
                          {st.label}
                        </h3>
                        <span className="text-xs font-bold text-mmt-green">→</span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-xs text-slate-500">
                        {st.highlights}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        <section
          aria-labelledby="management-faq-heading"
          className="border-t border-slate-200 bg-white py-10 sm:py-12"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <SplitHeading
                as="h2"
                id="management-faq-heading"
                greenText="Management Admissions"
                blackText="Frequently Asked Questions"
                align="center"
                className="text-xl sm:text-2xl"
              />
            </div>

            <div className="mt-6 space-y-3">
              {MANAGEMENT_HUB_FAQS.map((faq) => (
                <details
                  key={faq.question}
                  className="rounded-xl border border-slate-200 bg-mmt-neutral/30 p-4 open:bg-white open:shadow-sm"
                >
                  <summary className="cursor-pointer list-none font-bold text-mmt-black">
                    {faq.question}
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
