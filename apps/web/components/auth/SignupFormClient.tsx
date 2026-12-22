'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Loader2,
  MailCheck,
  Sparkles,
} from 'lucide-react';
import { createClient, isSupabaseBrowserConfigured } from '@/lib/supabase/client';
import { sanitizeRedirectPath } from '@/lib/auth/redirect';
import { SplitHeading } from '@/components/animations/SplitHeading';

interface SignupFieldErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  agreeTerms?: string;
}

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export function SignupFormClient({ redirectTo }: { redirectTo: string }) {
  const router = useRouter();
  const safeRedirect = sanitizeRedirectPath(redirectTo, '/free-counselling');
  const isCounsellingGate =
    safeRedirect === '/free-counselling' ||
    safeRedirect.startsWith('/free-counselling?');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendMsg, setResendMsg] = useState<string | null>(null);
  const [verificationPendingEmail, setVerificationPendingEmail] = useState<string | null>(
    null
  );
  const [fieldErrors, setFieldErrors] = useState<SignupFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const hasMinLen = password.length >= 8;
  const hasMixedCase = /[a-z]/.test(password) && /[A-Z]/.test(password);
  const hasDigit = /\d/.test(password);

  const validate = () => {
    const errs: SignupFieldErrors = {};
    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    const normalizedPhone = normalizePhone(phone);

    if (cleanName.length < 2) {
      errs.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!cleanEmail) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!normalizedPhone) {
      errs.phone = 'Mobile number is required.';
    } else if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
      errs.phone = 'Enter a valid 10-digit Indian mobile number (starting with 6–9).';
    }
    if (!hasMinLen || !hasMixedCase || !hasDigit) {
      errs.password =
        'Password must be at least 8 characters and include uppercase, lowercase, and a number.';
    }
    if (!confirmPassword) {
      errs.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      errs.confirmPassword = 'Passwords do not match.';
    }
    if (!agreeTerms) {
      errs.agreeTerms = 'Please accept the Terms and Privacy Policy to continue.';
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

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const normalizedPhone = normalizePhone(phone);

    setLoading(true);
    try {
      const supabase = createClient();
      const callbackUrl = `${window.location.origin}/auth/callback?redirect=${encodeURIComponent(
        safeRedirect
      )}`;

      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: cleanName,
            phone: normalizedPhone,
          },
          emailRedirectTo: callbackUrl,
        },
      });

      if (error) {
        if (error.message.toLowerCase().includes('already registered')) {
          setFormError(
            'An account with this email address already exists. Please log in instead.'
          );
        } else {
          setFormError(error.message);
        }
        return;
      }

      // When email enumeration protection is active, existing accounts return empty identities
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        setFormError(
          'An account with this email address already exists. Please log in to continue.'
        );
        return;
      }

      if (data.session && data.user) {
        await supabase
          .from('profiles')
          .upsert(
            {
              id: data.user.id,
              email: cleanEmail,
              full_name: cleanName,
              phone: normalizedPhone,
              email_verified: Boolean(data.user.email_confirmed_at),
            },
            { onConflict: 'id' }
          )
          .then(() => undefined);

        router.replace(safeRedirect);
        router.refresh();
        return;
      }

      // Email verification required by Supabase project settings
      setVerificationPendingEmail(cleanEmail);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to create your account right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!verificationPendingEmail) return;
    setResending(true);
    setResendMsg(null);
    try {
      const supabase = createClient();
      const callbackUrl = `${window.location.origin}/auth/callback?redirect=${encodeURIComponent(
        safeRedirect
      )}`;
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: verificationPendingEmail,
        options: { emailRedirectTo: callbackUrl },
      });
      if (error) {
        setResendMsg(error.message);
      } else {
        setResendMsg('Verification link resent. Please check your inbox and spam folder.');
      }
    } finally {
      setResending(false);
    }
  };

  const loginHref = `/login?redirect=${encodeURIComponent(safeRedirect)}`;

  if (verificationPendingEmail) {
    return (
      <div className="space-y-5 py-2 text-center sm:text-left">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-mmt-gold/50 bg-mmt-tint text-mmt-green sm:mx-0">
          <MailCheck size={28} aria-hidden="true" />
        </div>

        <div>
          <h1 className="text-2xl font-extrabold text-mmt-green">
            Verify Your Email Address
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            We&apos;ve sent a verification link to{' '}
            <strong className="text-mmt-black">{verificationPendingEmail}</strong>. Open
            the link in your email to confirm your account and continue automatically to{' '}
            <strong className="text-mmt-green">
              {isCounsellingGate ? 'Free Counselling' : 'your destination'}
            </strong>
            .
          </p>
        </div>

        {resendMsg && (
          <div className="rounded-xl border border-mmt-green/25 bg-mmt-tint px-4 py-3 text-xs font-medium text-mmt-green">
            {resendMsg}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-mmt-green bg-mmt-green px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-mmt-forest disabled:opacity-60"
          >
            {resending ? 'Sending...' : 'Resend Verification Email'}
          </button>

          <Link
            href={loginHref}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-mmt-green hover:border-mmt-gold hover:bg-mmt-tint/50"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {isCounsellingGate && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-mmt-gold/55 bg-mmt-tint/65 p-4"
        >
          <Sparkles
            size={18}
            className="mt-0.5 shrink-0 text-mmt-gold"
            aria-hidden="true"
          />
          <p className="text-xs leading-relaxed text-slate-700 sm:text-sm">
            <strong className="text-mmt-green">Free Counselling Access:</strong> Create
            your free account to connect directly with an academic counsellor.
          </p>
        </div>
      )}

      <div>
        <SplitHeading
          as="h1"
          greenText="Create Your"
          blackText="CampusGuide Account"
          align="left"
          immediate
          className="text-2xl sm:text-3xl"
        />
        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
          Join CampusGuide and take the next step towards finding the right college and
          career.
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
        {/* Full Name */}
        <div>
          <label
            htmlFor="signup-name"
            className="mb-1.5 block text-sm font-semibold text-mmt-black"
          >
            Full Name
          </label>
          <div className="relative">
            <User
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (fieldErrors.fullName)
                  setFieldErrors((p) => ({ ...p, fullName: undefined }));
              }}
              placeholder="e.g., Aarav Sharma"
              className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-mmt-neutral/50 py-2.5 pl-10 pr-4 text-sm text-mmt-black placeholder:text-slate-400 focus:border-mmt-green focus:bg-white focus:outline-none focus:ring-2 focus:ring-mmt-green/15"
            />
          </div>
          {fieldErrors.fullName && (
            <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.fullName}</p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* Email Address */}
          <div>
            <label
              htmlFor="signup-email"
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
                id="signup-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email)
                    setFieldErrors((p) => ({ ...p, email: undefined }));
                }}
                placeholder="student@example.com"
                className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-mmt-neutral/50 py-2.5 pl-10 pr-4 text-sm text-mmt-black placeholder:text-slate-400 focus:border-mmt-green focus:bg-white focus:outline-none focus:ring-2 focus:ring-mmt-green/15"
              />
            </div>
            {fieldErrors.email && (
              <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.email}</p>
            )}
          </div>

          {/* Mobile Number */}
          <div>
            <label
              htmlFor="signup-phone"
              className="mb-1.5 block text-sm font-semibold text-mmt-black"
            >
              Mobile Number
            </label>
            <div className="relative">
              <Phone
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="signup-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (fieldErrors.phone)
                    setFieldErrors((p) => ({ ...p, phone: undefined }));
                }}
                placeholder="9876543210"
                className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-mmt-neutral/50 py-2.5 pl-10 pr-4 text-sm text-mmt-black placeholder:text-slate-400 focus:border-mmt-green focus:bg-white focus:outline-none focus:ring-2 focus:ring-mmt-green/15"
              />
            </div>
            {fieldErrors.phone && (
              <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.phone}</p>
            )}
          </div>
        </div>

        {/* Password */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="signup-password"
              className="mb-1.5 block text-sm font-semibold text-mmt-black"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password)
                    setFieldErrors((p) => ({ ...p, password: undefined }));
                }}
                placeholder="Create a strong password"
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
              <p className="mt-1 text-xs font-medium text-red-600">
                {fieldErrors.password}
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label
              htmlFor="signup-confirm-password"
              className="mb-1.5 block text-sm font-semibold text-mmt-black"
            >
              Confirm Password
            </label>
            <div className="relative">
              <Lock
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="signup-confirm-password"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (fieldErrors.confirmPassword)
                    setFieldErrors((p) => ({ ...p, confirmPassword: undefined }));
                }}
                placeholder="Re-enter password"
                className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-mmt-neutral/50 py-2.5 pl-10 pr-11 text-sm text-mmt-black placeholder:text-slate-400 focus:border-mmt-green focus:bg-white focus:outline-none focus:ring-2 focus:ring-mmt-green/15"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute right-2.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-mmt-black"
              >
                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {fieldErrors.confirmPassword && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {fieldErrors.confirmPassword}
              </p>
            )}
          </div>
        </div>

        {/* Password Guidance Checklist */}
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 rounded-xl border border-slate-100 bg-mmt-neutral/70 px-3.5 py-2.5 text-xs">
          {[
            { ok: hasMinLen, label: '8+ characters' },
            { ok: hasMixedCase, label: 'Uppercase & lowercase' },
            { ok: hasDigit, label: 'At least 1 number' },
          ].map((rule) => (
            <span
              key={rule.label}
              className={`inline-flex items-center gap-1 font-medium ${
                rule.ok ? 'text-mmt-green' : 'text-slate-500'
              }`}
            >
              <CheckCircle2
                size={13}
                className={rule.ok ? 'text-mmt-green' : 'text-slate-300'}
                aria-hidden="true"
              />
              {rule.label}
            </span>
          ))}
        </div>

        {/* Terms & Privacy */}
        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-600">
            <input
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => {
                setAgreeTerms(e.target.checked);
                if (fieldErrors.agreeTerms)
                  setFieldErrors((p) => ({ ...p, agreeTerms: undefined }));
              }}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-mmt-green focus:ring-mmt-green"
            />
            <span>
              I agree to the{' '}
              <Link href="/terms" className="font-semibold text-mmt-green hover:underline">
                Terms of Use
              </Link>{' '}
              and{' '}
              <Link href="/privacy" className="font-semibold text-mmt-green hover:underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {fieldErrors.agreeTerms && (
            <p className="mt-1 text-xs font-medium text-red-600">
              {fieldErrors.agreeTerms}
            </p>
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
              <span>Creating Account...</span>
            </>
          ) : (
            <>
              <span>Create Account</span>
              <ArrowRight size={15} className="text-mmt-gold-soft" aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <div className="border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link href={loginHref} className="font-bold text-mmt-green hover:underline">
          Log In
        </Link>
      </div>
    </div>
  );
}
