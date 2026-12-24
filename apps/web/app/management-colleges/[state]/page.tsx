import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ManagementDirectoryPage } from '@/components/colleges/management/ManagementDirectoryPage';
import { resolveManagementStateSlug } from '@/lib/colleges/management';
import { buildPageMetadata } from '@/lib/seo/metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ state: string }>;
}): Promise<Metadata> {
  const { state } = await params;
  const matched = resolveManagementStateSlug(state);
  if (!matched) {
    return buildPageMetadata({
      title: 'Management Colleges Not Found | MMT Education',
      description: 'Explore verified MBA, BBA, and Executive MBA colleges across India.',
      path: '/management-colleges',
      robots: { index: false, follow: true },
    });
  }

  return buildPageMetadata({
    title: `Top Management Colleges in ${matched.label} (MBA, BBA, Executive MBA) | MMT Education`,
    description: `Explore verified MBA, PGDM, BBA, and Executive MBA colleges in ${matched.label} (${matched.highlights}). Compare fees, accepted exams, and placement packages.`,
    path: `/management-colleges/${matched.slug}`,
    keywords: [
      `management colleges in ${matched.label}`,
      `best MBA colleges in ${matched.label}`,
      `best BBA colleges in ${matched.label}`,
      `Executive MBA in ${matched.label}`,
      'MMT Education',
    ],
  });
}

export default async function ManagementCollegesByStatePage({
  params,
  searchParams,
}: {
  params: Promise<{ state: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ state }, rawSearchParams] = await Promise.all([params, searchParams]);
  const matched = resolveManagementStateSlug(state);
  if (!matched) {
    notFound();
  }

  return (
    <ManagementDirectoryPage
      basePath={`/management-colleges/${matched.slug}`}
      routeTitle={`Top Management Colleges in ${matched.label} | MMT Education`}
      greenHeading="Management Colleges"
      blackHeading={`in ${matched.label}`}
      badgeLabel={`${matched.label} • MBA, BBA & Executive MBA`}
      description={`Browse verified MBA/PGDM, BBA/IPM, and Executive MBA institutions in ${matched.label}, including ${matched.highlights}.`}
      breadcrumbItems={[
        { label: 'Home', href: '/' },
        { label: 'Management Colleges', href: '/management-colleges' },
        { label: matched.label },
      ]}
      lockedStateName={matched.state}
      rawSearchParams={rawSearchParams}
      showProgramCards={false}
      showStateExplorer
    />
  );
}
