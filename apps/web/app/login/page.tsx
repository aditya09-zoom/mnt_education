import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createServerSupabaseClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import { sanitizeRedirectPath } from '@/lib/auth/redirect';
import { AuthShell } from '@/components/auth/AuthShell';
import { LoginFormClient } from '@/components/auth/LoginFormClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Log In | MMT Education CampusGuide',
  description:
    'Log in to your MMT Education CampusGuide student account to access free college counselling and personalized admission guidance.',
  robots: { index: false, follow: true },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const rawParams = await searchParams;
  const rawRedirect = Array.isArray(rawParams.redirect)
    ? rawParams.redirect[0]
    : rawParams.redirect;
  const callbackError = Array.isArray(rawParams.error)
    ? rawParams.error[0]
    : rawParams.error;
  const safeRedirect = sanitizeRedirectPath(rawRedirect, '/colleges');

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
      badgeText="Verified Student Access"
      asideHeading="Welcome Back to Your Academic Journey"
      asideSubtitle="Sign in to book your 1-on-1 free counselling session and continue shortlisting colleges across Uttar Pradesh & Delhi NCR."
    >
      <LoginFormClient redirectTo={safeRedirect} callbackError={callbackError ?? null} />
    </AuthShell>
  );
}
