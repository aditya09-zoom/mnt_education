import { NextRequest, NextResponse } from 'next/server';
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from '@/lib/supabase/server';
import {
  buildRateLimitKey,
  checkLoginRateLimit,
  clearLoginRateLimit,
  getClientIp,
  LOCKOUT_WINDOW_MS,
  MAX_LOGIN_ATTEMPTS,
  RATE_LIMIT_COOKIE_NAME,
  recordFailedLoginAttempt,
  serializeRateLimitCookie,
} from '@/lib/auth/rateLimit';

export async function POST(req: NextRequest) {
  if (!isSupabaseServerConfigured()) {
    return NextResponse.json(
      { error: 'Authentication service is not configured.' },
      { status: 503 }
    );
  }

  let body: { email?: unknown; password?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password) {
    return NextResponse.json(
      { error: 'Email and password are required.' },
      { status: 400 }
    );
  }

  const ip = getClientIp(req.headers);
  const rlKey = buildRateLimitKey(ip, email);
  const rlCookie = req.cookies.get(RATE_LIMIT_COOKIE_NAME)?.value;

  const limitStatus = checkLoginRateLimit(rlKey, rlCookie);
  if (!limitStatus.allowed) {
    const minutesLeft = Math.max(1, Math.ceil(limitStatus.retryAfterSeconds / 60));
    return NextResponse.json(
      {
        rateLimited: true,
        attemptsUsed: MAX_LOGIN_ATTEMPTS,
        remainingAttempts: 0,
        retryAfterSeconds: limitStatus.retryAfterSeconds,
        lockedUntil: limitStatus.lockedUntil,
        error: `Maximum ${MAX_LOGIN_ATTEMPTS} failed password attempts reached. Please wait ${minutesLeft} minute(s) before trying again.`,
      },
      { status: 429 }
    );
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    const msg = error?.message?.toLowerCase() || '';
    if (msg.includes('email not confirmed')) {
      return NextResponse.json(
        {
          error:
            'Your email address has not been confirmed yet. Please open the verification link sent to your inbox.',
        },
        { status: 403 }
      );
    }

    const failed = recordFailedLoginAttempt(rlKey, rlCookie);
    const errText = failed.locked
      ? `Maximum ${MAX_LOGIN_ATTEMPTS} failed password attempts reached. Login is locked for 15 minutes.`
      : `Invalid email or password. ${failed.remainingAttempts} attempt${
          failed.remainingAttempts === 1 ? '' : 's'
        } remaining before lockout.`;

    const res = NextResponse.json(
      {
        rateLimited: failed.locked,
        attemptsUsed: failed.attemptsUsed,
        remainingAttempts: failed.remainingAttempts,
        retryAfterSeconds: failed.retryAfterSeconds,
        lockedUntil: failed.record.lockedUntil,
        error: errText,
      },
      { status: failed.locked ? 429 : 401 }
    );
    res.cookies.set(
      RATE_LIMIT_COOKIE_NAME,
      serializeRateLimitCookie(rlKey, failed.record),
      {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: Math.ceil(LOCKOUT_WINDOW_MS / 1000),
      }
    );
    return res;
  }

  const meta = data.user.user_metadata as Record<string, unknown> | undefined;
  await supabase
    .from('profiles')
    .upsert(
      {
        id: data.user.id,
        email: data.user.email ?? email,
        full_name: meta?.full_name ? String(meta.full_name) : null,
        phone: meta?.phone ? String(meta.phone) : null,
        email_verified: Boolean(data.user.email_confirmed_at),
      },
      { onConflict: 'id' }
    )
    .then(() => undefined);

  clearLoginRateLimit(rlKey);
  const res = NextResponse.json({ success: true });
  res.cookies.delete(RATE_LIMIT_COOKIE_NAME);
  return res;
}
