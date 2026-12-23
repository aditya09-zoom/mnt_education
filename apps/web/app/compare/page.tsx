import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createServerSupabaseClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import { buildLoginRedirectUrl } from '@/lib/auth/redirect';
import {
  getCollegesForComparison,
  getPublishedCollegePickerOptions,
} from '@/lib/colleges/queries';
import type { CollegeDetail } from '@/lib/colleges/types';
import { CompareClient } from '@/components/compare/CompareClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbSchema, buildWebPageSchema } from '@/lib/seo/schema';

export const dynamic = 'force-dynamic';

const COMPARE_TITLE = 'Compare Best Colleges Side by Side | Fees & Placements – MMT Education';
const COMPARE_DESCRIPTION =
  'Compare up to 4 best colleges in Uttar Pradesh and Delhi NCR side by side across annual tuition fees, placement packages, courses, rankings, NAAC accreditations, and campus facilities.';

export const metadata: Metadata = buildPageMetadata({
  title: COMPARE_TITLE,
  description: COMPARE_DESCRIPTION,
  path: '/compare',
  keywords: [
    'compare colleges side by side',
    'college comparison tool India',
    'compare college fees and placements',
    'best college comparison Delhi NCR Noida Greater Noida',
    'compare B.Tech MBA Law colleges',
    'MMT Education compare colleges',
  ],
  robots: { index: false, follow: false },
});

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const rawParams = await searchParams;
  const rawIdsParam = Array.isArray(rawParams.ids)
    ? rawParams.ids[0]
    : rawParams.ids;
  const currentTarget = rawIdsParam
    ? `/compare?ids=${encodeURIComponent(rawIdsParam)}`
    : '/compare';

  if (!isSupabaseServerConfigured()) {
    redirect(buildLoginRedirectUrl(currentTarget));
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect(buildLoginRedirectUrl(currentTarget));
  }

  let initialIds: string[] = [];

  if (rawIdsParam) {
    initialIds = Array.from(
      new Set(
        rawIdsParam
          .split(',')
          .map((v) => v.trim())
          .filter((v) => UUID_RE.test(v))
      )
    ).slice(0, 4);
  } else {
    const { data: row } = await supabase
      .from('college_comparisons')
      .select('college_ids')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (Array.isArray(row?.college_ids)) {
      initialIds = Array.from(
        new Set(
          row.college_ids.map(String).filter((id) => UUID_RE.test(id))
        )
      ).slice(0, 4);
    }
  }

  const [initialColleges, pickerOptions]: [
    CollegeDetail[],
    Awaited<ReturnType<typeof getPublishedCollegePickerOptions>>,
  ] = await Promise.all([
    initialIds.length > 0 ? getCollegesForComparison(initialIds) : Promise.resolve([]),
    getPublishedCollegePickerOptions(),
  ]);

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Colleges', path: '/colleges' },
          { name: 'Compare Colleges', path: '/compare' },
        ])}
      />
      <JsonLd
        data={buildWebPageSchema({
          name: COMPARE_TITLE,
          description: COMPARE_DESCRIPTION,
          path: '/compare',
        })}
      />
      <CompareClient
        initialColleges={initialColleges}
        pickerOptions={pickerOptions}
      />
    </>
  );
}
