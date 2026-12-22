'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { createClient, isSupabaseBrowserConfigured } from '@/lib/supabase/client';
import { sanitizeRedirectPath } from '@/lib/auth/redirect';
import { SplitHeading } from '@/components/animations/SplitHeading';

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

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(() => {
    if (callbackError === 'verification_failed') {
      return 'Your verification link expired or could not be verified. Please log in or request a fresh verification email.';
    }
    return null;
  });

  const validate = () => {
    const errs: { email?: string; password?: string } = {};
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!password) {
      errs.password = 'Password is required.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!validate()) return;

    if (!isSupabaseBrowserConfigured()) {
      setFormError('Authentication service is not configured.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        const msg = error.message.toLowerCase();
        if (msg.includes('email not confirmed')) {
          setFormError(
            'Your email address has not been confirmed yet. Please open the verification link sent to your inbox.'
          );
        } else if (msg.includes('invalid login credentials')) {
          setFormError('Invalid email or password. Please check your credentials and try again.');
        } else {
          setFormError(error.message);
        }
        return;
      }

      if (data.user) {
        // Safely ensure profile row exists on login without duplicating rows
        const meta = data.user.user_metadata as Record<string, unknown> | undefined;
        await supabase
          .from('profiles')
          .upsert(
            {
              id: data.user.id,
              email: data.user.email ?? email.trim().toLowerCase(),
              full_name: meta?.full_name ? String(meta.full_name) : null,
              phone: meta?.phone ? String(meta.phone) : null,
              email_verified: Boolean(data.user.email_confirmed_at),
            },
            { onConflict: 'id' }
          )
          .then(() => undefined);
      }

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
    isCounsellingGate ? safeRedirect : '/free-counselling'
  )}`;

  return (
    <div className="space-y-6">
      {isCounsellingGate && (
        <div
          role="status"
          className="rounded-2xl border border-mmt-gold/55 bg-mmt-tint/65 p-4"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <Sparkles
                size={18}
                className="mt-0.5 shrink-0 text-mmt-gold"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-bold text-mmt-green">
                  Please log in or create an account to access free counselling.
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  Once authenticated, you will be redirected automatically to Free
                  Counselling.
                </p>
              </div>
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
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-sm font-semibold text-mmt-black"
          >
            Email Address
          </label>
          <div className="relative">
            <Mail
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
              }}
              placeholder="student@example.com"
              className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-mmt-neutral/50 py-2.5 pl-10 pr-4 text-sm text-mmt-black placeholder:text-slate-400 focus:border-mmt-green focus:bg-white focus:outline-none focus:ring-2 focus:ring-mmt-green/15"
            />
          </div>
          {fieldErrors.email && (
            <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.email}</p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="login-password"
              className="block text-sm font-semibold text-mmt-black"
            >
              Password
            </label>
            <Link
              href={`/forgot-password?redirect=${encodeURIComponent(safeRedirect)}`}
              className="text-xs font-semibold text-mmt-green hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((p) => ({ ...p, password: undefined }));
                }
              }}
              placeholder="Enter your password"
              className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-mmt-neutral/50 py-2.5 pl-10 pr-11 text-sm text-mmt-black placeholder:text-slate-400 focus:border-mmt-green focus:bg-white focus:outline-none focus:ring-2 focus:ring-mmt-green/15"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-mmt-black"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {fieldErrors.password && (
            <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.password}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-mmt-green bg-mmt-green px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:border-mmt-gold/70 hover:bg-mmt-forest disabled:cursor-not-allowed disabled:opacity-65"
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" aria-hidden="true" />
              <span>Logging in...</span>
            </>
          ) : (
            <>
              <span>Log In</span>
              <ArrowRight size={15} className="text-mmt-gold-soft" aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <div className="border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
        Don&apos;t have an account yet?{' '}
        <Link href={signupHref} className="font-bold text-mmt-green hover:underline">
          Create Account
        </Link>
      </div>

      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
        <ShieldCheck size={14} className="shrink-0 text-mmt-green" aria-hidden="true" />
        <span>
          Secured with Supabase Authentication. Your details remain private.
        </span>
      </p>
    </div>
  );
}
