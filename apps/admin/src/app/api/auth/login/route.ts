import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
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
      { success: false, error: 'Supabase is not configured.' },
      { status: 503 }
    );
  }

  let body: { email?: unknown; password?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid login payload.' },
      { status: 400 }
    );
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password) {
    return NextResponse.json(
      { success: false, error: 'Email and password are required.' },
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
        success: false,
        rateLimited: true,
        attemptsUsed: MAX_LOGIN_ATTEMPTS,
        remainingAttempts: 0,
        retryAfterSeconds: limitStatus.retryAfterSeconds,
        lockedUntil: limitStatus.lockedUntil,
        error: `Too many wrong password attempts (${MAX_LOGIN_ATTEMPTS}/${MAX_LOGIN_ATTEMPTS}). Login is temporarily locked for ${minutesLeft} minute(s).`,
      },
      { status: 429 }
    );
  }

  const supabase = await createServerSupabaseClient();
  const { data, error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError || !data.user) {
    const failed = recordFailedLoginAttempt(rlKey, rlCookie);
    const errorMessage = failed.locked
      ? `Maximum ${MAX_LOGIN_ATTEMPTS} failed password attempts reached. Your login is locked for 15 minutes.`
      : `Invalid email or password. ${failed.remainingAttempts} attempt${
          failed.remainingAttempts === 1 ? '' : 's'
        } remaining before lockout.`;

    const res = NextResponse.json(
      {
        success: false,
        rateLimited: failed.locked,
        attemptsUsed: failed.attemptsUsed,
        remainingAttempts: failed.remainingAttempts,
        retryAfterSeconds: failed.retryAfterSeconds,
        lockedUntil: failed.record.lockedUntil,
        error: errorMessage,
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

  // Strictly enforce active admin membership so non-admin users cannot enter
  const { data: adminProfile, error: profileError } = await supabase
    .from('admin_profiles')
    .select('id, email, full_name, is_active, admin_roles(name, slug)')
    .eq('id', data.user.id)
    .maybeSingle();

  if (profileError || !adminProfile) {
    await supabase.auth.signOut();
    return NextResponse.json(
      {
        success: false,
        error: 'Access denied. Only authorized administrators can enter the Admin Panel.',
      },
      { status: 403 }
    );
  }

  if (!adminProfile.is_active) {
    await supabase.auth.signOut();
    return NextResponse.json(
      {
        success: false,
        error: 'Your administrator account is inactive. Contact a Super Admin.',
      },
      { status: 403 }
    );
  }

  clearLoginRateLimit(rlKey);

  // Best-effort last_login_at + audit entry
  await Promise.all([
    supabase
      .from('admin_profiles')
      .update({ last_login_at: new Date().toISOString() })
      .eq('id', adminProfile.id),
    supabase.from('activity_logs').insert({
      admin_id: adminProfile.id,
      action: 'login',
      module: 'auth',
      entity_id: adminProfile.id,
      entity_label: adminProfile.email,
      metadata: { ip },
    }),
  ]).catch(() => undefined);

  const response = NextResponse.json({
    success: true,
    admin: {
      id: adminProfile.id,
      email: adminProfile.email,
      fullName: adminProfile.full_name,
    },
  });

  response.cookies.delete(RATE_LIMIT_COOKIE_NAME);
  return response;
}
