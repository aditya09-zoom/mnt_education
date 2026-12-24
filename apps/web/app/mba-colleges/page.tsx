import type { Metadata } from 'next';
import { ManagementDirectoryPage } from '@/components/colleges/management/ManagementDirectoryPage';
import { buildPageMetadata } from '@/lib/seo/metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: 'Best MBA & PGDM Colleges in India | Fees, Cutoffs & Placements – MMT Education',
    description:
      'Explore top MBA and PGDM colleges across India accepting CAT, XAT, GMAT, NMAT, SNAP, and CMAT. Compare fees, specializations, and average CTC packages across IIMs and private B-schools.',
    path: '/mba-colleges',
    keywords: [
      'best MBA colleges in India',
      'top PGDM colleges in India',
      'MBA admission CAT XAT NMAT SNAP',
      'IIM XLRI FMS SPJIMR fees',
      'MMT Education',
    ],
  });
}

export default async function MbaCollegesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const rawSearchParams = await searchParams;
  return (
    <ManagementDirectoryPage
      basePath="/mba-colleges"
      routeTitle="Best MBA & PGDM Colleges in India | MMT Education"
      greenHeading="Explore Top MBA & PGDM"
      blackHeading="Colleges in India"
      badgeLabel="Postgraduate Management • MBA / PGDM"
      description="Filter accredited full-time MBA and PGDM business schools across India by CAT, XAT, NMAT, SNAP, and CMAT acceptance, tuition bracket, state, and average placement package."
      breadcrumbItems={[
        { label: 'Home', href: '/' },
        { label: 'Management Colleges', href: '/management-colleges' },
        { label: 'MBA & PGDM Colleges' },
      ]}
      lockedCourseSlug="mba-pgdm"
      rawSearchParams={rawSearchParams}
      showProgramCards
      showStateExplorer
    />
  );
}
