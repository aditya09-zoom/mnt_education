'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Eye, EyeOff, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { AuthShell } from '@/components/auth/AuthShell';
import { SplitHeading } from '@/components/animations/SplitHeading';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8 || !/\d/.test(password)) {
      setError('Password must be at least 8 characters and contain at least one number.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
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
          <div className="flex items-start gap-2.5 rounded-xl border border-mmt-green/30 bg-mmt-tint p-4 text-sm font-medium text-mmt-green">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            <span>Password updated! Redirecting you to Free Counselling...</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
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
              <label htmlFor="new-pw" className="mb-1.5 block text-sm font-semibold text-mmt-black">
                New Password
              </label>
              <div className="relative">
                <Lock size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="new-pw"
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-mmt-neutral/50 py-2.5 pl-10 pr-11 text-sm focus:border-mmt-green focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-2.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-slate-500"
                >
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirm-pw" className="mb-1.5 block text-sm font-semibold text-mmt-black">
                Confirm New Password
              </label>
              <input
                id="confirm-pw"
                type={show ? 'text' : 'password'}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-mmt-neutral/50 px-4 py-2.5 text-sm focus:border-mmt-green focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-mmt-green px-5 py-3 text-sm font-semibold text-white hover:bg-mmt-forest disabled:opacity-65"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              <span>Update Password</span>
            </button>
          </form>
        )}
      </div>
    </AuthShell>
  );
}
