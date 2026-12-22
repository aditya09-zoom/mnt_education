'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, ArrowRight, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { createClient, isSupabaseBrowserConfigured } from '@/lib/supabase/client';
import { sanitizeRedirectPath } from '@/lib/auth/redirect';
import { SplitHeading } from '@/components/animations/SplitHeading';

export function ForgotPasswordClient({ redirectTo }: { redirectTo: string }) {
  const safeRedirect = sanitizeRedirectPath(redirectTo, '/free-counselling');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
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
          <div className="flex items-start gap-2.5">
            <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-mmt-green" />
            <div>
              <p className="text-sm font-bold text-mmt-green">Reset Email Sent</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                If an account exists for <strong>{email}</strong>, a password recovery link
                has been sent to your inbox.
              </p>
            </div>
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
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <AlertCircle size={17} className="mt-0.5 shrink-0" />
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
            <div className="relative">
              <Mail
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                id="reset-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-mmt-neutral/50 py-2.5 pl-10 pr-4 text-sm text-mmt-black focus:border-mmt-green focus:bg-white focus:outline-none focus:ring-2 focus:ring-mmt-green/15"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-mmt-green bg-mmt-green px-5 py-3 text-sm font-semibold text-white hover:bg-mmt-forest disabled:opacity-65"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Sending Link...</span>
              </>
            ) : (
              <>
                <span>Send Reset Link</span>
                <ArrowRight size={15} className="text-mmt-gold-soft" />
              </>
            )}
          </button>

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
