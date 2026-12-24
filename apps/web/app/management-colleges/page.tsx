import type { Metadata } from 'next';
import { ManagementDirectoryPage } from '@/components/colleges/management/ManagementDirectoryPage';
import { buildPageMetadata } from '@/lib/seo/metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: 'Top Management Colleges in India (MBA, BBA, Executive MBA) | MMT Education',
    description:
      'Discover top management colleges across India offering MBA/PGDM, BBA/BMS/IPM, and Executive MBA programs. Compare IIMs, IITs, FMS, XLRI, SPJIMR, ISB, and leading business schools by fees, exams, and placements.',
    path: '/management-colleges',
    keywords: [
      'top management colleges in India',
      'best MBA colleges in India',
      'best BBA colleges in India',
      'best Executive MBA colleges in India',
      'IIM MBA fees and placements',
      'MMT Education',
      'CampusGuide',
    ],
  });
}

export default async function ManagementCollegesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const rawSearchParams = await searchParams;
  return (
    <ManagementDirectoryPage
      basePath="/management-colleges"
      routeTitle="Top Management Colleges in India | MMT Education"
      greenHeading="Explore Top Management Colleges"
      blackHeading="Across India"
      badgeLabel="Pan-India Directory • MBA, BBA & Executive MBA"
      description="Compare verified IIMs, IIT management departments, FMS Delhi, XLRI, SPJIMR, ISB, NMIMS, and premier business schools across 19 Indian states by fees, entrance exams, study modes, and placement packages."
      breadcrumbItems={[
        { label: 'Home', href: '/' },
        { label: 'Management Colleges' },
      ]}
      rawSearchParams={rawSearchParams}
      showProgramCards
      showStateExplorer
    />
  );
}
