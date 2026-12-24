'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { createClient, isSupabaseBrowserConfigured } from '@/lib/supabase/client';
import { sanitizeRedirectPath } from '@/lib/auth/redirect';
import { SplitHeading } from '@/components/animations/SplitHeading';
import { LoadingButton } from '@/components/LoadingButton';

export function ForgotPasswordClient({ redirectTo }: { redirectTo: string }) {
  const safeRedirect = sanitizeRedirectPath(redirectTo, '/free-counselling');
  const emailRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      emailRef.current?.focus();
      return;
    }
    if (!isSupabaseBrowserConfigured()) {
      setError('Authentication service is not configured.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: `${window.location.origin}/auth/callback?type=recovery&redirect=/reset-password`,
      });
      if (resetErr) {
        setError(resetErr.message);
        return;
      }
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <SplitHeading
          as="h1"
          greenText="Reset Your"
          blackText="Password"
          align="left"
          immediate
          className="text-2xl sm:text-3xl"
        />
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Enter your registered email address and we&apos;ll send a secure link to reset
          your password.
        </p>
      </div>

      {sent ? (
        <div className="space-y-4 rounded-2xl border border-mmt-green/25 bg-mmt-tint/60 p-5">
          <div>
            <p className="text-sm font-bold text-mmt-green">✓ Reset Email Sent</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              If an account exists for <strong>{email}</strong>, a password recovery link
              has been sent to your inbox.
            </p>
          </div>
          <Link
            href={`/login?redirect=${encodeURIComponent(safeRedirect)}`}
            className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-mmt-green px-5 py-2 text-sm font-semibold text-white hover:bg-mmt-forest"
          >
            Back to Login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="reset-email"
              className="mb-1.5 block text-sm font-semibold text-mmt-black"
            >
              Registered Email Address
            </label>
            <input
              ref={emailRef}
              id="reset-email"
              type="email"
              autoComplete="email"
              value={email}
              aria-invalid={Boolean(error)}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              placeholder="student@example.com"
              className={`min-h-[46px] w-full rounded-xl border bg-mmt-neutral/50 px-4 py-2.5 text-sm text-mmt-black focus:bg-white focus:outline-none focus:ring-2 ${
                error
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                  : 'border-slate-200 focus:border-mmt-green focus:ring-mmt-green/15'
              }`}
            />
          </div>

          <LoadingButton
            type="submit"
            isLoading={loading}
            loadingText="Sending Link..."
            fullWidth
            rounded="xl"
            size="md"
          >
            <span>Send Reset Link</span>
            <span className="text-mmt-gold-soft" aria-hidden="true">→</span>
          </LoadingButton>

          <div className="pt-2 text-center text-sm text-slate-600">
            Remembered your password?{' '}
            <Link
              href={`/login?redirect=${encodeURIComponent(safeRedirect)}`}
              className="font-bold text-mmt-green hover:underline"
            >
              Back to Login
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}
