import type { Metadata } from 'next';
import { ManagementDirectoryPage } from '@/components/colleges/management/ManagementDirectoryPage';
import { buildPageMetadata } from '@/lib/seo/metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: 'Best Executive MBA Colleges in India | EPGP, PGPX & Hybrid – MMT Education',
    description:
      'Compare 1-year residential and weekend/hybrid Executive MBA colleges in India including IIM Ahmedabad PGPX, IIM Bangalore EPGP, IIM Calcutta MBAEx, ISB PGPMAX, XLRI GMP, and FMS Executive.',
    path: '/executive-mba-colleges',
    keywords: [
      'best Executive MBA colleges in India',
      'IIM PGPX EPGP MBAEx fees',
      'ISB PGPMAX Executive MBA',
      'weekend Executive MBA working professionals India',
      'MMT Education',
    ],
  });
}

export default async function ExecutiveMbaCollegesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const rawSearchParams = await searchParams;
  return (
    <ManagementDirectoryPage
      basePath="/executive-mba-colleges"
      routeTitle="Best Executive MBA Colleges in India | MMT Education"
      greenHeading="Explore Executive MBA"
      blackHeading="Colleges in India"
      badgeLabel="Executive Leadership • Working Professionals"
      description="Compare full-time 1-year (PGPX, EPGP, MBAEx, IPMX, PGPM) and weekend/hybrid Executive MBA programs across India with verified GMAT/CAT criteria, fees, and mandatory work-experience details."
      breadcrumbItems={[
        { label: 'Home', href: '/' },
        { label: 'Management Colleges', href: '/management-colleges' },
        { label: 'Executive MBA Colleges' },
      ]}
      lockedCourseSlug="executive-mba"
      rawSearchParams={rawSearchParams}
      showProgramCards
      showStateExplorer
    />
  );
}
