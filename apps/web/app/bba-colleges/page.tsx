import type { Metadata } from 'next';
import { ManagementDirectoryPage } from '@/components/colleges/management/ManagementDirectoryPage';
import { buildPageMetadata } from '@/lib/seo/metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: 'Best BBA, BMS & IPM Colleges in India | Admissions & Fees – MMT Education',
    description:
      'Discover top BBA, BMS, BBA FIA, and 5-year Integrated BBA+MBA (IPM) colleges in India accepting CUET UG, IPMAT, JIPMAT, NPAT, and SET after Class 12.',
    path: '/bba-colleges',
    keywords: [
      'best BBA colleges in India',
      'top BMS BBA FIA colleges Delhi',
      '5 year IPM BBA MBA colleges',
      'BBA admission CUET IPMAT NPAT SET',
      'MMT Education',
    ],
  });
}

export default async function BbaCollegesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const rawSearchParams = await searchParams;
  return (
    <ManagementDirectoryPage
      basePath="/bba-colleges"
      routeTitle="Best BBA, BMS & IPM Colleges in India | MMT Education"
      greenHeading="Explore Top BBA, BMS & IPM"
      blackHeading="Colleges in India"
      badgeLabel="Undergraduate Management • After 12th"
      description="Compare India's leading undergraduate BBA, BMS, BBA (FIA), and 5-year Integrated Programme in Management (IPM) institutions by CUET, IPMAT, JIPMAT, NPAT, and SET admissions."
      breadcrumbItems={[
        { label: 'Home', href: '/' },
        { label: 'Management Colleges', href: '/management-colleges' },
        { label: 'BBA, BMS & IPM Colleges' },
      ]}
      lockedCourseSlug="bba"
      rawSearchParams={rawSearchParams}
      showProgramCards
      showStateExplorer
    />
  );
}
