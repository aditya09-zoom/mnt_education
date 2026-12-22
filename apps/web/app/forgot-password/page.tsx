import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/AuthShell';
import { ForgotPasswordClient } from '@/components/auth/ForgotPasswordClient';
import { sanitizeRedirectPath } from '@/lib/auth/redirect';

export const metadata: Metadata = {
  title: 'Forgot Password | MMT Education CampusGuide',
  robots: { index: false, follow: true },
};

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const rawParams = await searchParams;
  const rawRedirect = Array.isArray(rawParams.redirect)
    ? rawParams.redirect[0]
    : rawParams.redirect;
  const safeRedirect = sanitizeRedirectPath(rawRedirect, '/free-counselling');

  return (
    <AuthShell
      badgeText="Account Recovery"
      asideHeading="Recover Account Access Securely"
      asideSubtitle="Reset your password via your verified student email to resume your college counselling and discovery session."
    >
      <ForgotPasswordClient redirectTo={safeRedirect} />
    </AuthShell>
  );
}
