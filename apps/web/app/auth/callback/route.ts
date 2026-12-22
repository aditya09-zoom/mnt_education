import { NextRequest, NextResponse } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createServerSupabaseClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import { sanitizeRedirectPath } from '@/lib/auth/redirect';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const rawRedirect = searchParams.get('redirect') || searchParams.get('next');
  const redirectPath = sanitizeRedirectPath(rawRedirect, '/free-counselling');

  if (!isSupabaseServerConfigured()) {
    return NextResponse.redirect(
      new URL(`/login?redirect=${encodeURIComponent(redirectPath)}&error=config`, origin)
    );
  }

  const supabase = await createServerSupabaseClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      if (type === 'recovery') {
        return NextResponse.redirect(new URL('/reset-password', origin));
      }
      return NextResponse.redirect(new URL(redirectPath, origin));
    }
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) {
      if (type === 'recovery') {
        return NextResponse.redirect(new URL('/reset-password', origin));
      }
      return NextResponse.redirect(new URL(redirectPath, origin));
    }
  }

  return NextResponse.redirect(
    new URL(
      `/login?redirect=${encodeURIComponent(redirectPath)}&error=verification_failed`,
      origin
    )
  );
}
