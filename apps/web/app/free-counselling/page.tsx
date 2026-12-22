import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import FreeCounsellingClient, {
  type CounsellingCollegeOption,
  type CounsellingEnquiryItem,
} from '@/components/counselling/FreeCounsellingClient';
import { buildLoginRedirectUrl } from '@/lib/auth/redirect';
import { createServerSupabaseClient, isSupabaseServerConfigured } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Free Admission Counselling | MMT Education & CampusGuide',
  description:
    'Book your personalized 1-on-1 free college admission counselling session with MMT Education advisors.',
  robots: { index: false, follow: false },
};

const DEFAULT_STREAMS = ['Engineering', 'Law', 'Management', 'Medical', 'Arts & Science', 'Design'];

export default async function FreeCounsellingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const collegeSlug = typeof params.college === 'string' ? params.college : '';
  const initialStream = typeof params.stream === 'string' ? params.stream : '';
  const initialCity = typeof params.city === 'string' ? params.city : '';

  const qs = new URLSearchParams();
  if (collegeSlug) qs.set('college', collegeSlug);
  if (initialStream) qs.set('stream', initialStream);
  if (initialCity) qs.set('city', initialCity);
  const currentTarget = qs.toString() ? `/free-counselling?${qs.toString()}` : '/free-counselling';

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

  const [{ data: profile }, { data: collegeRows }, { data: streamRows }, { data: enquiryRows }] =
    await Promise.all([
      supabase
        .from('profiles')
        .select('full_name, email, phone, email_verified')
        .eq('id', user.id)
        .maybeSingle(),
      supabase
        .from('colleges')
        .select('id, name, slug')
        .eq('status', 'PUBLISHED')
        .is('deleted_at', null)
        .order('name', { ascending: true })
        .limit(100),
      supabase
        .from('courses')
        .select('stream')
        .eq('status', 'PUBLISHED')
        .is('deleted_at', null)
        .not('stream', 'is', null)
        .limit(200),
      supabase
        .from('enquiries')
        .select(
          'id, student_name, interested_course_name, preferred_college_name, preferred_location, lead_status, created_at'
        )
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10),
    ]);

  const dbStreams = Array.from(
    new Set(
      ((streamRows as Array<{ stream?: string | null }> | null) ?? [])
        .map((r) => (r.stream ? r.stream.trim() : ''))
        .filter(Boolean)
    )
  );
  const mergedStreams = Array.from(new Set([...dbStreams, ...DEFAULT_STREAMS])).sort((a, b) =>
    a.localeCompare(b)
  );

  const metadataName =
    typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : '';
  const metadataPhone = typeof user.user_metadata?.phone === 'string' ? user.user_metadata.phone : '';

  return (
    <>
      <Navbar />
      <main>
        <FreeCounsellingClient
          user={{
            id: user.id,
            email: profile?.email || user.email || '',
            fullName: profile?.full_name || metadataName,
            phone: profile?.phone || metadataPhone,
            emailVerified: Boolean(profile?.email_verified ?? user.email_confirmed_at),
          }}
          colleges={((collegeRows as CounsellingCollegeOption[] | null) ?? []).map((c) => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
          }))}
          streams={mergedStreams}
          initialCollegeSlug={collegeSlug}
          initialStream={initialStream}
          initialCity={initialCity}
          initialEnquiries={(enquiryRows as CounsellingEnquiryItem[] | null) ?? []}
        />
      </main>
      <Footer />
    </>
  );
}
