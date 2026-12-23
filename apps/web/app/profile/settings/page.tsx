import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { buildLoginRedirectUrl } from '@/lib/auth/redirect';
import { ensureStudentProfile, type StudentProfileRecord } from '@/lib/student/profile';
import { ProfileSettingsClient } from '@/components/profile/ProfileSettingsClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Account Settings | Student Profile | MMT Education',
  description: 'Manage your MMT Education student account details.',
  robots: { index: false, follow: false },
};

export default async function ProfileSettingsPage() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(buildLoginRedirectUrl('/profile/settings'));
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

  return <ProfileSettingsClient initialProfile={profile} />;
}
