import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createServerSupabaseClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import { sanitizeRedirectPath } from '@/lib/auth/redirect';
import { AuthShell } from '@/components/auth/AuthShell';
import { SignupFormClient } from '@/components/auth/SignupFormClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Create Account | MMT Education CampusGuide',
  description:
    'Create your free MMT Education CampusGuide student account to unlock free 1-on-1 college counselling and admission guidance.',
  robots: { index: false, follow: true },
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const rawParams = await searchParams;
  const rawRedirect = Array.isArray(rawParams.redirect)
    ? rawParams.redirect[0]
    : rawParams.redirect;
  const safeRedirect = sanitizeRedirectPath(rawRedirect, '/free-counselling');

  if (isSupabaseServerConfigured()) {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      redirect(safeRedirect);
    }
  }

  return (
    <AuthShell
      badgeText="Free Student Account"
      asideHeading="Start Your College Discovery Journey"
      asideSubtitle="Sign up in under a minute to access free 1-on-1 counselling, compare verified fee structures, and shortlist top campuses."
    >
      <SignupFormClient redirectTo={safeRedirect} />
    </AuthShell>
  );
}
