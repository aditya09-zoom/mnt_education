'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { isSupabaseBrowserConfigured } from '@/lib/supabase/client';
import { sanitizeRedirectPath } from '@/lib/auth/redirect';
import {
  getPasswordChecklist,
  validateEmail,
  validatePassword,
} from '@/lib/auth/validation';
import { SplitHeading } from '@/components/animations/SplitHeading';
import { LoadingButton } from '@/components/LoadingButton';

interface LoginFormClientProps {
  redirectTo: string;
  callbackError?: string | null;
}

export function LoginFormClient({ redirectTo, callbackError }: LoginFormClientProps) {
  const router = useRouter();
  const safeRedirect = sanitizeRedirectPath(redirectTo, '/colleges');
  const isCounsellingGate =
    safeRedirect === '/free-counselling' ||
    safeRedirect.startsWith('/free-counselling?');
  const isWishlistGate =
    safeRedirect === '/profile/wishlist' ||
    safeRedirect.includes('wishlistAction=save');
  const isCompareGate =
    safeRedirect === '/compare' ||
    safeRedirect.startsWith('/compare?') ||
    safeRedirect.includes('compareAction=add');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [lockSecondsLeft, setLockSecondsLeft] = useState(0);
  const [formError, setFormError] = useState<string | null>(() => {
    if (callbackError === 'verification_failed') {
      return 'Your verification link expired or could not be verified. Please log in or request a fresh verification email.';
    }
    return null;
  });

  useEffect(() => {
    if (!lockedUntil) {
      setLockSecondsLeft(0);
      return;
    }
    const tick = () => {
      const secs = Math.max(0, Math.ceil((lockedUntil - Date.now()) / 1000));
      setLockSecondsLeft(secs);
      if (secs <= 0) {
        setLockedUntil(null);
        setFormError(null);
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [lockedUntil]);

  const isLocked = Boolean(lockedUntil && lockSecondsLeft > 0);
  const formattedCountdown = `${String(Math.floor(lockSecondsLeft / 60)).padStart(2, '0')}:${String(
    lockSecondsLeft % 60
  ).padStart(2, '0')}`;

  const pwChecks = getPasswordChecklist(password);

  const validateAll = () => {
    const errs = {
      email: validateEmail(email),
      password: validatePassword(password),
    };
    setFieldErrors(errs);
    return !errs.email && !errs.password;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || success || isLocked) return;
    setFormError(null);
    if (!validateAll()) return;

    if (!isSupabaseBrowserConfigured()) {
      setFormError('Authentication service is not configured.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });
      const json = await res.json();

      if (!res.ok) {
        if (json.rateLimited && json.lockedUntil) {
          setLockedUntil(Number(json.lockedUntil));
        } else if (res.status === 429 && json.retryAfterSeconds) {
          setLockedUntil(Date.now() + Number(json.retryAfterSeconds) * 1000);
        }
        setFormError(json.error || 'Invalid email or password. Please check your credentials and try again.');
        return;
      }

      setLockedUntil(null);
      setSuccess(true);
      router.replace(safeRedirect);
      router.refresh();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to log in right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const signupHref = `/signup?redirect=${encodeURIComponent(
    isCounsellingGate || isWishlistGate || isCompareGate || safeRedirect !== '/colleges'
      ? safeRedirect
      : '/free-counselling'
  )}`;

  const inputClass = (hasError?: string) =>
    `min-h-[46px] w-full rounded-xl border bg-mmt-neutral/50 px-4 py-2.5 text-sm text-mmt-black placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 ${
      hasError
        ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
        : 'border-slate-200 focus:border-mmt-green focus:ring-mmt-green/15'
    }`;

  return (
    <div className="space-y-6">
      {(isCounsellingGate || isWishlistGate || isCompareGate) && (
        <div
          role="status"
          className="rounded-2xl border border-mmt-gold/55 bg-mmt-tint/65 p-4"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-bold text-mmt-green">
                {isWishlistGate
                  ? 'Please log in or create an account to save colleges to your wishlist.'
                  : isCompareGate
                    ? 'Please log in or create an account to compare colleges.'
                    : 'Please log in or create an account to access free counselling.'}
              </p>
              <p className="mt-0.5 text-xs text-slate-600">
                {isWishlistGate
                  ? 'Once authenticated, your selected college will be saved to My Wishlist automatically.'
                  : isCompareGate
                    ? 'Once authenticated, you will continue directly to Compare Colleges.'
                    : 'Once authenticated, you will be redirected automatically to Free Counselling.'}
              </p>
            </div>
            <Link
              href={signupHref}
              className="inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-full border border-mmt-green bg-white px-4 py-1.5 text-xs font-bold text-mmt-green transition hover:bg-mmt-green hover:text-white"
            >
              Create Account
            </Link>
          </div>
        </div>
      )}

      <div>
        <SplitHeading
          as="h1"
          greenText="Welcome"
          blackText="Back!"
          align="left"
          immediate
          className="text-2xl sm:text-3xl"
        />
        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
          Log in to continue your college discovery and counselling journey.
        </p>
      </div>

      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          <span>{formError}</span>
          {isLocked && (
            <p className="mt-1 text-xs font-bold text-red-800">
              Try again in {formattedCountdown}
            </p>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-sm font-semibold text-mmt-black"
          >
            Email Address <span className="text-red-600">*</span>
          </label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
            onChange={(e) => {
              const val = e.target.value;
              setEmail(val);
              if (fieldErrors.email) {
                setFieldErrors((p) => ({ ...p, email: validateEmail(val) }));
              }
            }}
            onBlur={() =>
              setFieldErrors((p) => ({ ...p, email: validateEmail(email) }))
            }
            placeholder="student@example.com"
            className={inputClass(fieldErrors.email)}
          />
          {fieldErrors.email && (
            <p id="login-email-error" className="mt-1 text-xs font-medium text-red-600">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="login-password"
              className="block text-sm font-semibold text-mmt-black"
            >
              Password <span className="text-red-600">*</span>
            </label>
            <Link
              href={`/forgot-password?redirect=${encodeURIComponent(safeRedirect)}`}
              className="text-xs font-semibold text-mmt-green hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={password}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
              onChange={(e) => {
                const val = e.target.value;
                setPassword(val);
                if (fieldErrors.password) {
                  setFieldErrors((p) => ({ ...p, password: validatePassword(val) }));
                }
              }}
              onBlur={() =>
                setFieldErrors((p) => ({ ...p, password: validatePassword(password) }))
              }
              placeholder="Minimum 10 characters (A–Z, a–z, 0–9)"
              className={`${inputClass(fieldErrors.password)} pr-16`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-mmt-green hover:bg-mmt-tint/60"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {fieldErrors.password && (
            <p id="login-password-error" className="mt-1 text-xs font-medium text-red-600">
              {fieldErrors.password}
            </p>
          )}

          <div className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1 text-[11px]">
            {[
              { ok: pwChecks.hasMinLength, label: '10+ chars' },
              { ok: pwChecks.hasUppercase, label: 'Capital (A–Z)' },
              { ok: pwChecks.hasLowercase, label: 'Lowercase (a–z)' },
              { ok: pwChecks.hasDigit, label: 'Digit (0–9)' },
            ].map((rule) => (
              <span
                key={rule.label}
                className={`font-medium ${rule.ok ? 'text-mmt-green' : 'text-slate-500'}`}
              >
                {rule.ok ? '✓' : '•'} {rule.label}
              </span>
            ))}
          </div>
        </div>

        <LoadingButton
          type="submit"
          isLoading={loading}
          isSuccess={success}
          disabled={isLocked}
          loadingText="Logging in..."
          successText="Signed In"
          fullWidth
          rounded="xl"
          size="md"
        >
          <span>{isLocked ? `Locked (${formattedCountdown})` : 'Log In'}</span>
          {!isLocked && <span className="text-mmt-gold-soft" aria-hidden="true">→</span>}
        </LoadingButton>
      </form>

      <div className="border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
        Don&apos;t have an account yet?{' '}
        <Link href={signupHref} className="font-bold text-mmt-green hover:underline">
          Create Account
        </Link>
      </div>

      <p className="text-center text-xs text-slate-500">
        Secured with Supabase Auth (bcrypt 10-round salted password hashing).
      </p>
    </div>
  );
}
