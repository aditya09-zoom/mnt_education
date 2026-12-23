import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { buildLoginRedirectUrl } from '@/lib/auth/redirect';
import { ensureStudentProfile, type StudentProfileRecord } from '@/lib/student/profile';
import { ProfileOverviewClient } from '@/components/profile/ProfileOverviewClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Student Profile | MMT Education',
  description: 'View your student profile, saved colleges wishlist, and college comparisons on MMT Education.',
  robots: { index: false, follow: false },
};

export default async function ProfilePage() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(buildLoginRedirectUrl('/profile'));
  }

  const profileRow = await ensureStudentProfile(supabase, user);
  const profile: StudentProfileRecord = profileRow ?? {
    id: user.id,
    email: user.email ?? '',
    full_name: user.user_metadata?.full_name
      ? String(user.user_metadata.full_name)
      : null,
    phone: user.user_metadata?.phone ? String(user.user_metadata.phone) : null,
    city: null,
    state: null,
    email_verified: Boolean(user.email_confirmed_at),
  };

  const [wishlistRes, compareRes, enquiryRes] = await Promise.all([
    supabase
      .from('saved_colleges')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id),
    supabase
      .from('college_comparisons')
      .select('college_ids')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('counselling_enquiries')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id),
  ]);

  const compareIds = Array.isArray(compareRes.data?.college_ids)
    ? compareRes.data.college_ids.slice(0, 4)
    : [];

  return (
    <ProfileOverviewClient
      initialProfile={profile}
      initialWishlistCount={wishlistRes.count ?? 0}
      initialCompareCount={compareIds.length}
      initialEnquiryCount={enquiryRes.count ?? 0}
    />
  );
}
