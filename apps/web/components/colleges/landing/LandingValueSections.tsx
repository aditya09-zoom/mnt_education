import Image from 'next/image';
import Link from 'next/link';
import type { CollegeFilterOptions } from '@/lib/colleges/types';
import { ALLOWED_CITIES, ALLOWED_STATE, buildCollegesUrl } from '@/lib/colleges/filters';
import { SplitHeading } from '../../animations/SplitHeading';
import { Label } from '../../ui';

const trustPillars = [
  'Organized college information',
  'Course and fee comparisons',
  'Admission information',
  'Placement information',
  'College location details',
  'Easy college discovery',
  'Verified information wherever official sources are available',
];

const whyChooseItems = [
  {
    iconSrc: '/images/icons/discover-colleges.jpg',
    title: 'Discover the Right Colleges',
    desc: 'Explore colleges based on location, courses and preferences.',
  },
  {
    iconSrc: '/images/icons/compare-fees.jpg',
    title: 'Compare Course and Fee Information',
    desc: 'Understand available courses and fee structures.',
  },
  {
    iconSrc: '/images/icons/admissions-checklist.jpg',
    title: 'Understand Admission Requirements',
    desc: 'Explore eligibility, entrance exams and admission details.',
  },
  {
    iconSrc: '/images/icons/placements-career.jpg',
    title: 'Explore Placement Information',
    desc: 'Review available placement statistics and recruiter information.',
  },
  {
    iconSrc: '/images/icons/location-pin.jpg',
    title: 'Find Colleges by Location',
    desc: 'Discover colleges in Noida and Greater Noida.',
  },
  {
    iconSrc: '/images/icons/verified-shield.jpg',
    title: 'Make Informed Decisions',
    desc: 'Access organized information in one place.',
  },
];

const whenToExploreItems = [
  {
    iconSrc: '/images/icons/graduation-books.jpg',
    title: 'After Class 12',
    desc: 'Explore colleges, courses, eligibility and admission opportunities.',
  },
  {
    iconSrc: '/images/icons/admissions-checklist.jpg',
    title: 'During College Applications',
    desc: 'Understand application processes, entrance exams and important dates.',
  },
  {
    iconSrc: '/images/icons/compare-cards.jpg',
    title: 'While Comparing Colleges',
    desc: 'Compare fees, locations, courses and available placement information.',
  },
  {
    iconSrc: '/images/icons/discover-colleges.jpg',
    title: 'When Choosing a Specialization',
    desc: 'Discover colleges offering the preferred course or stream.',
  },
  {
    iconSrc: '/images/icons/location-pin.jpg',
    title: 'When Looking for Colleges Nearby',
    desc: 'Explore institutions in Noida and Greater Noida.',
  },
];

const stepsList = [
  {
    step: '01',
    title: 'Select Your Preferred Course',
    desc: 'Choose a stream or specific degree program that matches your career goals.',
  },
  {
    step: '02',
    title: 'Choose Your City or Location',
    desc: 'Narrow your search between Noida and Greater Noida in Uttar Pradesh.',
  },
  {
    step: '03',
    title: 'Explore Matching Colleges',
    desc: 'Filter published colleges by fees, ownership type, and accreditation.',
  },
  {
    step: '04',
    title: 'Review College Details and Make an Informed Choice',
    desc: 'Inspect full course tables, admission processes, and official links.',
  },
];

const CITY_DESCRIPTIONS: Record<(typeof ALLOWED_CITIES)[number], string> = {
  'Greater Noida':
    'An established education hub featuring university campuses and dedicated law schools along Knowledge Park, TechZone, and the Yamuna Expressway.',
  Noida:
    'A well-connected NCR education and corporate corridor offering multidisciplinary university campuses and legal studies programs.',
};

export function TrustCredibilitySection({
  publishedCollegesCount,
  availableCoursesCount,
  coveredCitiesCount,
}: {
  publishedCollegesCount: number;
  availableCoursesCount: number;
  coveredCitiesCount: number;
}) {
  const realStats = [
    ...(publishedCollegesCount > 0
      ? [
          {
            iconSrc: '/images/icons/discover-colleges.jpg',
            value: String(publishedCollegesCount),
            label:
              publishedCollegesCount === 1
                ? 'Published College'
                : 'Published Colleges',
          },
        ]
      : []),
    ...(availableCoursesCount > 0
      ? [
          {
            iconSrc: '/images/icons/graduation-books.jpg',
            value: String(availableCoursesCount),
            label:
              availableCoursesCount === 1
                ? 'Available Course'
                : 'Available Courses',
          },
        ]
      : []),
    ...(coveredCitiesCount > 0
      ? [
          {
            iconSrc: '/images/icons/location-pin.jpg',
            value: String(coveredCitiesCount),
            label: coveredCitiesCount === 1 ? 'Covered City' : 'Covered Cities',
          },
        ]
      : []),
  ];

  return (
    <section
      aria-labelledby="trust-heading"
      className="border-b border-slate-100 bg-white py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="text-center lg:col-span-7 lg:text-left">
            <Label>Independent Discovery Platform</Label>
            <SplitHeading
              as="h2"
              id="trust-heading"
              greenText="Make Your College Decision"
              blackText="With Confidence"
              align="left"
              mobileCenter
              className="mt-3 text-2xl sm:text-3xl"
            />
            <p className="mx-auto mt-3.5 max-w-2xl text-pretty text-sm leading-relaxed text-slate-600 sm:text-base lg:mx-0">
              MMT Education structures publicly available and officially sourced college
              details in one place to help students research institutions objectively.
            </p>

            <ul className="mx-auto mt-5 grid max-w-xl gap-2.5 text-left sm:grid-cols-2 lg:mx-0 lg:max-w-none">
              {trustPillars.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-sm font-medium text-mmt-black"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-mmt-green text-[10px] font-bold text-mmt-gold-soft"
                  >
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {realStats.length > 0 && (
            <div className="lg:col-span-5">
              <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-3 lg:grid-cols-1">
                {realStats.map((stat) => (
                  <div
                    key={stat.label}
                    className="flex items-center gap-3.5 rounded-xl border border-slate-100 bg-mmt-neutral p-3.5"
                  >
                    <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-slate-200/80 bg-white p-1">
                      <Image
                        src={stat.iconSrc}
                        alt=""
                        width={44}
                        height={44}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div>
                      <p className="text-2xl font-extrabold leading-none text-mmt-green">
                        {stat.value}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-mmt-black sm:text-sm">
                        {stat.label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function WhyChooseSection() {
  return (
    <section aria-labelledby="why-choose-heading" className="bg-white py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Label tone="gold">Built for Students &amp; Parents</Label>
          <SplitHeading
            as="h2"
            id="why-choose-heading"
            greenText="Why Choose MMT Education"
            blackText="For College Discovery?"
            className="mt-3 text-2xl sm:text-3xl"
          />
        </div>

        <div className="mt-9 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {whyChooseItems.map((item) => (
            <article
              key={item.title}
              className="rounded-2xl border border-slate-200/90 bg-white p-4 text-center shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-mmt-green/35 hover:shadow-md sm:p-6 sm:text-left"
            >
              <div className="mx-auto grid h-12 w-12 place-items-center overflow-hidden rounded-2xl border border-slate-100 bg-white p-1.5 shadow-sm sm:mx-0 sm:h-14 sm:w-14">
                <Image
                  src={item.iconSrc}
                  alt=""
                  width={48}
                  height={48}
                  className="h-full w-full object-contain"
                />
              </div>
              <h3 className="mt-3 text-sm font-bold text-mmt-green sm:mt-4 sm:text-lg">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {item.desc}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WhenToChooseSection() {
  return (
    <section
      aria-labelledby="when-to-explore-heading"
      className="border-t border-slate-100 bg-white py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Label>Every Stage of Your Search</Label>
          <SplitHeading
            as="h2"
            id="when-to-explore-heading"
            greenText="When Should You Start"
            blackText="Exploring Colleges?"
            className="mt-3 text-2xl sm:text-3xl"
          />
        </div>

        <div className="mt-9 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          {whenToExploreItems.map((item) => (
            <article
              key={item.title}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-3.5 text-center shadow-sm transition-all duration-200 last:col-span-2 hover:-translate-y-0.5 hover:border-mmt-green/35 hover:shadow-md sm:p-5 sm:text-left sm:last:col-span-1"
            >
              <div className="mx-auto grid h-11 w-11 place-items-center overflow-hidden rounded-xl border border-slate-100 bg-white p-1 shadow-sm sm:mx-0 sm:h-12 sm:w-12">
                <Image
                  src={item.iconSrc}
                  alt=""
                  width={44}
                  height={44}
                  className="h-full w-full object-contain"
                />
              </div>
              <h3 className="mt-3 text-sm font-bold text-mmt-green sm:mt-3.5 sm:text-base">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {item.desc}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="border-t border-slate-100 bg-white py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Label tone="gold">How MMT Education Works</Label>
          <SplitHeading
            as="h2"
            id="how-it-works-heading"
            greenText="Find Your College"
            blackText="In Simple Steps"
            className="mt-3 text-2xl sm:text-3xl"
          />
        </div>

        <ol className="mt-9 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {stepsList.map((s) => (
            <li
              key={s.step}
              className="relative rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-mmt-green/35 hover:shadow-md sm:p-6"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-mmt-gold/60 bg-mmt-green text-xs font-extrabold text-white sm:h-9 sm:w-9">
                {s.step}
              </span>
              <h3 className="mt-3 text-sm font-bold text-mmt-green sm:mt-4 sm:text-lg">
                {s.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {s.desc}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-8 text-center">
          <Link
            href={buildCollegesUrl({ state: ALLOWED_STATE })}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-mmt-green bg-mmt-green px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:border-mmt-gold/70 hover:bg-mmt-forest hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green"
          >
            <span>Explore Colleges</span>
            <span className="text-mmt-gold-soft" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

export function ExploreByCitySection({
  filterOptions,
}: {
  filterOptions: CollegeFilterOptions;
}) {
  const cityCountMap = new Map(
    filterOptions.cities.map((c) => [c.value.toLowerCase(), c.count])
  );

  return (
    <section
      aria-labelledby="explore-by-city-heading"
      className="border-t border-slate-100 bg-white py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Label>Explore Colleges by Location</Label>
          <SplitHeading
            as="h2"
            id="explore-by-city-heading"
            greenText="Explore Top Colleges"
            blackText="By City"
            className="mt-3 text-2xl sm:text-3xl"
          />
          <p className="mt-3 text-pretty text-sm text-slate-600 sm:text-base">
            Currently featuring published colleges in Noida and Greater Noida, Uttar
            Pradesh.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {ALLOWED_CITIES.map((city) => {
            const count = cityCountMap.get(city.toLowerCase()) ?? 0;
            const href = buildCollegesUrl({ state: ALLOWED_STATE, city });
            return (
              <article
                key={city}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-mmt-green/35 hover:shadow-md"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="grid h-12 w-12 place-items-center overflow-hidden rounded-xl border border-slate-100 bg-white p-1 shadow-sm">
                        <Image
                          src="/images/icons/location-pin.jpg"
                          alt=""
                          width={44}
                          height={44}
                          className="h-full w-full object-contain"
                        />
                      </span>
                      <div>
                        <h3 className="text-xl font-extrabold text-mmt-green">{city}</h3>
                        <p className="text-xs font-medium text-slate-500">
                          {ALLOWED_STATE}
                        </p>
                      </div>
                    </div>

                    <span className="rounded-full border border-mmt-gold/40 bg-mmt-neutral px-3 py-1 text-xs font-bold text-mmt-green">
                      {count} {count === 1 ? 'Published College' : 'Published Colleges'}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-slate-600">
                    {CITY_DESCRIPTIONS[city]}
                  </p>
                </div>

                <div className="mt-6 text-center sm:text-left">
                  <Link
                    href={href}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-mmt-green bg-mmt-green px-5 py-2.5 text-sm font-semibold text-white transition hover:border-mmt-gold/70 hover:bg-mmt-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green"
                  >
                    <span>Explore Colleges</span>
                    <span className="text-mmt-gold-soft" aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
