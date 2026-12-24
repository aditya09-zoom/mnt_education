'use client';

import React, { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { validateConfirmPassword, validatePassword } from '@/lib/auth/validation';
import { AuthShell } from '@/components/auth/AuthShell';
import { SplitHeading } from '@/components/animations/SplitHeading';
import { LoadingButton } from '@/components/LoadingButton';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const pwRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || done) return;
    setError(null);
    const pwErr = validatePassword(password);
    if (pwErr) {
      setError(pwErr);
      pwRef.current?.focus();
      return;
    }
    const confirmErr = validateConfirmPassword(password, confirm);
    if (confirmErr) {
      setError(confirmErr);
      confirmRef.current?.focus();
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: updErr } = await supabase.auth.updateUser({ password });
      if (updErr) {
        setError(updErr.message);
        return;
      }
      setDone(true);
      setTimeout(() => {
        router.replace('/free-counselling');
        router.refresh();
      }, 1200);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell badgeText="Update Password">
      <div className="space-y-5">
        <SplitHeading
          as="h1"
          greenText="Set New"
          blackText="Password"
          align="left"
          immediate
          className="text-2xl sm:text-3xl"
        />

        {done ? (
          <div className="rounded-xl border border-mmt-green/30 bg-mmt-tint p-4 text-sm font-medium text-mmt-green">
            ✓ Password updated! Redirecting you to Free Counselling...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="new-pw" className="mb-1.5 block text-sm font-semibold text-mmt-black">
                New Password
              </label>
              <div className="relative">
                <input
                  ref={pwRef}
                  id="new-pw"
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  className={`min-h-[46px] w-full rounded-xl border bg-mmt-neutral/50 py-2.5 pl-4 pr-16 text-sm focus:bg-white focus:outline-none ${
                    error ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-mmt-green'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-mmt-green hover:bg-mmt-tint/60"
                >
                  {show ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirm-pw" className="mb-1.5 block text-sm font-semibold text-mmt-black">
                Confirm New Password
              </label>
              <input
                ref={confirmRef}
                id="confirm-pw"
                type={show ? 'text' : 'password'}
                value={confirm}
                onChange={(e) => {
                  setConfirm(e.target.value);
                  if (error) setError(null);
                }}
                className={`min-h-[46px] w-full rounded-xl border bg-mmt-neutral/50 px-4 py-2.5 text-sm focus:bg-white focus:outline-none ${
                  error ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-mmt-green'
                }`}
              />
            </div>

            <LoadingButton
              type="submit"
              isLoading={loading}
              isSuccess={done}
              loadingText="Updating Password..."
              successText="Password Updated"
              fullWidth
              rounded="xl"
              size="md"
            >
              <span>Update Password</span>
              <span className="text-mmt-gold-soft" aria-hidden="true">→</span>
            </LoadingButton>
          </form>
        )}
      </div>
    </AuthShell>
  );
}
