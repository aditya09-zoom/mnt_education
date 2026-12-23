'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient, isSupabaseBrowserConfigured } from '@/lib/supabase/client';
import { sanitizeRedirectPath } from '@/lib/auth/redirect';
import {
  getPasswordChecklist,
  normalizeIndianPhone,
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validateIndianMobile,
  validatePassword,
} from '@/lib/auth/validation';
import { SplitHeading } from '@/components/animations/SplitHeading';
import { LoadingButton } from '@/components/LoadingButton';

interface SignupFieldErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  agreeTerms?: string;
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
  const [signupSuccess, setSignupSuccess] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [resendMsg, setResendMsg] = useState<string | null>(null);
  const [verificationPendingEmail, setVerificationPendingEmail] = useState<string | null>(
    null
  );
  const [fieldErrors, setFieldErrors] = useState<SignupFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const pwChecks = getPasswordChecklist(password);

  const validateAll = () => {
    const errs: SignupFieldErrors = {
      fullName: validateFullName(fullName),
      email: validateEmail(email),
      phone: validateIndianMobile(phone),
      password: validatePassword(password),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
      agreeTerms: agreeTerms
        ? undefined
        : 'Please accept the Terms and Privacy Policy to continue.',
    };

    setFieldErrors(errs);
    return !Object.values(errs).some(Boolean);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || signupSuccess) return;
    setFormError(null);
    if (!validateAll()) return;

    if (!isSupabaseBrowserConfigured()) {
      setFormError('Authentication service is not configured.');
      return;
    }

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const normalizedPhone = normalizeIndianPhone(phone);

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

      if (
        data.user &&
        Array.isArray(data.user.identities) &&
        data.user.identities.length === 0
      ) {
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

        setSignupSuccess(true);
        router.replace(safeRedirect);
        router.refresh();
        return;
      }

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
    if (!verificationPendingEmail || resending) return;
    setResending(true);
    setResendSuccess(false);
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
        setResendSuccess(true);
        setResendMsg('Verification link resent. Please check your inbox and spam folder.');
      }
    } finally {
      setResending(false);
    }
  };

  const loginHref = `/login?redirect=${encodeURIComponent(safeRedirect)}`;

  const inputClass = (hasError?: string) =>
    `min-h-[46px] w-full rounded-xl border bg-mmt-neutral/50 px-4 py-2.5 text-sm text-mmt-black placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 ${
      hasError
        ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
        : 'border-slate-200 focus:border-mmt-green focus:ring-mmt-green/15'
    }`;

  if (verificationPendingEmail) {
    return (
      <div className="space-y-5 py-2 text-center sm:text-left">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-mmt-gold/50 bg-mmt-tint text-lg font-extrabold text-mmt-green sm:mx-0">
          ✓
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
          <LoadingButton
            type="button"
            onClick={handleResend}
            isLoading={resending}
            isSuccess={resendSuccess}
            loadingText="Sending..."
            successText="Email Resent"
            rounded="xl"
            size="md"
          >
            Resend Verification Email
          </LoadingButton>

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
          className="rounded-2xl border border-mmt-gold/55 bg-mmt-tint/65 p-4"
        >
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
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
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
            Full Name <span className="text-red-600">*</span>
          </label>
          <input
            id="signup-name"
            type="text"
            required
            autoComplete="name"
            value={fullName}
            aria-invalid={Boolean(fieldErrors.fullName)}
            aria-describedby={fieldErrors.fullName ? 'signup-name-error' : undefined}
            onChange={(e) => {
              const val = e.target.value;
              setFullName(val);
              if (fieldErrors.fullName) {
                setFieldErrors((p) => ({ ...p, fullName: validateFullName(val) }));
              }
            }}
            onBlur={() =>
              setFieldErrors((p) => ({ ...p, fullName: validateFullName(fullName) }))
            }
            placeholder="e.g., Aarav Sharma"
            className={inputClass(fieldErrors.fullName)}
          />
          {fieldErrors.fullName && (
            <p id="signup-name-error" className="mt-1 text-xs font-medium text-red-600">
              {fieldErrors.fullName}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* Email Address */}
          <div>
            <label
              htmlFor="signup-email"
              className="mb-1.5 block text-sm font-semibold text-mmt-black"
            >
              Email Address <span className="text-red-600">*</span>
            </label>
            <input
              id="signup-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'signup-email-error' : undefined}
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
              <p id="signup-email-error" className="mt-1 text-xs font-medium text-red-600">
                {fieldErrors.email}
              </p>
            )}
          </div>

          {/* Mobile Number */}
          <div>
            <label
              htmlFor="signup-phone"
              className="mb-1.5 block text-sm font-semibold text-mmt-black"
            >
              Mobile Number <span className="text-red-600">*</span>
            </label>
            <input
              id="signup-phone"
              type="tel"
              required
              inputMode="numeric"
              autoComplete="tel"
              value={phone}
              aria-invalid={Boolean(fieldErrors.phone)}
              aria-describedby={fieldErrors.phone ? 'signup-phone-error' : undefined}
              onChange={(e) => {
                const val = e.target.value;
                setPhone(val);
                if (fieldErrors.phone) {
                  setFieldErrors((p) => ({ ...p, phone: validateIndianMobile(val) }));
                }
              }}
              onBlur={() =>
                setFieldErrors((p) => ({ ...p, phone: validateIndianMobile(phone) }))
              }
              placeholder="10-digit mobile number"
              className={inputClass(fieldErrors.phone)}
            />
            {fieldErrors.phone && (
              <p id="signup-phone-error" className="mt-1 text-xs font-medium text-red-600">
                {fieldErrors.phone}
              </p>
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
              Password <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={password}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'signup-password-error' : undefined}
                onChange={(e) => {
                  const val = e.target.value;
                  setPassword(val);
                  if (fieldErrors.password) {
                    setFieldErrors((p) => ({ ...p, password: validatePassword(val) }));
                  }
                  if (confirmPassword && fieldErrors.confirmPassword) {
                    setFieldErrors((p) => ({
                      ...p,
                      confirmPassword: validateConfirmPassword(val, confirmPassword),
                    }));
                  }
                }}
                onBlur={() =>
                  setFieldErrors((p) => ({ ...p, password: validatePassword(password) }))
                }
                placeholder="Min 10 chars (A–Z, a–z, 0–9)"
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
              <p id="signup-password-error" className="mt-1 text-xs font-medium text-red-600">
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
              Confirm Password <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <input
                id="signup-confirm-password"
                type={showConfirm ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={confirmPassword}
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
                aria-describedby={
                  fieldErrors.confirmPassword ? 'signup-confirm-error' : undefined
                }
                onChange={(e) => {
                  const val = e.target.value;
                  setConfirmPassword(val);
                  if (fieldErrors.confirmPassword) {
                    setFieldErrors((p) => ({
                      ...p,
                      confirmPassword: validateConfirmPassword(password, val),
                    }));
                  }
                }}
                onBlur={() =>
                  setFieldErrors((p) => ({
                    ...p,
                    confirmPassword: validateConfirmPassword(password, confirmPassword),
                  }))
                }
                placeholder="Re-enter password"
                className={`${inputClass(fieldErrors.confirmPassword)} pr-16`}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-mmt-green hover:bg-mmt-tint/60"
              >
                {showConfirm ? 'Hide' : 'Show'}
              </button>
            </div>
            {fieldErrors.confirmPassword && (
              <p id="signup-confirm-error" className="mt-1 text-xs font-medium text-red-600">
                {fieldErrors.confirmPassword}
              </p>
            )}
          </div>
        </div>

        {/* Password Guidance Checklist */}
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 rounded-xl border border-slate-100 bg-mmt-neutral/70 px-3.5 py-2.5 text-xs">
          {[
            { ok: pwChecks.hasMinLength, label: '10+ characters' },
            { ok: pwChecks.hasUppercase, label: 'Capital letter (A–Z)' },
            { ok: pwChecks.hasLowercase, label: 'Lowercase letter (a–z)' },
            { ok: pwChecks.hasDigit, label: 'At least 1 digit (0–9)' },
          ].map((rule) => (
            <span
              key={rule.label}
              className={`inline-flex items-center gap-1 font-medium ${
                rule.ok ? 'text-mmt-green' : 'text-slate-500'
              }`}
            >
              <span aria-hidden="true">{rule.ok ? '✓' : '•'}</span>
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
              <Link href="/terms-and-conditions" className="font-semibold text-mmt-green hover:underline">
                Terms &amp; Conditions
              </Link>{' '}
              and{' '}
              <Link href="/privacy-policy" className="font-semibold text-mmt-green hover:underline">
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

        <LoadingButton
          type="submit"
          isLoading={loading}
          isSuccess={signupSuccess}
          loadingText="Creating Account..."
          successText="Account Created"
          fullWidth
          rounded="xl"
          size="md"
        >
          <span>Create Account</span>
          <span className="text-mmt-gold-soft" aria-hidden="true">→</span>
        </LoadingButton>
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
