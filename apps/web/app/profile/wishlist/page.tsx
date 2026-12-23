import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { buildLoginRedirectUrl } from '@/lib/auth/redirect';
import { ensureStudentProfile } from '@/lib/student/profile';
import { getCollegesForWishlist } from '@/lib/colleges/queries';
import { WishlistPageClient } from '@/components/profile/WishlistPageClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'My Wishlist | Student Profile | MMT Education',
  description: 'View and manage your saved colleges on MMT Education.',
  robots: { index: false, follow: false },
};

export default async function WishlistPage() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(buildLoginRedirectUrl('/profile/wishlist'));
  }

  const [profileRow, savedRowsRes] = await Promise.all([
    ensureStudentProfile(supabase, user),
    supabase
      .from('saved_colleges')
      .select('college_id')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
  ]);

  const savedIds = (savedRowsRes.data ?? []).map((row) => String(row.college_id));
  const initialColleges = await getCollegesForWishlist(savedIds);
  const studentName =
    profileRow?.full_name ??
    (user.user_metadata?.full_name ? String(user.user_metadata.full_name) : null);
  const studentEmail = profileRow?.email ?? user.email ?? '';

  return (
    <WishlistPageClient
      studentName={studentName}
      studentEmail={studentEmail}
      initialColleges={initialColleges}
    />
  );
}
