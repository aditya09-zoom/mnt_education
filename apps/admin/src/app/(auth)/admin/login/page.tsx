'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  GraduationCap,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Building2,
  BookOpen,
} from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { useToast } from '@/components/ui/ToastNotification';

export default function AdminLoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const supabaseReady = isSupabaseConfigured();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [lockSecondsLeft, setLockSecondsLeft] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('error') === 'unauthorized') {
      setError('Access denied. Only authorized administrators can enter the Admin Panel.');
    }
  }, []);

  useEffect(() => {
    if (!lockedUntil) {
      setLockSecondsLeft(0);
      return;
    }
    const updateCountdown = () => {
      const secs = Math.max(0, Math.ceil((lockedUntil - Date.now()) / 1000));
      setLockSecondsLeft(secs);
      if (secs <= 0) {
        setLockedUntil(null);
        setRemainingAttempts(null);
        setError(null);
      }
    };
    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, [lockedUntil]);

  const isLocked = Boolean(lockedUntil && lockSecondsLeft > 0);
  const formattedCountdown = `${String(Math.floor(lockSecondsLeft / 60)).padStart(2, '0')}:${String(
    lockSecondsLeft % 60
  ).padStart(2, '0')}`;

  const handleDemoLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/demo-login', { method: 'POST' });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Unable to start preview session');
      }
      toast({ title: 'Signed in (Preview Mode)', variant: 'success' });
      router.push('/admin/dashboard');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;
    setError(null);

    if (!supabaseReady) {
      await handleDemoLogin();
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        if (typeof json.remainingAttempts === 'number') {
          setRemainingAttempts(json.remainingAttempts);
        }
        if (json.rateLimited && json.lockedUntil) {
          setLockedUntil(Number(json.lockedUntil));
        } else if (res.status === 429 && json.retryAfterSeconds) {
          setLockedUntil(Date.now() + Number(json.retryAfterSeconds) * 1000);
        }
        throw new Error(json.error || 'Invalid email or password.');
      }

      setRemainingAttempts(null);
      setLockedUntil(null);

      const nextPath =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('next') || '/admin/dashboard'
          : '/admin/dashboard';

      toast({
        title: `Welcome back, ${json.admin?.fullName || 'Admin'}`,
        variant: 'success',
      });
      router.push(nextPath.startsWith('/admin') ? nextPath : '/admin/dashboard');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-brand-bg">
      {/* Left Brand Section */}
      <div className="lg:w-1/2 bg-brand-navy text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-blue text-white shadow-md">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight">CampusGuide</span>
              <span className="ml-2 rounded-full bg-brand-amber/20 px-2.5 py-0.5 text-[11px] font-semibold text-brand-amber">
                Admin
              </span>
            </div>
          </div>

          <div className="mt-14 max-w-md">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
              Welcome to CampusGuide Admin.
            </h1>
            <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
              Manage colleges, courses, entrance exams, admissions, and student
              enquiries across Delhi NCR from one unified workspace.
            </p>
          </div>
        </div>

        {/* Minimal Education Illustration Cards */}
        <div className="relative z-10 mt-12 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-lg">
          <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
            <Building2 className="h-5 w-5 text-brand-amber mb-2" />
            <p className="text-xs font-semibold">Colleges & Fees</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Verified profiles</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
            <BookOpen className="h-5 w-5 text-blue-400 mb-2" />
            <p className="text-xs font-semibold">Courses & Exams</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Cutoffs & dates</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
            <ShieldCheck className="h-5 w-5 text-emerald-400 mb-2" />
            <p className="text-xs font-semibold">Role-Based Access</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Supabase Auth & RLS</p>
          </div>
        </div>
      </div>

      {/* Right Login Form Section */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md rounded-2xl border border-brand-border bg-white p-7 sm:p-9 shadow-card">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-brand-navy">Sign in</h2>
            <p className="mt-1 text-sm text-brand-secondary">
              Authorized CampusGuide administrators only.
            </p>
          </div>

          {!supabaseReady && (
            <div className="mb-5 rounded-xl border border-blue-200 bg-brand-light-blue/70 p-3.5 text-xs text-brand-navy space-y-2.5">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-brand-blue" />
                <div>
                  <p className="font-semibold">Database Not Connected (Preview Mode)</p>
                  <p className="mt-0.5 text-brand-secondary">
                    Supabase keys are not configured yet. You can enter the Admin
                    Panel directly below to preview all modules.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={handleDemoLogin}
                className="w-full rounded-lg bg-brand-navy px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-navy/90 disabled:opacity-60 transition-colors"
              >
                {loading ? 'Entering Admin Panel...' : 'Direct Admin Login (Preview Mode)'}
              </button>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 p-3.5 text-xs font-medium text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
              <div className="space-y-1">
                <p>{error}</p>
                {isLocked ? (
                  <p className="font-semibold text-red-800">
                    Try again in {formattedCountdown}
                  </p>
                ) : remainingAttempts !== null && remainingAttempts > 0 ? (
                  <p className="text-[11px] text-red-600">
                    Attempts remaining: {remainingAttempts} of 5
                  </p>
                ) : null}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-brand-navy"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-secondary" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@campusguide.in"
                  className="w-full rounded-lg border border-brand-border bg-white py-2.5 pl-10 pr-3 text-sm text-brand-navy placeholder:text-brand-secondary focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-brand-navy"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-secondary" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-brand-border bg-white py-2.5 pl-10 pr-10 text-sm text-brand-navy placeholder:text-brand-secondary focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-secondary hover:text-brand-navy"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-brand-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-brand-border text-brand-blue focus:ring-brand-blue"
                />
                Remember session
              </label>
              <Link
                href="/admin/forgot-password"
                className="text-xs font-medium text-brand-blue hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading || isLocked}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-brand-blue/30 disabled:opacity-60 transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying credentials...
                </>
              ) : isLocked ? (
                `Locked (${formattedCountdown})`
              ) : (
                'Sign in to Admin Panel'
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-brand-secondary">
            Public admin registration is disabled. Contact a Super Admin for
            access.
          </p>
        </div>
      </div>
    </div>
  );
}
